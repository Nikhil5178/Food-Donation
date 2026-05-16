import { Button } from "@/components/ui/button";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { ArrowRight, Wheat } from "lucide-react";
import { motion } from "motion/react";

interface LoginPageProps {
  onLogin: () => void;
}

const features = [
  {
    emoji: "🥦",
    title: "Donors Post Food",
    desc: "Share surplus produce, packaged goods, or prepared meals instantly.",
  },
  {
    emoji: "🚴",
    title: "Volunteers Accept",
    desc: "Browse nearby donations and coordinate pickups with your schedule.",
  },
  {
    emoji: "📊",
    title: "Admins Track Impact",
    desc: "Monitor all activity, urgency levels, and community statistics.",
  },
];

export function LoginPage({ onLogin }: LoginPageProps) {
  const { loginStatus } = useInternetIdentity();
  const isLogging = loginStatus === "logging-in";

  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero */}
      <div
        className="relative flex flex-col items-center justify-center overflow-hidden bg-card px-4 py-20 text-center"
        style={{ minHeight: "60vh" }}
      >
        <div
          className="absolute inset-0 bg-cover bg-center opacity-10"
          style={{
            backgroundImage:
              "url('/assets/generated/food-donation-hero.dim_1200x600.jpg')",
          }}
          aria-hidden
        />
        <div className="relative z-10 max-w-2xl">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-6 inline-flex items-center gap-2"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary shadow-elevated">
              <Wheat className="h-6 w-6 text-primary-foreground" />
            </div>
            <span className="font-display text-2xl font-bold text-foreground">
              Community<span className="text-primary">Harvest</span>
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="font-display text-4xl font-bold text-foreground sm:text-5xl"
          >
            Food redistribution,{" "}
            <span className="text-primary">faster and smarter</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-4 text-lg text-muted-foreground leading-relaxed"
          >
            Connect donors with volunteers. Reduce waste. Feed communities.
            AI-powered matching gets the right food to the right people — fast.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.35 }}
            className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center"
          >
            <Button
              type="button"
              size="lg"
              onClick={onLogin}
              disabled={isLogging}
              className="gap-2 px-8 text-base shadow-elevated"
              data-ocid="login.login_button"
            >
              {isLogging ? "Connecting…" : "Sign in with Internet Identity"}
              {!isLogging && <ArrowRight className="h-4 w-4" />}
            </Button>
            <p className="text-sm text-muted-foreground">
              Free · Decentralized · Secure
            </p>
          </motion.div>
        </div>
      </div>

      {/* Features */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto max-w-4xl px-4">
          <h2 className="mb-10 text-center font-display text-2xl font-semibold text-foreground">
            How it works
          </h2>
          <div className="grid gap-6 sm:grid-cols-3">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="card-elevated p-6 rounded-lg"
              >
                <div className="mb-3 text-3xl">{f.emoji}</div>
                <h3 className="font-display font-semibold text-foreground">
                  {f.title}
                </h3>
                <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">
                  {f.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card">
        <div className="container mx-auto flex flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-muted-foreground sm:flex-row">
          <span>© {new Date().getFullYear()} CommunityHarvest</span>
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline-offset-2 hover:underline"
          >
            Built with caffeine.ai
          </a>
        </div>
      </footer>
    </div>
  );
}
