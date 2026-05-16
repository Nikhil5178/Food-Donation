import { UserRole } from "@/backend";
import { createActor } from "@/backend";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { RoleSelection, getStoredAppRole } from "@/components/RoleSelection";
import type { AppRole } from "@/components/RoleSelection";
import { Toaster } from "@/components/ui/sonner";
import { useGetMyRole } from "@/hooks/useBackend";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { useActor } from "@caffeineai/core-infrastructure";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { RouterProvider, createRouter } from "@tanstack/react-router";
import { Outlet, createRootRoute, createRoute } from "@tanstack/react-router";

import { AdminDashboard } from "@/pages/AdminDashboard";
import { DonorDashboard } from "@/pages/DonorDashboard";
import { LoginPage } from "@/pages/LoginPage";
import { VolunteerFeed } from "@/pages/VolunteerFeed";

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1 } },
});

function AppGate() {
  const { loginStatus, login, identity } = useInternetIdentity();
  const { data: role, isLoading: roleLoading } = useGetMyRole();
  const { actor } = useActor(createActor);
  const qc = useQueryClient();

  const setRole = useMutation({
    mutationFn: async ({
      authRole,
      appRole,
    }: { authRole: UserRole; appRole: AppRole }) => {
      if (!actor) throw new Error("Actor not ready");
      if (!identity) throw new Error("Identity not ready");
      localStorage.setItem("appRole", appRole);
      await actor.assignCallerUserRole(identity.getPrincipal(), authRole);
      return authRole;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["myRole"] }),
  });

  if (loginStatus === "logging-in" || loginStatus === "initializing") {
    return <LoadingSpinner fullPage label="Connecting to Internet Identity…" />;
  }

  if (loginStatus !== "success") {
    return <LoginPage onLogin={login} />;
  }

  if (roleLoading || role === undefined) {
    return <LoadingSpinner fullPage label="Loading your profile…" />;
  }

  if (!role || role === UserRole.guest) {
    return (
      <RoleSelection
        onSelect={(authRole, appRole) => setRole.mutate({ authRole, appRole })}
        isLoading={setRole.isPending}
      />
    );
  }

  if (role === UserRole.admin) return <AdminDashboard />;

  // Both donors and volunteers have UserRole.user — differentiate by stored appRole
  const appRole = getStoredAppRole();
  if (appRole === "donor") return <DonorDashboard />;
  if (appRole === "volunteer") return <VolunteerFeed />;
  // Fallback: if appRole somehow missing, default to VolunteerFeed for UserRole.user
  return <VolunteerFeed />;
}

const rootRoute = createRootRoute({ component: Outlet });
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: AppGate,
});
const routeTree = rootRoute.addChildren([indexRoute]);
const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <Toaster richColors position="bottom-right" />
    </QueryClientProvider>
  );
}
