# Specification

## Summary
**Goal:** Build ProVideo, a full-stack live video chat and social entertainment app with Internet Identity authentication, random video matching, discovery feed, leaderboards, wallet/coin system, and a premium dark-mode UI.

**Planned changes:**

### Authentication & Onboarding
- Internet Identity login and Guest login support
- User records stored in Motoko backend (principalId, displayName, gender, bio, profilePhotos, isGuest, coinBalance, diamondBalance, vipStatus)
- One-time onboarding flow: permissions request screen (camera, microphone, location), 4-slide welcome tutorial carousel, and profile setup form (name, gender, bio, up to 5 photo URLs)

### Home & Matchmaking
- Home screen with centered "Start" button and animated radar/pulse effect
- Mock matchmaking queue in backend pairing two waiting users
- Coin balance and gender indicator displayed on Home screen

### Video Call Screen (UI Scaffolding)
- Video call UI with mute, camera flip, flashlight toggle, end call, Beauty+ mode toggle
- AR mask selector (4 CSS/canvas overlay options: dog ears, crown, hearts, sunglasses)
- Screen blur overlay until both users tap Accept
- Smart Timer countdown: (coinBalance / 64) minutes
- Slide-up text chat panel
- Virtual gift panel with 5 animated gift options

### Coin Billing
- Males charged 64 coins/minute; females free
- Backend startCallBilling / stopCallBilling with balance check before call
- Auto-recharge popup and 10-second grace period when balance hits zero

### Discovery Feed
- Vertical-scroll feed of short video clips and photo posts
- Like button, comment count, author avatar, VIP badge display
- Backend: createPost, getPosts (paginated 10/page), likePost

### Leaderboard
- Top Users page with Daily / Weekly / Monthly tabs
- Top 3 highlighted gold/silver/bronze; VIP badge shown
- Backend getLeaderboard(period) returning top 50 users

### Wallet & Recharge
- Wallet page: coin balance, diamond balance, last 20 transactions
- Recharge page: 4 coin packs (100/$0.99, 500/$3.99, 1000/$7.99, 5000/$29.99) with QR/UPI modal
- Backend: rechargeCoins, getWallet, transaction logging

### Daily Tasks
- Tasks page with 4 daily tasks, progress indicators, claim buttons
- Backend: getDailyTasks, completeTask (resets midnight UTC)

### Lucky Wheel
- 8-segment spinning wheel with CSS rotation animation and deceleration
- One free spin/day; extra spins cost 20 coins
- Backend: spinWheel returning prize; VIP trial prize grants 24-hour VIP

### Referral System
- Unique referral code per user; Referral page with share link, referral count, coins earned
- Backend: applyReferralCode, triggerReferralReward (100 coins on referred user's first recharge)

### Friends & Social
- Post-call "Add Friend" prompt; Friends list with online status dot
- Follow/Unfollow on user profiles
- Backend: sendFriendRequest, acceptFriendRequest, getFriendList, followUser, unfollowUser

### Private Messaging
- Conversation list with unread badge; chat screen with text, audio player, image rendering
- Voice note recording via MediaRecorder API; photo attach
- Backend: sendMessage, getMessages (paginated 20/page), markRead

### Visitor List
- recordProfileVisit on any profile view; getMyVisitors for profile owner
- VIP-gated: non-VIP sees blurred list with upgrade CTA

### Report & Block
- Report button on call screen and user profiles; form with reason categories
- Block removes user from matches and DMs
- Backend: reportUser, blockUser, getBlockedUsers, unblockUser

### Privacy Settings
- Toggles for Hide Location, Hide Online Status, Hide Last Seen
- Backend respects flags in all relevant queries

### VIP Membership
- VIP stored with expiry timestamp; golden crown badge on profiles, feed, leaderboard
- VIP unlocks: visitor list, interest filter, ad-free flag, priority matchmaking
- Backend: activateVIP, checkVIPStatus

### Settings
- Logout All Devices (backend session invalidation)
- Clear Cache (wipes localStorage/sessionStorage, success toast)
- Delete Account (two-step confirmation, backend purges all user data)

### Visual Theme
- Dark-mode UI: #0D0D0D / #1A1A2E backgrounds
- Magenta-to-orange gradient accents on CTAs and badges
- Glassmorphism cards (backdrop-blur, semi-transparent, neon border)
- Consistent typography (display + body font)
- Scale/glow micro-animations on interactive elements
- App logo on splash, login, and nav bar; hero background on Home screen

**User-visible outcome:** Users can sign in via Internet Identity or as a guest, complete onboarding, randomly match into simulated video calls with billing and AR tools, browse a discovery feed, climb leaderboards, manage a coin wallet with daily tasks and lucky wheel rewards, chat with friends privately, and enjoy a premium dark neon-themed UI throughout.
