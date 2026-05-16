import { UserRole } from "@/backend";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { Bike, ShieldCheck, Wheat } from "lucide-react";
import { useState } from "react";

export type AppRole = "donor" | "volunteer" | "admin";

const APP_ROLE_KEY = "appRole";

export function getStoredAppRole(): AppRole | null {
  const v = localStorage.getItem(APP_ROLE_KEY);
  if (v === "donor" || v === "volunteer" || v === "admin") return v;
  return null;
}

interface RoleSelectionProps {
  onSelect: (authRole: UserRole, appRole: AppRole) => void;
  isLoading?: boolean;
}

const roles: {
  appRole: AppRole;
  label: string;
  description: string;
  icon: React.ElementType;
  accent: string;
  iconBg: string;
  iconColor: string;
}[] = [
  {
    appRole: "volunteer",
    label: "Volunteer",
    description:
      "Browse available food donations and coordinate pickups to help your community.",
    icon: Bike,
    accent: "border-primary/30 hover:border-primary",
    iconBg: "bg-primary/10",
    iconColor: "text-primary",
  },
  {
    appRole: "donor",
    label: "Donor",
    description:
      "Post food availability — surplus produce, packaged goods, or prepared meals.",
    icon: Wheat,
    accent: "border-secondary/30 hover:border-secondary",
    iconBg: "bg-secondary/10",
    iconColor: "text-secondary-foreground",
  },
  {
    appRole: "admin",
    label: "Admin",
    description:
      "Oversee all donations, manage volunteers, and track platform-wide impact.",
    icon: ShieldCheck,
    accent: "border-accent/30 hover:border-accent",
    iconBg: "bg-accent/10",
    iconColor: "text-accent",
  },
];

export function RoleSelection({ onSelect, isLoading }: RoleSelectionProps) {
  const [selected, setSelected] = useState<AppRole | null>(null);

  function handleConfirm() {
    if (!selected) return;
    localStorage.setItem(APP_ROLE_KEY, selected);
    const authRole = selected === "admin" ? UserRole.admin : UserRole.user;
    onSelect(authRole, selected);
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-2xl">
        <div className="mb-10 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
            <Wheat className="h-7 w-7 text-primary" />
          </div>
          <h1 className="font-display text-3xl font-bold text-foreground">
            Welcome to CommunityHarvest
          </h1>
          <p className="mt-2 text-muted-foreground">
            Choose your role to get started. This determines your dashboard
            view.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {roles.map(
            ({
              appRole,
              label,
              description,
              icon: Icon,
              accent,
              iconBg,
              iconColor,
            }) => (
              <button
                key={label}
                type="button"
                data-ocid={`role_select.${label.toLowerCase()}`}
                onClick={() => setSelected(appRole)}
                className={`card-elevated text-left transition-smooth p-5 rounded-lg border-2 cursor-pointer focus-visible:ring-2 focus-visible:ring-ring ${
                  selected === appRole
                    ? "border-primary ring-1 ring-primary bg-primary/5"
                    : accent
                }`}
              >
                <div
                  className={`mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg ${iconBg}`}
                >
                  <Icon className={`h-5 w-5 ${iconColor}`} />
                </div>
                <h3 className="font-display font-semibold text-foreground">
                  {label}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
                  {description}
                </p>
              </button>
            ),
          )}
        </div>

        <div className="mt-8 flex justify-center">
          {isLoading ? (
            <LoadingSpinner size="sm" label="Saving your role…" />
          ) : (
            <Button
              type="button"
              size="lg"
              disabled={!selected}
              onClick={handleConfirm}
              className="px-10"
              data-ocid="role_select.confirm_button"
            >
              Continue as{" "}
              {roles.find((r) => r.appRole === selected)?.label ?? "…"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
