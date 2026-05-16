import type { UserRole } from "@/backend";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { Link } from "@tanstack/react-router";
import { LogOut, Menu, Wheat, X } from "lucide-react";
import { useState } from "react";

interface NavItem {
  to: string;
  label: string;
}

interface LayoutProps {
  children: React.ReactNode;
  role: UserRole | null;
  navItems?: NavItem[];
}

const roleLabels: Record<string, { label: string; color: string }> = {
  admin: {
    label: "Admin",
    color: "bg-destructive/10 text-destructive border-destructive/30",
  },
  user: {
    label: "Volunteer",
    color: "bg-primary/10 text-primary border-primary/30",
  },
  guest: {
    label: "Guest",
    color: "bg-muted text-muted-foreground border-border",
  },
};

export function Layout({ children, role, navItems = [] }: LayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { clear, loginStatus } = useInternetIdentity();

  const roleInfo = role ? (roleLabels[role] ?? roleLabels.guest) : null;
  const isLoggedIn = loginStatus === "success";

  return (
    <div className="flex min-h-screen flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border bg-card shadow-subtle">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2 transition-smooth hover:opacity-80"
            data-ocid="nav.logo_link"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary">
              <Wheat className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-foreground text-lg">
              Community<span className="text-primary">Harvest</span>
            </span>
          </Link>

          {/* Desktop nav */}
          {navItems.length > 0 && (
            <nav className="hidden md:flex items-center gap-1">
              {navItems.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="px-3 py-1.5 rounded-md text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-smooth"
                  activeProps={{
                    className: "text-foreground bg-muted font-medium",
                  }}
                  data-ocid={`nav.${item.label.toLowerCase().replace(/ /g, "_")}_link`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          )}

          {/* Right side */}
          <div className="flex items-center gap-3">
            {roleInfo && (
              <Badge
                variant="outline"
                className={`hidden sm:flex text-xs font-medium px-2.5 py-0.5 ${roleInfo.color}`}
              >
                {roleInfo.label}
              </Badge>
            )}

            {isLoggedIn && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => clear()}
                className="gap-1.5 text-muted-foreground hover:text-foreground"
                data-ocid="nav.logout_button"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Sign out</span>
              </Button>
            )}

            {/* Mobile menu toggle */}
            {navItems.length > 0 && (
              <button
                type="button"
                className="md:hidden p-1.5 rounded-md hover:bg-muted transition-smooth"
                onClick={() => setMobileMenuOpen((v) => !v)}
                aria-label="Toggle menu"
                data-ocid="nav.mobile_menu_toggle"
              >
                {mobileMenuOpen ? (
                  <X className="h-5 w-5" />
                ) : (
                  <Menu className="h-5 w-5" />
                )}
              </button>
            )}
          </div>
        </div>

        {/* Mobile nav */}
        {mobileMenuOpen && navItems.length > 0 && (
          <div className="md:hidden border-t border-border bg-card px-4 pb-3">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-smooth"
                activeProps={{
                  className: "text-foreground bg-muted font-medium",
                }}
                data-ocid={`nav.mobile.${item.label.toLowerCase().replace(/ /g, "_")}_link`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        )}
      </header>

      {/* Main */}
      <main className="flex-1 bg-background">{children}</main>

      {/* Footer */}
      <footer className="border-t border-border bg-card">
        <div className="container mx-auto flex flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-muted-foreground sm:flex-row">
          <span className="flex items-center gap-1">
            <Wheat className="h-3 w-3 text-primary" />
            CommunityHarvest — Making food redistribution faster and smarter.
          </span>
          <span>
            © {new Date().getFullYear()}. Built with love using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="underline-offset-2 hover:underline"
            >
              caffeine.ai
            </a>
          </span>
        </div>
      </footer>
    </div>
  );
}
