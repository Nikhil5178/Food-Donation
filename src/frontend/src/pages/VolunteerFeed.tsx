import { PostStatus, Urgency, UserRole } from "@/backend";
import { Layout } from "@/components/Layout";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { StatusBadge } from "@/components/StatusBadge";
import { UrgencyBadge } from "@/components/UrgencyBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  useAcceptPost,
  useListAllPosts,
  useListOpenPosts,
  useMarkFulfilled,
  useMyVolunteerProfile,
  useSuggestVolunteers,
  useUpsertVolunteerProfile,
} from "@/hooks/useBackend";
import type { DonationPostPublic, UpdateProfileInput } from "@/types";
import { formatPickupWindow } from "@/types";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  MapPin,
  Package,
  Search,
  Star,
  User,
  UserCheck,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

// ─── Post Card ────────────────────────────────────────────────────────────────

interface PostCardProps {
  post: DonationPostPublic;
  myPrincipalText: string | undefined;
  onAccept: (id: bigint) => void;
  onFulfill: (id: bigint) => void;
  acceptingId: bigint | null;
  fulfillingId: bigint | null;
  index: number;
}

function PostCard({
  post,
  myPrincipalText,
  onAccept,
  onFulfill,
  acceptingId,
  fulfillingId,
  index,
}: PostCardProps) {
  const [showSuggestions, setShowSuggestions] = useState(false);
  const isAssignedToMe =
    post.assignedVolunteer !== undefined &&
    myPrincipalText !== undefined &&
    post.assignedVolunteer.toString() === myPrincipalText;
  const isOpen = post.status === PostStatus.open;
  const isAssigned = post.status === PostStatus.assigned;
  const priorityClass =
    post.urgency === Urgency.high ? "priority-high" : "priority-low";

  const { data: suggestions, isLoading: sugLoading } = useSuggestVolunteers(
    showSuggestions ? post.id : null,
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ delay: index * 0.05, duration: 0.22 }}
      layout
      className={`card-elevated overflow-hidden ${priorityClass}`}
      data-ocid={`volunteer_feed.feed_list.item.${index + 1}`}
    >
      <div className="p-4 sm:p-5">
        {/* Header row */}
        <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
          <div className="flex-1 min-w-0">
            <h3 className="font-display font-semibold text-foreground text-base sm:text-lg leading-tight truncate">
              {post.foodType}
            </h3>
            <p className="text-sm text-muted-foreground mt-0.5">
              {post.quantity}
            </p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <UrgencyBadge urgency={post.urgency} />
            <StatusBadge status={post.status} />
          </div>
        </div>

        {post.description && (
          <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
            {post.description}
          </p>
        )}

        <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground mb-4">
          <span className="flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 flex-shrink-0" />
            {post.location.address}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 flex-shrink-0" />
            {formatPickupWindow(post.pickupWindowStart, post.pickupWindowEnd)}
          </span>
          <span className="flex items-center gap-1">
            <Package className="h-3.5 w-3.5 flex-shrink-0" />
            {post.quantity}
          </span>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {isOpen && (
            <Button
              type="button"
              size="sm"
              onClick={() => onAccept(post.id)}
              disabled={acceptingId === post.id}
              data-ocid={`volunteer_feed.accept_button.${index + 1}`}
              className="gap-1.5"
            >
              {acceptingId === post.id ? (
                <LoadingSpinner size="sm" />
              ) : (
                <UserCheck className="h-4 w-4" />
              )}
              {acceptingId === post.id ? "Accepting…" : "Accept Request"}
            </Button>
          )}

          {isAssigned && isAssignedToMe && (
            <>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => onFulfill(post.id)}
                disabled={fulfillingId === post.id}
                data-ocid={`volunteer_feed.fulfill_button.${index + 1}`}
                className="gap-1.5 border-primary/40 text-primary hover:bg-primary/10"
              >
                {fulfillingId === post.id ? (
                  <LoadingSpinner size="sm" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                {fulfillingId === post.id ? "Completing…" : "Mark Fulfilled"}
              </Button>
              <Badge
                variant="outline"
                className="gap-1 text-[10px] font-semibold uppercase tracking-wide text-primary border-primary/30 bg-primary/5"
              >
                <UserCheck className="h-3 w-3" />
                Assigned to you
              </Badge>
            </>
          )}

          {isOpen && (
            <button
              type="button"
              onClick={() => setShowSuggestions((v) => !v)}
              className="ml-auto flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-smooth"
              data-ocid={`volunteer_feed.suggestions_toggle.${index + 1}`}
              aria-label="Toggle match score"
            >
              <Star className="h-3.5 w-3.5" />
              Match score
              {showSuggestions ? (
                <ChevronUp className="h-3 w-3" />
              ) : (
                <ChevronDown className="h-3 w-3" />
              )}
            </button>
          )}
        </div>

        {/* Smart suggestions panel */}
        <AnimatePresence>
          {showSuggestions && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22, ease: "easeInOut" }}
              className="overflow-hidden"
            >
              <div className="mt-3 pt-3 border-t border-border">
                <p className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1">
                  <Star className="h-3 w-3 text-accent" />
                  Smart match — see how well you fit this request
                </p>
                {sugLoading ? (
                  <div className="space-y-2">
                    {[0, 1].map((i) => (
                      <Skeleton key={i} className="h-8 w-full rounded-md" />
                    ))}
                  </div>
                ) : suggestions && suggestions.length > 0 ? (
                  <ul className="space-y-1.5">
                    {suggestions.slice(0, 3).map((sug, idx) => (
                      <li
                        key={sug.volunteer.volunteerId.toString()}
                        className="flex items-center justify-between rounded-md bg-muted/40 px-3 py-2"
                        data-ocid={`volunteer_feed.suggestion.item.${idx + 1}`}
                      >
                        <span className="text-sm font-medium text-foreground truncate">
                          {sug.volunteer.displayName}
                        </span>
                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          <div className="w-16 h-1.5 rounded-full bg-muted overflow-hidden">
                            <div
                              className="h-full rounded-full bg-accent"
                              style={{
                                width: `${Math.round(sug.score * 100)}%`,
                              }}
                            />
                          </div>
                          <span className="text-xs font-semibold text-accent tabular-nums">
                            {Math.round(sug.score * 100)}%
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-muted-foreground italic">
                    No suggestions available yet.
                  </p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

function PostCardSkeleton() {
  return (
    <div className="card-elevated p-4 sm:p-5 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-1.5 flex-1">
          <Skeleton className="h-5 w-2/3" />
          <Skeleton className="h-3.5 w-1/3" />
        </div>
        <Skeleton className="h-5 w-16" />
      </div>
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-4/5" />
      <div className="flex gap-3">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-3 w-32" />
      </div>
      <Skeleton className="h-8 w-32 rounded-md" />
    </div>
  );
}

// ─── Profile Modal ────────────────────────────────────────────────────────────

function ProfileModal() {
  const { data: profile, isLoading } = useMyVolunteerProfile();
  const upsert = useUpsertVolunteerProfile();
  const [open, setOpen] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [address, setAddress] = useState("");
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");

  function handleOpen() {
    if (profile) {
      setDisplayName(profile.displayName);
      setAddress(profile.location.address);
      setLat(String(profile.location.lat));
      setLng(String(profile.location.lng));
    }
    setOpen(true);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const input: UpdateProfileInput = {
      displayName: displayName.trim(),
      location: {
        address: address.trim(),
        lat: Number.parseFloat(lat) || 0,
        lng: Number.parseFloat(lng) || 0,
      },
    };
    upsert.mutate(input, {
      onSuccess: () => {
        toast.success("Profile updated!");
        setOpen(false);
      },
      onError: () => toast.error("Failed to update profile."),
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleOpen}
          className="gap-1.5"
          data-ocid="volunteer_feed.profile_button"
        >
          <User className="h-4 w-4" />
          {isLoading ? "…" : profile ? profile.displayName : "Set up profile"}
        </Button>
      </DialogTrigger>

      <DialogContent
        className="sm:max-w-md"
        data-ocid="volunteer_feed.profile_dialog"
      >
        <DialogHeader>
          <DialogTitle className="font-display">Volunteer Profile</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label htmlFor="vol-displayName">Display Name</Label>
            <Input
              id="vol-displayName"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Your name"
              required
              data-ocid="volunteer_feed.profile_name_input"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="vol-address">Address</Label>
            <Input
              id="vol-address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="123 Main St, City"
              required
              data-ocid="volunteer_feed.profile_address_input"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="vol-lat">Latitude</Label>
              <Input
                id="vol-lat"
                type="number"
                step="any"
                value={lat}
                onChange={(e) => setLat(e.target.value)}
                placeholder="37.7749"
                data-ocid="volunteer_feed.profile_lat_input"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="vol-lng">Longitude</Label>
              <Input
                id="vol-lng"
                type="number"
                step="any"
                value={lng}
                onChange={(e) => setLng(e.target.value)}
                placeholder="-122.4194"
                data-ocid="volunteer_feed.profile_lng_input"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              data-ocid="volunteer_feed.profile_cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={upsert.isPending}
              data-ocid="volunteer_feed.profile_submit_button"
            >
              {upsert.isPending ? "Saving…" : "Save profile"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export function VolunteerFeed() {
  const { identity } = useInternetIdentity();
  const myPrincipalText = identity?.getPrincipal().toString();

  const { data: openPosts, isLoading: openLoading } = useListOpenPosts();
  const { data: allPosts, isLoading: allLoading } = useListAllPosts();

  const acceptPost = useAcceptPost();
  const markFulfilled = useMarkFulfilled();

  const [acceptingId, setAcceptingId] = useState<bigint | null>(null);
  const [fulfillingId, setFulfillingId] = useState<bigint | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [urgencyFilter, setUrgencyFilter] = useState<"all" | "high" | "normal">(
    "all",
  );

  function handleAccept(postId: bigint) {
    setAcceptingId(postId);
    acceptPost.mutate(postId, {
      onSuccess: (ok) => {
        setAcceptingId(null);
        if (ok) toast.success("Request accepted! It's now assigned to you.");
        else toast.error("Could not accept this request.");
      },
      onError: () => {
        setAcceptingId(null);
        toast.error("Something went wrong. Please try again.");
      },
    });
  }

  function handleFulfill(postId: bigint) {
    setFulfillingId(postId);
    markFulfilled.mutate(postId, {
      onSuccess: (ok) => {
        setFulfillingId(null);
        if (ok) toast.success("Marked as fulfilled! Great work! 🎉");
        else toast.error("Could not mark as fulfilled.");
      },
      onError: () => {
        setFulfillingId(null);
        toast.error("Something went wrong. Please try again.");
      },
    });
  }

  const myAssignedPosts = (allPosts ?? []).filter(
    (p) =>
      p.status === PostStatus.assigned &&
      p.assignedVolunteer !== undefined &&
      myPrincipalText !== undefined &&
      p.assignedVolunteer.toString() === myPrincipalText,
  );

  const filteredOpenPosts = (openPosts ?? []).filter((p) => {
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      !term ||
      p.foodType.toLowerCase().includes(term) ||
      p.description.toLowerCase().includes(term) ||
      p.location.address.toLowerCase().includes(term);
    const matchesUrgency =
      urgencyFilter === "all" ||
      (urgencyFilter === "high" && p.urgency === Urgency.high) ||
      (urgencyFilter === "normal" && p.urgency === Urgency.normal);
    return matchesSearch && matchesUrgency;
  });

  const sortedPosts = [...filteredOpenPosts].sort((a, b) => {
    if (a.urgency === Urgency.high && b.urgency !== Urgency.high) return -1;
    if (a.urgency !== Urgency.high && b.urgency === Urgency.high) return 1;
    return Number(b.createdAt - a.createdAt);
  });

  return (
    <Layout role={UserRole.user}>
      {/* Page header zone */}
      <div className="bg-card border-b border-border">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="font-display font-bold text-2xl sm:text-3xl text-foreground">
                Volunteer Feed
              </h1>
              <p className="text-sm text-muted-foreground mt-0.5">
                Find food donation requests and help your community.
              </p>
            </div>
            <ProfileModal />
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="container mx-auto px-4 py-6">
        <Tabs defaultValue="open" data-ocid="volunteer_feed.tabs">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6">
            <TabsList className="self-start">
              <TabsTrigger value="open" data-ocid="volunteer_feed.open_tab">
                Open Requests
                {openPosts && openPosts.length > 0 && (
                  <Badge
                    variant="secondary"
                    className="ml-1.5 text-[10px] px-1.5 py-0"
                  >
                    {openPosts.length}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="mine" data-ocid="volunteer_feed.mine_tab">
                My Requests
                {myAssignedPosts.length > 0 && (
                  <Badge
                    variant="secondary"
                    className="ml-1.5 text-[10px] px-1.5 py-0"
                  >
                    {myAssignedPosts.length}
                  </Badge>
                )}
              </TabsTrigger>
            </TabsList>

            {/* Search + filter */}
            <div className="flex flex-1 gap-2 sm:justify-end flex-wrap">
              <div className="relative flex-1 sm:flex-none sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                <Input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search food type, location…"
                  className="pl-9 text-sm"
                  data-ocid="volunteer_feed.search_input"
                />
              </div>
              <Select
                value={urgencyFilter}
                onValueChange={(v) =>
                  setUrgencyFilter(v as "all" | "high" | "normal")
                }
              >
                <SelectTrigger
                  className="w-36 text-sm"
                  data-ocid="volunteer_feed.urgency_filter"
                >
                  <SelectValue placeholder="All urgency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All urgency</SelectItem>
                  <SelectItem value="high">High urgency</SelectItem>
                  <SelectItem value="normal">Normal</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Open requests */}
          <TabsContent value="open" className="mt-0">
            {openLoading ? (
              <div
                className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
                data-ocid="volunteer_feed.open_list.loading_state"
              >
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <PostCardSkeleton key={i} />
                ))}
              </div>
            ) : sortedPosts.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center justify-center py-20 text-center"
                data-ocid="volunteer_feed.open_list.empty_state"
              >
                <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-4">
                  <Package className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="font-display font-semibold text-lg text-foreground">
                  {searchTerm || urgencyFilter !== "all"
                    ? "No matching requests"
                    : "No open requests right now"}
                </h3>
                <p className="text-sm text-muted-foreground mt-1 max-w-xs">
                  {searchTerm || urgencyFilter !== "all"
                    ? "Try adjusting your search or filter."
                    : "Check back soon — new food donations are posted regularly."}
                </p>
                {(searchTerm || urgencyFilter !== "all") && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-4"
                    onClick={() => {
                      setSearchTerm("");
                      setUrgencyFilter("all");
                    }}
                    data-ocid="volunteer_feed.clear_filters_button"
                  >
                    Clear filters
                  </Button>
                )}
              </motion.div>
            ) : (
              <motion.div
                layout
                className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
                data-ocid="volunteer_feed.open_list"
              >
                <AnimatePresence mode="popLayout">
                  {sortedPosts.map((post, idx) => (
                    <PostCard
                      key={post.id.toString()}
                      post={post}
                      myPrincipalText={myPrincipalText}
                      onAccept={handleAccept}
                      onFulfill={handleFulfill}
                      acceptingId={acceptingId}
                      fulfillingId={fulfillingId}
                      index={idx}
                    />
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
          </TabsContent>

          {/* My assigned requests */}
          <TabsContent value="mine" className="mt-0">
            {allLoading ? (
              <div
                className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
                data-ocid="volunteer_feed.mine_list.loading_state"
              >
                {[0, 1, 2].map((i) => (
                  <PostCardSkeleton key={i} />
                ))}
              </div>
            ) : myAssignedPosts.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center justify-center py-20 text-center"
                data-ocid="volunteer_feed.mine_list.empty_state"
              >
                <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-4">
                  <UserCheck className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="font-display font-semibold text-lg text-foreground">
                  No accepted requests yet
                </h3>
                <p className="text-sm text-muted-foreground mt-1 max-w-xs">
                  Go to Open Requests and accept a donation to see it here.
                </p>
              </motion.div>
            ) : (
              <motion.div
                layout
                className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
                data-ocid="volunteer_feed.mine_list"
              >
                <AnimatePresence mode="popLayout">
                  {myAssignedPosts.map((post, idx) => (
                    <PostCard
                      key={post.id.toString()}
                      post={post}
                      myPrincipalText={myPrincipalText}
                      onAccept={handleAccept}
                      onFulfill={handleFulfill}
                      acceptingId={acceptingId}
                      fulfillingId={fulfillingId}
                      index={idx}
                    />
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
