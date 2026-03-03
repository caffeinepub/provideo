import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface InviteCode {
    created: Time;
    code: string;
    used: boolean;
}
export interface Metadata {
    title: string;
    description: string;
    format: string;
}
export type Time = bigint;
export interface UserView {
    id: Principal;
    bio: string;
    displayName: string;
    coinBalance: bigint;
    createdAt: Time;
    profilePhotos: Array<string>;
    gender: Gender;
    diamondBalance: bigint;
    isVIP: boolean;
}
export interface RSVP {
    name: string;
    inviteCode: string;
    timestamp: Time;
    attending: boolean;
}
export enum Gender {
    female = "female",
    male = "male",
    nonBinary = "nonBinary"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addComment(commentPostId: bigint, comment: string): Promise<void>;
    adminAssignRole(user: Principal, role: UserRole): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createUser(displayName: string, gender: Gender): Promise<void>;
    createVideoPost(metadata: Metadata, video: ExternalBlob): Promise<void>;
    generateInviteCode(): Promise<string>;
    getAllRSVPs(): Promise<Array<RSVP>>;
    getCallerUserProfile(): Promise<UserView>;
    getCallerUserRole(): Promise<UserRole>;
    getComments(_postId: bigint): Promise<Array<string>>;
    getInviteCodes(): Promise<Array<InviteCode>>;
    getMostLikedPosts(): Promise<Array<[Metadata, ExternalBlob, bigint, Principal, string]>>;
    getUserProfile(userId: Principal): Promise<UserView>;
    isCallerAdmin(): Promise<boolean>;
    joinMatchQueue(): Promise<void>;
    likePost(_postId: bigint): Promise<void>;
    saveCallerUserProfile(displayName: string, gender: Gender, bio: string, profilePhotos: Array<string>): Promise<void>;
    submitRSVP(name: string, attending: boolean, inviteCode: string): Promise<void>;
}
