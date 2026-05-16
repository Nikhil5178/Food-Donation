import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Location {
    lat: number;
    lng: number;
    address: string;
}
export type UserId = Principal;
export type Timestamp = bigint;
export interface UpdateProfileInput {
    displayName: string;
    location: Location;
}
export interface VolunteerProfilePublic {
    displayName: string;
    joinedAt: Timestamp;
    volunteerId: UserId;
    completionCount: bigint;
    location: Location;
    acceptanceCount: bigint;
}
export type PostId = bigint;
export interface AdminStats {
    completedPickups: bigint;
    activeRequests: bigint;
    totalPosts: bigint;
}
export interface CreatePostInput {
    urgency: Urgency;
    description: string;
    quantity: string;
    pickupWindowEnd: Timestamp;
    location: Location;
    pickupWindowStart: Timestamp;
    foodType: string;
}
export interface VolunteerSuggestion {
    score: number;
    volunteer: VolunteerProfilePublic;
}
export interface DonationPostPublic {
    id: PostId;
    status: PostStatus;
    urgency: Urgency;
    donorId: UserId;
    createdAt: Timestamp;
    description: string;
    updatedAt: Timestamp;
    quantity: string;
    pickupWindowEnd: Timestamp;
    assignedVolunteer?: UserId;
    location: Location;
    pickupWindowStart: Timestamp;
    foodType: string;
}
export enum PostStatus {
    assigned = "assigned",
    open = "open",
    completed = "completed"
}
export enum Urgency {
    normal = "normal",
    high = "high"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    acceptDonationPost(postId: PostId): Promise<boolean>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createDonationPost(input: CreatePostInput): Promise<DonationPostPublic>;
    getAdminStats(): Promise<AdminStats>;
    getCallerUserRole(): Promise<UserRole>;
    getDonationPost(postId: PostId): Promise<DonationPostPublic | null>;
    getMyVolunteerProfile(): Promise<VolunteerProfilePublic | null>;
    getVolunteerProfile(volunteerId: UserId): Promise<VolunteerProfilePublic | null>;
    isCallerAdmin(): Promise<boolean>;
    listAllPosts(): Promise<Array<DonationPostPublic>>;
    listMyPosts(): Promise<Array<DonationPostPublic>>;
    listOpenPosts(): Promise<Array<DonationPostPublic>>;
    listTopVolunteers(): Promise<Array<VolunteerProfilePublic>>;
    markPostFulfilled(postId: PostId): Promise<boolean>;
    searchPosts(searchTerm: string): Promise<Array<DonationPostPublic>>;
    suggestVolunteersForPost(postId: PostId): Promise<Array<VolunteerSuggestion>>;
    upsertVolunteerProfile(input: UpdateProfileInput): Promise<VolunteerProfilePublic>;
}
