import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Text "mo:core/Text";
import List "mo:core/List";
import Nat "mo:core/Nat";
import Time "mo:core/Time";
import Array "mo:core/Array";
import Runtime "mo:core/Runtime";
import Order "mo:core/Order";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";
import InviteLinksModule "invite-links/invite-links-module";

actor {
  include MixinStorage();

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  type Gender = { #male; #female; #nonBinary };

  // User type with persistent List
  type User = {
    id : Principal;
    displayName : Text;
    gender : Gender;
    bio : Text;
    profilePhotos : List.List<Text>;
    isVIP : Bool;
    createdAt : Time.Time;
    coinBalance : Nat;
    diamondBalance : Nat;
  };

  type UserView = {
    id : Principal;
    displayName : Text;
    gender : Gender;
    bio : Text;
    profilePhotos : [Text];
    isVIP : Bool;
    createdAt : Time.Time;
    coinBalance : Nat;
    diamondBalance : Nat;
  };

  // Discovery feed post types
  type Metadata = {
    title : Text;
    description : Text;
    format : Text;
  };

  // Persistent storage structures
  let users = Map.empty<Principal, User>();
  let ongoingMatches = Map.empty<Principal, Time.Time>();
  let matchQueue = Map.empty<Principal, Time.Time>();
  let discoveryFeed = List.empty<(Metadata, Storage.ExternalBlob, Int, Principal, Text)>();
  var nextFeedId = 1;
  let comments = List.empty<Text>();

  // Invite-links system state
  let inviteState = InviteLinksModule.initState();

  // Core function implementations

  // Create new user (register), assigning #user role
  public shared ({ caller }) func createUser(displayName : Text, gender : Gender) : async () {
    let user : User = {
      id = caller;
      displayName;
      gender;
      bio = "";
      profilePhotos = List.empty<Text>();
      isVIP = false;
      createdAt = Time.now();
      coinBalance = 0;
      diamondBalance = 0;
    };
    users.add(caller, user);
    AccessControl.assignRole(accessControlState, caller, caller, #user);
  };

  // Helper to convert persistent User type to public UserView type
  func convertUserToView(user : User) : UserView {
    {
      user with
      profilePhotos = user.profilePhotos.toArray();
    };
  };

  // Get caller's own profile (requires #user role)
  public query ({ caller }) func getCallerUserProfile() : async UserView {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can get their own profile");
    };
    convertUserToView(
      switch (users.get(caller)) {
        case (null) { Runtime.trap("User not found") };
        case (?user) { user : User };
      }
    );
  };

  // Save/update profile (requires #user role)
  public shared ({ caller }) func saveCallerUserProfile(displayName : Text, gender : Gender, bio : Text, profilePhotos : [Text]) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    switch (users.get(caller)) {
      case (null) { Runtime.trap("User not found") };
      case (?existing) {
        let updated = {
          id = existing.id;
          displayName;
          gender;
          bio;
          profilePhotos = List.fromArray(profilePhotos);
          isVIP = existing.isVIP;
          createdAt = existing.createdAt;
          coinBalance = existing.coinBalance;
          diamondBalance = existing.diamondBalance;
        };
        users.add(caller, updated);
      };
    };
  };

  // Get another user's profile (must be the user OR admin)
  public query ({ caller }) func getUserProfile(userId : Principal) : async UserView {
    if (caller != userId and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    convertUserToView(
      switch (users.get(userId)) {
        case (null) { Runtime.trap("User not found") };
        case (?user) { user : User };
      }
    );
  };

  // Add to match queue (requires #user role)
  public shared ({ caller }) func joinMatchQueue() : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can join match queue");
    };
    if (not containsUser(caller)) {
      Runtime.trap("User not found.");
    };
    matchQueue.add(caller, Time.now());
  };

  // Helper function to check if user exists
  func containsUser(id : Principal) : Bool {
    users.containsKey(id);
  };

  // Admin: assign role (checks internally if caller is admin)
  public shared ({ caller }) func adminAssignRole(user : Principal, role : AccessControl.UserRole) : async () {
    AccessControl.assignRole(accessControlState, caller, user, role);
  };

  // Create new video post (add to discovery feed)
  public shared ({ caller }) func createVideoPost(metadata : Metadata, video : Storage.ExternalBlob) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can create video posts");
    };
    if (not containsUser(caller)) {
      Runtime.trap("User not found.");
    };
    let post = (metadata, video, 0, caller, ""); // Use caller directly here
    discoveryFeed.add(post);
  };

  // Get most liked posts
  public query func getMostLikedPosts() : async [(Metadata, Storage.ExternalBlob, Int, Principal, Text)] {
    discoveryFeed.toArray();
  };

  // Add comment (requires #user role)
  public shared ({ caller }) func addComment(commentPostId : Nat, comment : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can add comments");
    };
    if (not containsUser(caller)) {
      Runtime.trap("User not found.");
    };
    let entry = "Post ID: " # commentPostId.toText() # ", " # "Comment: " # comment;
    comments.add(entry);
  };

  // Get post comments
  public query func getComments(_postId : Nat) : async [Text] {
    comments.toArray();
  };

  // Like/unlike post (requires #user role)
  public shared ({ caller }) func likePost(_postId : Nat) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can like posts");
    };
    if (not containsUser(caller)) {
      Runtime.trap("User not found.");
    };
  };

  // =========================
  // Invite Links Integration
  // =========================

  // Required InviteLinksSystem functions
  public shared ({ caller }) func generateInviteCode() : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can generate invite codes");
    };
    // Dummy blob as placeholder (should be replaced with proper implementation)
    let blob = "dummy-blob-for-now";
    let code = blob;
    InviteLinksModule.generateInviteCode(inviteState, code);
    code;
  };

  public shared func submitRSVP(name : Text, attending : Bool, inviteCode : Text) : async () {
    InviteLinksModule.submitRSVP(inviteState, name, attending, inviteCode);
  };

  public query ({ caller }) func getAllRSVPs() : async [InviteLinksModule.RSVP] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view RSVPs");
    };
    InviteLinksModule.getAllRSVPs(inviteState);
  };

  public query ({ caller }) func getInviteCodes() : async [InviteLinksModule.InviteCode] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view invite codes");
    };
    InviteLinksModule.getInviteCodes(inviteState);
  };
};
