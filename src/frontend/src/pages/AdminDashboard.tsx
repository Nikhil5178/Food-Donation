import { PostStatus, Urgency, UserRole } from "@/backend";
import { Layout } from "@/components/Layout";
import { StatusBadge } from "@/components/StatusBadge";
import { UrgencyBadge } from "@/components/UrgencyBadge";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useAdminStats,
  useListAllPosts,
  useListTopVolunteers,
  useSearchPosts,
  useSuggestVolunteers,
} from "@/hooks/useBackend";
import type { DonationPostPublic, VolunteerSuggestion } from "@/types";
import { formatPickupWindow, formatTimestamp } from "@/types";
import {
  BarChart3,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  ChevronsUpDown,
  Clock,
  MapPin,
  Package,
  Search,
  Sparkles,
  Trophy,
  User,
  Users,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";

// ─── Stat Card ────────────────────────────────────────────────────────────────

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
  loading?: boolean;
}

function StatCard({ label, value, icon, color, loading }: StatCardProps) {
  return (
    <Card className="card-elevated overflow-hidden">
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground mb-1">
              {label}
            </p>
            {loading ? (
              <Skeleton className="h-8 w-20 mt-1" />
            ) : (
              <p className="text-3xl font-display font-bold text-foreground">
                {value}
              </p>
            )}
          </div>
          <div className={`rounded-xl p-3 ${color}`}>{icon}</div>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Sort helpers ─────────────────────────────────────────────────────────────

type SortKey = "foodType" | "urgency" | "status" | "createdAt" | "location";
type SortDir = "asc" | "desc";

function urgencyRank(u: Urgency) {
  return u === Urgency.high ? 1 : 0;
}
function statusRank(s: PostStatus) {
  if (s === PostStatus.open) return 0;
  if (s === PostStatus.assigned) return 1;
  return 2;
}

// ─── Post Detail Modal ────────────────────────────────────────────────────────

interface PostDetailModalProps {
  post: DonationPostPublic;
  onClose: () => void;
}

function PostDetailModal({ post, onClose }: PostDetailModalProps) {
  const { data: suggestions, isLoading } = useSuggestVolunteers(post.id);

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        data-ocid="admin.detail_modal"
      >
        <div className="absolute inset-0 bg-foreground/40 backdrop-blur-sm" />
        <motion.div
          className="relative z-10 w-full max-w-xl bg-card rounded-xl border border-border shadow-xl overflow-hidden"
          initial={{ scale: 0.95, y: 16 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.95, y: 16 }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div
            className={`px-5 py-4 border-b border-border ${
              post.urgency === Urgency.high ? "priority-high" : "priority-low"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-semibold text-foreground">
                  {post.foodType}
                </h2>
                <p className="text-sm text-muted-foreground mt-0.5">
                  {post.quantity}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <UrgencyBadge urgency={post.urgency} />
                <StatusBadge status={post.status} />
                <button
                  type="button"
                  onClick={onClose}
                  className="ml-1 rounded-md p-1 text-muted-foreground hover:text-foreground transition-colors"
                  aria-label="Close detail"
                  data-ocid="admin.detail_modal.close_button"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="p-5 space-y-5 max-h-[70vh] overflow-y-auto">
            {/* Description */}
            <p className="text-sm text-foreground">{post.description}</p>

            {/* Meta grid */}
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{post.location.address}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">
                  {formatPickupWindow(
                    post.pickupWindowStart,
                    post.pickupWindowEnd,
                  )}
                </span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <User className="h-3.5 w-3.5 shrink-0" />
                <span className="font-mono text-xs truncate">
                  {post.donorId.toString().slice(0, 16)}…
                </span>
              </div>
              {post.assignedVolunteer && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Users className="h-3.5 w-3.5 shrink-0" />
                  <span className="font-mono text-xs truncate">
                    {post.assignedVolunteer.toString().slice(0, 16)}…
                  </span>
                </div>
              )}
            </div>

            {/* Timeline */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">
                Timeline
              </h3>
              <div className="space-y-2">
                <TimelineEntry
                  label="Created"
                  ts={post.createdAt}
                  color="bg-primary"
                />
                {post.status !== PostStatus.open && (
                  <TimelineEntry
                    label="Assigned"
                    ts={post.updatedAt}
                    color="bg-accent"
                  />
                )}
                {post.status === PostStatus.completed && (
                  <TimelineEntry
                    label="Completed"
                    ts={post.updatedAt}
                    color="bg-secondary"
                  />
                )}
              </div>
            </div>

            {/* AI Suggestions */}
            {post.status === PostStatus.open && (
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3 flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-accent" />
                  Suggested Volunteers
                </h3>
                {isLoading ? (
                  <div className="space-y-2">
                    {[1, 2, 3].map((i) => (
                      <Skeleton
                        key={`suggestion-skeleton-${i}`}
                        className="h-12 w-full"
                      />
                    ))}
                  </div>
                ) : suggestions && suggestions.length > 0 ? (
                  <div className="space-y-2">
                    {suggestions.slice(0, 3).map((s, i) => (
                      <SuggestionRow
                        key={s.volunteer.volunteerId.toString()}
                        suggestion={s}
                        rank={i + 1}
                      />
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground italic">
                    No volunteer suggestions available yet.
                  </p>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

function TimelineEntry({
  label,
  ts,
  color,
}: {
  label: string;
  ts: bigint;
  color: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className={`h-2 w-2 rounded-full shrink-0 ${color}`} />
      <div className="flex items-center justify-between w-full">
        <span className="text-sm text-foreground font-medium">{label}</span>
        <span className="text-xs text-muted-foreground">
          {formatTimestamp(ts)}
        </span>
      </div>
    </div>
  );
}

function SuggestionRow({
  suggestion,
  rank,
}: {
  suggestion: VolunteerSuggestion;
  rank: number;
}) {
  const score = Math.round(suggestion.score * 100);
  return (
    <div className="flex items-center gap-3 rounded-lg border border-border bg-muted/30 px-3 py-2">
      <span
        className={`text-xs font-bold w-5 text-center ${
          rank === 1 ? "text-accent" : "text-muted-foreground"
        }`}
      >
        #{rank}
      </span>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground truncate">
          {suggestion.volunteer.displayName}
        </p>
        <p className="text-xs text-muted-foreground">
          {suggestion.volunteer.location.address} ·{" "}
          {Number(suggestion.volunteer.completionCount)} pickups
        </p>
      </div>
      <Badge
        variant={score >= 80 ? "default" : "secondary"}
        className="text-[10px] font-bold shrink-0"
      >
        {score}%
      </Badge>
    </div>
  );
}

// ─── Sort Icon ────────────────────────────────────────────────────────────────

function SortIcon({
  col,
  sortKey,
  sortDir,
}: { col: SortKey; sortKey: SortKey; sortDir: SortDir }) {
  if (col !== sortKey)
    return <ChevronsUpDown className="h-3.5 w-3.5 text-muted-foreground" />;
  return sortDir === "asc" ? (
    <ChevronUp className="h-3.5 w-3.5" />
  ) : (
    <ChevronDown className="h-3.5 w-3.5" />
  );
}

// ─── AI Suggestion Block ──────────────────────────────────────────────────────

function AISuggestionBlock({
  post,
  index,
  onSelectPost,
}: {
  post: DonationPostPublic;
  index: number;
  onSelectPost: () => void;
}) {
  const { data: suggestions = [], isLoading } = useSuggestVolunteers(post.id);

  return (
    <div
      className="rounded-lg border border-border bg-muted/20 overflow-hidden"
      data-ocid={`admin.ai_suggestions.item.${index + 1}`}
    >
      <button
        type="button"
        onClick={onSelectPost}
        className="w-full text-left px-3 py-2 border-b border-border priority-high hover:bg-destructive/10 transition-colors"
        data-ocid={`admin.ai_suggestions.view_button.${index + 1}`}
      >
        <p className="text-sm font-semibold text-foreground truncate">
          {post.foodType}
        </p>
        <p className="text-xs text-muted-foreground">
          {post.location.address} · {post.quantity}
        </p>
      </button>
      <div className="px-3 py-2 space-y-1.5">
        {isLoading ? (
          <Skeleton className="h-8 w-full" />
        ) : suggestions.length === 0 ? (
          <p className="text-xs text-muted-foreground italic">
            No suggestions yet.
          </p>
        ) : (
          suggestions.slice(0, 3).map((s, i) => (
            <div
              key={s.volunteer.volunteerId.toString()}
              className="flex items-center justify-between gap-2"
              data-ocid={`admin.ai_suggestions.match.${index + 1}.${i + 1}`}
            >
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="text-[10px] font-bold text-muted-foreground w-3.5 shrink-0">
                  #{i + 1}
                </span>
                <span className="text-xs text-foreground truncate">
                  {s.volunteer.displayName}
                </span>
              </div>
              <Badge
                variant={
                  Math.round(s.score * 100) >= 80 ? "default" : "secondary"
                }
                className="text-[10px] font-bold shrink-0"
              >
                {Math.round(s.score * 100)}%
              </Badge>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function AdminDashboard() {
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("createdAt");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [selectedPost, setSelectedPost] = useState<DonationPostPublic | null>(
    null,
  );

  const { data: stats, isLoading: statsLoading } = useAdminStats();
  const { data: allPosts = [], isLoading: postsLoading } = useListAllPosts();
  const { data: searchResults = [], isLoading: searchLoading } =
    useSearchPosts(search);
  const { data: topVolunteers = [], isLoading: volunteersLoading } =
    useListTopVolunteers();

  const displayedPosts = search.trim().length > 0 ? searchResults : allPosts;

  const sorted = useMemo(() => {
    return [...displayedPosts].sort((a, b) => {
      let cmp = 0;
      if (sortKey === "foodType") cmp = a.foodType.localeCompare(b.foodType);
      else if (sortKey === "location")
        cmp = a.location.address.localeCompare(b.location.address);
      else if (sortKey === "urgency")
        cmp = urgencyRank(b.urgency) - urgencyRank(a.urgency);
      else if (sortKey === "status")
        cmp = statusRank(a.status) - statusRank(b.status);
      else if (sortKey === "createdAt") cmp = Number(b.createdAt - a.createdAt);
      return sortDir === "asc" ? -cmp : cmp;
    });
  }, [displayedPosts, sortKey, sortDir]);

  const highUrgencyOpen = useMemo(
    () =>
      allPosts.filter(
        (p) => p.urgency === Urgency.high && p.status === PostStatus.open,
      ),
    [allPosts],
  );

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortDir("desc");
    }
  }

  const isLoading = postsLoading || searchLoading;

  return (
    <Layout role={UserRole.admin}>
      <div className="min-h-screen bg-background" data-ocid="admin.page">
        {/* Page Header */}
        <div className="bg-card border-b border-border px-6 py-5">
          <div className="max-w-screen-xl mx-auto flex items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl font-bold text-foreground flex items-center gap-2">
                <BarChart3 className="h-6 w-6 text-primary" />
                Admin Dashboard
              </h1>
              <p className="text-sm text-muted-foreground mt-0.5">
                Monitor donations, manage volunteers, and track fulfillment
              </p>
            </div>
          </div>
        </div>

        <div className="max-w-screen-xl mx-auto px-6 py-6 space-y-8">
          {/* ── Stat Cards ── */}
          <section data-ocid="admin.stats.section">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <StatCard
                label="Total Posts"
                value={stats ? Number(stats.totalPosts) : "—"}
                icon={<Package className="h-5 w-5 text-primary" />}
                color="bg-primary/10"
                loading={statsLoading}
              />
              <StatCard
                label="Active Requests"
                value={stats ? Number(stats.activeRequests) : "—"}
                icon={<Clock className="h-5 w-5 text-accent" />}
                color="bg-accent/10"
                loading={statsLoading}
              />
              <StatCard
                label="Completed Pickups"
                value={stats ? Number(stats.completedPickups) : "—"}
                icon={<CheckCircle2 className="h-5 w-5 text-primary" />}
                color="bg-primary/10"
                loading={statsLoading}
              />
            </div>
          </section>

          {/* ── Two-column: Table + Sidepanels ── */}
          <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-6 items-start">
            {/* ── Posts Table ── */}
            <section className="space-y-3" data-ocid="admin.posts.section">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-lg font-semibold text-foreground">
                  All Donations
                </h2>
                <span className="text-xs text-muted-foreground">
                  {sorted.length} {sorted.length === 1 ? "entry" : "entries"}
                </span>
              </div>

              {/* Search */}
              <div className="relative" data-ocid="admin.search_input">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by food type or location…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    aria-label="Clear search"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Table */}
              <div className="rounded-xl border border-border overflow-hidden bg-card">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm min-w-[700px]">
                    <thead>
                      <tr className="bg-muted/40 border-b border-border">
                        {(
                          [
                            { key: "foodType" as SortKey, label: "Food Type" },
                            { key: null, label: "Quantity" },
                            { key: "location" as SortKey, label: "Location" },
                            { key: "urgency" as SortKey, label: "Urgency" },
                            { key: "status" as SortKey, label: "Status" },
                            { key: null, label: "Donor" },
                            { key: null, label: "Volunteer" },
                            { key: "createdAt" as SortKey, label: "Created" },
                            { key: null, label: "" },
                          ] as { key: SortKey | null; label: string }[]
                        ).map((col) => (
                          <th
                            key={col.label || "actions"}
                            className={`px-4 py-3 text-left text-xs font-semibold uppercase tracking-widest text-muted-foreground whitespace-nowrap ${
                              col.key
                                ? "cursor-pointer hover:text-foreground select-none"
                                : ""
                            }`}
                            onClick={
                              col.key
                                ? () => toggleSort(col.key as SortKey)
                                : undefined
                            }
                            onKeyDown={
                              col.key
                                ? (e: React.KeyboardEvent) => {
                                    if (e.key === "Enter" || e.key === " ")
                                      toggleSort(col.key as SortKey);
                                  }
                                : undefined
                            }
                          >
                            <div className="flex items-center gap-1">
                              {col.label}
                              {col.key && (
                                <SortIcon
                                  col={col.key}
                                  sortKey={sortKey}
                                  sortDir={sortDir}
                                />
                              )}
                            </div>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {isLoading ? (
                        ["r0", "r1", "r2", "r3", "r4"].map((rk) => (
                          <tr key={rk} className="border-b border-border">
                            {[
                              "c0",
                              "c1",
                              "c2",
                              "c3",
                              "c4",
                              "c5",
                              "c6",
                              "c7",
                              "c8",
                            ].map((ck) => (
                              <td key={ck} className="px-4 py-3">
                                <Skeleton className="h-4 w-full" />
                              </td>
                            ))}
                          </tr>
                        ))
                      ) : sorted.length === 0 ? (
                        <tr>
                          <td
                            colSpan={9}
                            className="px-4 py-12 text-center text-muted-foreground"
                            data-ocid="admin.posts.empty_state"
                          >
                            {search
                              ? "No posts match your search."
                              : "No donation posts yet."}
                          </td>
                        </tr>
                      ) : (
                        sorted.map((post, idx) => (
                          <motion.tr
                            key={post.id.toString()}
                            className="border-b border-border hover:bg-muted/30 cursor-pointer transition-colors group"
                            onClick={() => setSelectedPost(post)}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: Math.min(idx * 0.03, 0.3) }}
                            data-ocid={`admin.posts.item.${idx + 1}`}
                          >
                            <td className="px-4 py-3">
                              <span
                                className={`inline-block pl-2 border-l-2 font-medium text-foreground ${
                                  post.urgency === Urgency.high
                                    ? "border-destructive"
                                    : "border-primary/40"
                                }`}
                              >
                                {post.foodType}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-muted-foreground max-w-[120px] truncate">
                              {post.quantity}
                            </td>
                            <td className="px-4 py-3 text-muted-foreground max-w-[120px] truncate">
                              {post.location.address}
                            </td>
                            <td className="px-4 py-3">
                              <UrgencyBadge urgency={post.urgency} />
                            </td>
                            <td className="px-4 py-3">
                              <StatusBadge status={post.status} />
                            </td>
                            <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                              {post.donorId.toString().slice(0, 8)}…
                            </td>
                            <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                              {post.assignedVolunteer ? (
                                `${post.assignedVolunteer.toString().slice(0, 8)}…`
                              ) : (
                                <span className="text-muted-foreground/50 italic">
                                  —
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                              {formatTimestamp(post.createdAt)}
                            </td>
                            <td className="px-4 py-3">
                              <ChevronRight className="h-4 w-4 text-muted-foreground/50 group-hover:text-muted-foreground transition-colors" />
                            </td>
                          </motion.tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            {/* ── Side Panels ── */}
            <div className="space-y-6">
              {/* Top Volunteers Leaderboard */}
              <Card
                className="card-elevated"
                data-ocid="admin.volunteers.section"
              >
                <CardHeader className="pb-3">
                  <CardTitle className="font-display text-base flex items-center gap-2">
                    <Trophy className="h-4 w-4 text-accent" />
                    Top Volunteers
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {volunteersLoading ? (
                    ["v0", "v1", "v2", "v3", "v4"].map((vk) => (
                      <Skeleton key={vk} className="h-10 w-full" />
                    ))
                  ) : topVolunteers.length === 0 ? (
                    <p
                      className="text-sm text-muted-foreground text-center py-4"
                      data-ocid="admin.volunteers.empty_state"
                    >
                      No volunteers yet.
                    </p>
                  ) : (
                    topVolunteers.slice(0, 10).map((v, idx) => (
                      <div
                        key={v.volunteerId.toString()}
                        className="flex items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-muted/40 transition-colors"
                        data-ocid={`admin.volunteers.item.${idx + 1}`}
                      >
                        <span
                          className={`text-xs font-bold w-5 text-center shrink-0 ${
                            idx === 0
                              ? "text-accent"
                              : idx === 1
                                ? "text-muted-foreground"
                                : "text-muted-foreground/60"
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground truncate">
                            {v.displayName}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {v.location.address}
                          </p>
                        </div>
                        <Badge
                          variant="outline"
                          className="text-[10px] shrink-0"
                        >
                          {Number(v.completionCount)} done
                        </Badge>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>

              {/* AI Suggestions for High-Urgency Open Posts */}
              <Card
                className="card-elevated"
                data-ocid="admin.ai_suggestions.section"
              >
                <CardHeader className="pb-3">
                  <CardTitle className="font-display text-base flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-primary" />
                    AI Volunteer Matches
                  </CardTitle>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    High-urgency open posts
                  </p>
                </CardHeader>
                <CardContent className="space-y-4">
                  {postsLoading ? (
                    ["a0", "a1"].map((ak) => (
                      <Skeleton key={ak} className="h-24 w-full" />
                    ))
                  ) : highUrgencyOpen.length === 0 ? (
                    <p
                      className="text-sm text-muted-foreground text-center py-4"
                      data-ocid="admin.ai_suggestions.empty_state"
                    >
                      No high-urgency open posts.
                    </p>
                  ) : (
                    highUrgencyOpen
                      .slice(0, 5)
                      .map((post, pidx) => (
                        <AISuggestionBlock
                          key={post.id.toString()}
                          post={post}
                          index={pidx}
                          onSelectPost={() => setSelectedPost(post)}
                        />
                      ))
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* Post Detail Modal */}
      {selectedPost && (
        <PostDetailModal
          post={selectedPost}
          onClose={() => setSelectedPost(null)}
        />
      )}
    </Layout>
  );
}
