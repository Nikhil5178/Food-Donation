import type {
  AdminStats,
  CreatePostInput,
  DonationPostPublic,
  Location,
  PostStatus,
  UpdateProfileInput,
  Urgency,
  UserRole,
  VolunteerProfilePublic,
  VolunteerSuggestion,
} from "@/backend";
import type { Principal } from "@icp-sdk/core/principal";

export type {
  DonationPostPublic,
  VolunteerProfilePublic,
  VolunteerSuggestion,
  AdminStats,
  CreatePostInput,
  UpdateProfileInput,
  Location,
  Urgency,
  PostStatus,
  UserRole,
};

export type { Principal };

export type AppRole = "donor" | "volunteer" | "admin" | "guest";

export function userRoleToAppRole(role: UserRole): AppRole {
  if (role === "admin") return "admin";
  if (role === "user") return "volunteer"; // backend 'user' maps to 'volunteer'
  return "guest";
}

export function formatTimestamp(ts: bigint): string {
  return new Date(Number(ts / 1_000_000n)).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatPickupWindow(start: bigint, end: bigint): string {
  const s = new Date(Number(start / 1_000_000n));
  const e = new Date(Number(end / 1_000_000n));
  const dateStr = s.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
  const startTime = s.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
  const endTime = e.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${dateStr}, ${startTime} – ${endTime}`;
}
