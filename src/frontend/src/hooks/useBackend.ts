import { createActor } from "@/backend";
import type { UserRole } from "@/backend";
import type { CreatePostInput, UpdateProfileInput } from "@/types";
import { useActor, useInternetIdentity } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

// ─── Role ────────────────────────────────────────────────────────────────────

export function useGetMyRole() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["myRole"],
    queryFn: async () => {
      if (!actor) return null;
      try {
        return await actor.getCallerUserRole();
      } catch {
        return null;
      }
    },
    enabled: !!actor && !isFetching,
    staleTime: 30_000,
  });
}

export function useSetMyRole() {
  const { actor } = useActor(createActor);
  const { identity } = useInternetIdentity();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (role: UserRole) => {
      if (!actor) throw new Error("Actor not ready");
      if (!identity) throw new Error("Identity not ready");
      await actor.assignCallerUserRole(identity.getPrincipal(), role);
      return role;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myRole"] });
    },
  });
}

// ─── Donations ───────────────────────────────────────────────────────────────

export function useListOpenPosts() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["openPosts"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listOpenPosts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useListMyPosts() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["myPosts"],
    queryFn: async () => {
      if (!actor) return [];
      // All posts, filter client-side by donorId after we know identity
      return actor.listMyPosts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useListAllPosts() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["allPosts"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listAllPosts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSearchPosts(term: string) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["searchPosts", term],
    queryFn: async () => {
      if (!actor || !term.trim()) return [];
      return actor.searchPosts(term);
    },
    enabled: !!actor && !isFetching && term.trim().length > 0,
  });
}

export function useCreatePost() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreatePostInput) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.createDonationPost(input);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["openPosts"] });
      queryClient.invalidateQueries({ queryKey: ["myPosts"] });
      queryClient.invalidateQueries({ queryKey: ["allPosts"] });
    },
  });
}

export function useAcceptPost() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (postId: bigint) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.acceptDonationPost(postId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["openPosts"] });
      queryClient.invalidateQueries({ queryKey: ["allPosts"] });
    },
  });
}

export function useMarkFulfilled() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (postId: bigint) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.markPostFulfilled(postId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["openPosts"] });
      queryClient.invalidateQueries({ queryKey: ["myPosts"] });
      queryClient.invalidateQueries({ queryKey: ["allPosts"] });
    },
  });
}

// ─── Volunteers ───────────────────────────────────────────────────────────────

export function useListTopVolunteers() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["topVolunteers"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listTopVolunteers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSuggestVolunteers(postId: bigint | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["suggestVolunteers", postId?.toString()],
    queryFn: async () => {
      if (!actor || postId === null) return [];
      return actor.suggestVolunteersForPost(postId);
    },
    enabled: !!actor && !isFetching && postId !== null,
  });
}

export function useMyVolunteerProfile() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["myVolunteerProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getMyVolunteerProfile();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUpsertVolunteerProfile() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: UpdateProfileInput) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.upsertVolunteerProfile(input);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myVolunteerProfile"] });
      queryClient.invalidateQueries({ queryKey: ["topVolunteers"] });
    },
  });
}

// ─── Admin ────────────────────────────────────────────────────────────────────

export function useAdminStats() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["adminStats"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getAdminStats();
    },
    enabled: !!actor && !isFetching,
  });
}
