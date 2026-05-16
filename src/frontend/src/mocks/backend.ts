import type { backendInterface, DonationPostPublic, VolunteerProfilePublic, AdminStats, VolunteerSuggestion } from "../backend";
import { PostStatus, Urgency, UserRole } from "../backend";
import { Principal } from "@icp-sdk/core/principal";

const mockPrincipal = Principal.fromText("aaaaa-aa");

const mockPosts: DonationPostPublic[] = [
  {
    id: BigInt(1),
    status: PostStatus.open,
    urgency: Urgency.high,
    donorId: mockPrincipal,
    createdAt: BigInt(Date.now() - 3600000) * BigInt(1000000),
    updatedAt: BigInt(Date.now()) * BigInt(1000000),
    description: "Freshly baked bread and pastries from local bakery — needs pickup today.",
    quantity: "40 loaves, 60 pastries",
    pickupWindowStart: BigInt(Date.now()) * BigInt(1000000),
    pickupWindowEnd: BigInt(Date.now() + 7200000) * BigInt(1000000),
    foodType: "Baked Goods",
    location: { lat: 37.7749, lng: -122.4194, address: "123 Market St, San Francisco, CA" },
  },
  {
    id: BigInt(2),
    status: PostStatus.assigned,
    urgency: Urgency.normal,
    donorId: mockPrincipal,
    createdAt: BigInt(Date.now() - 7200000) * BigInt(1000000),
    updatedAt: BigInt(Date.now()) * BigInt(1000000),
    description: "Surplus canned goods and dry pantry items from community pantry.",
    quantity: "3 boxes (~50 items)",
    pickupWindowStart: BigInt(Date.now() + 3600000) * BigInt(1000000),
    pickupWindowEnd: BigInt(Date.now() + 14400000) * BigInt(1000000),
    foodType: "Canned Goods",
    location: { lat: 37.7751, lng: -122.4185, address: "456 Mission St, San Francisco, CA" },
  },
  {
    id: BigInt(3),
    status: PostStatus.completed,
    urgency: Urgency.normal,
    donorId: mockPrincipal,
    createdAt: BigInt(Date.now() - 86400000) * BigInt(1000000),
    updatedAt: BigInt(Date.now() - 3600000) * BigInt(1000000),
    description: "Leftover catering from corporate event — sandwiches and salads.",
    quantity: "Approx. 80 servings",
    pickupWindowStart: BigInt(Date.now() - 86400000) * BigInt(1000000),
    pickupWindowEnd: BigInt(Date.now() - 79200000) * BigInt(1000000),
    foodType: "Prepared Meals",
    location: { lat: 37.7760, lng: -122.4171, address: "789 Howard St, San Francisco, CA" },
  },
];

const mockVolunteers: VolunteerProfilePublic[] = [
  {
    volunteerId: mockPrincipal,
    displayName: "Maria Garcia",
    location: { lat: 37.7755, lng: -122.4190, address: "San Francisco, CA" },
    completionCount: BigInt(12),
    acceptanceCount: BigInt(14),
    joinedAt: BigInt(Date.now() - 30 * 86400000) * BigInt(1000000),
  },
  {
    volunteerId: mockPrincipal,
    displayName: "James Chen",
    location: { lat: 37.7745, lng: -122.4200, address: "San Francisco, CA" },
    completionCount: BigInt(8),
    acceptanceCount: BigInt(9),
    joinedAt: BigInt(Date.now() - 60 * 86400000) * BigInt(1000000),
  },
];

const mockAdminStats: AdminStats = {
  totalPosts: BigInt(47),
  activeRequests: BigInt(12),
  completedPickups: BigInt(35),
};

const mockSuggestions: VolunteerSuggestion[] = [
  { score: 0.95, volunteer: mockVolunteers[0] },
  { score: 0.82, volunteer: mockVolunteers[1] },
];

export const mockBackend: backendInterface = {
  acceptDonationPost: async (_postId) => true,
  assignCallerUserRole: async (_user, _role) => undefined,
  createDonationPost: async (input) => ({
    id: BigInt(99),
    status: PostStatus.open,
    urgency: input.urgency,
    donorId: mockPrincipal,
    createdAt: BigInt(Date.now()) * BigInt(1000000),
    updatedAt: BigInt(Date.now()) * BigInt(1000000),
    description: input.description,
    quantity: input.quantity,
    pickupWindowStart: input.pickupWindowStart,
    pickupWindowEnd: input.pickupWindowEnd,
    foodType: input.foodType,
    location: input.location,
  }),
  getAdminStats: async () => mockAdminStats,
  getCallerUserRole: async () => UserRole.user,
  getDonationPost: async (_postId) => mockPosts[0],
  getMyVolunteerProfile: async () => mockVolunteers[0],
  getVolunteerProfile: async (_volunteerId) => mockVolunteers[0],
  isCallerAdmin: async () => false,
  listAllPosts: async () => mockPosts,
  listMyPosts: async () => mockPosts.slice(0, 2),
  listOpenPosts: async () => mockPosts.filter((p) => p.status === PostStatus.open),
  listTopVolunteers: async () => mockVolunteers,
  markPostFulfilled: async (_postId) => true,
  searchPosts: async (_term) => mockPosts,
  suggestVolunteersForPost: async (_postId) => mockSuggestions,
  upsertVolunteerProfile: async (_input) => mockVolunteers[0],
  _initializeAccessControl: async () => undefined,
};
