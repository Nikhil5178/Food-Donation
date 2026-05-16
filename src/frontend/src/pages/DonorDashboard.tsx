import { PostStatus, Urgency, UserRole } from "@/backend";
import { Layout } from "@/components/Layout";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { StatusBadge } from "@/components/StatusBadge";
import { UrgencyBadge } from "@/components/UrgencyBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import {
  useCreatePost,
  useGetMyRole,
  useListMyPosts,
} from "@/hooks/useBackend";
import type { CreatePostInput, DonationPostPublic } from "@/types";
import { formatPickupWindow, formatTimestamp } from "@/types";
import {
  Activity,
  AlertTriangle,
  CheckCircle,
  ChevronUp,
  Clock,
  MapPin,
  Package,
  PlusCircle,
  User,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

// ─── Stat Card ─────────────────────────────────────────────────────────────────
function StatCard({
  icon,
  label,
  value,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  accent?: string;
}) {
  return (
    <div className="card-elevated p-4 flex items-center gap-3">
      <div
        className={`flex h-10 w-10 items-center justify-center rounded-lg ${accent ?? "bg-primary/10"}`}
      >
        {icon}
      </div>
      <div>
        <p className="text-2xl font-display font-bold text-foreground">
          {value}
        </p>
        <p className="text-xs text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

// ─── Post Card ─────────────────────────────────────────────────────────────────
function DonationPostCard({
  post,
  index,
}: {
  post: DonationPostPublic;
  index: number;
}) {
  const priorityClass =
    post.urgency === Urgency.high ? "priority-high" : "priority-low";

  return (
    <div
      data-ocid={`donor.post.item.${index + 1}`}
      className={`${priorityClass} rounded-md p-4 flex flex-col gap-2 transition-smooth hover:shadow-md`}
    >
      <div className="flex items-start justify-between gap-2 flex-wrap">
        <div className="flex-1 min-w-0">
          <h3 className="font-display font-semibold text-foreground text-base leading-tight truncate">
            {post.foodType}
          </h3>
          <p className="text-sm text-muted-foreground">{post.quantity}</p>
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          <UrgencyBadge urgency={post.urgency} />
          <StatusBadge status={post.status} />
        </div>
      </div>

      {post.description && (
        <p className="text-sm text-muted-foreground line-clamp-2">
          {post.description}
        </p>
      )}

      <div className="flex flex-wrap gap-3 text-xs text-muted-foreground mt-1">
        <span className="flex items-center gap-1">
          <MapPin className="h-3 w-3 flex-shrink-0" />
          <span className="truncate max-w-[12rem]">
            {post.location.address}
          </span>
        </span>
        <span className="flex items-center gap-1">
          <Clock className="h-3 w-3 flex-shrink-0" />
          {formatPickupWindow(post.pickupWindowStart, post.pickupWindowEnd)}
        </span>
      </div>

      {post.assignedVolunteer && (
        <div className="flex items-center gap-1.5 mt-1">
          <User className="h-3 w-3 text-primary" />
          <span className="text-xs text-primary font-medium">
            Volunteer assigned
          </span>
        </div>
      )}

      <p className="text-[11px] text-muted-foreground/70">
        Posted {formatTimestamp(post.createdAt)}
      </p>
    </div>
  );
}

// ─── Create Form ───────────────────────────────────────────────────────────────
function CreateDonationForm({ onClose }: { onClose: () => void }) {
  const createPost = useCreatePost();

  const [foodType, setFoodType] = useState("");
  const [quantity, setQuantity] = useState("");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const [pickupStart, setPickupStart] = useState("");
  const [pickupEnd, setPickupEnd] = useState("");
  const [urgency, setUrgency] = useState<Urgency>(Urgency.normal);

  function validate(): string | null {
    if (!foodType.trim()) return "Food type is required.";
    if (!quantity.trim()) return "Quantity is required.";
    if (!address.trim()) return "Address is required.";
    if (!pickupStart) return "Pickup window start is required.";
    if (!pickupEnd) return "Pickup window end is required.";
    if (new Date(pickupEnd) <= new Date(pickupStart))
      return "Pickup end must be after start.";
    return null;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const err = validate();
    if (err) {
      toast.error(err);
      return;
    }

    const startMs = BigInt(new Date(pickupStart).getTime()) * 1_000_000n;
    const endMs = BigInt(new Date(pickupEnd).getTime()) * 1_000_000n;
    const latNum = Number.parseFloat(lat) || 0;
    const lngNum = Number.parseFloat(lng) || 0;

    const input: CreatePostInput = {
      foodType: foodType.trim(),
      quantity: quantity.trim(),
      description: description.trim(),
      location: { address: address.trim(), lat: latNum, lng: lngNum },
      pickupWindowStart: startMs,
      pickupWindowEnd: endMs,
      urgency,
    };

    try {
      await createPost.mutateAsync(input);
      toast.success("Donation posted successfully!");
      onClose();
    } catch {
      toast.error("Failed to create post. Please try again.");
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5"
      data-ocid="donor.create_form"
      noValidate
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="foodType">Food Type *</Label>
          <Input
            id="foodType"
            placeholder="e.g. Fresh Vegetables, Baked Goods"
            value={foodType}
            onChange={(e) => setFoodType(e.target.value)}
            data-ocid="donor.foodtype_input"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="quantity">Quantity *</Label>
          <Input
            id="quantity"
            placeholder="e.g. 20 lbs, 3 boxes"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            data-ocid="donor.quantity_input"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="address">Pickup Address *</Label>
        <Input
          id="address"
          placeholder="123 Main St, City, State"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          data-ocid="donor.address_input"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="lat">Latitude (optional)</Label>
          <Input
            id="lat"
            placeholder="37.7749"
            type="number"
            step="any"
            value={lat}
            onChange={(e) => setLat(e.target.value)}
            data-ocid="donor.lat_input"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="lng">Longitude (optional)</Label>
          <Input
            id="lng"
            placeholder="-122.4194"
            type="number"
            step="any"
            value={lng}
            onChange={(e) => setLng(e.target.value)}
            data-ocid="donor.lng_input"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="pickupStart">Pickup Window Start *</Label>
          <Input
            id="pickupStart"
            type="datetime-local"
            value={pickupStart}
            onChange={(e) => setPickupStart(e.target.value)}
            data-ocid="donor.pickup_start_input"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="pickupEnd">Pickup Window End *</Label>
          <Input
            id="pickupEnd"
            type="datetime-local"
            value={pickupEnd}
            onChange={(e) => setPickupEnd(e.target.value)}
            data-ocid="donor.pickup_end_input"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="description">Additional Notes</Label>
        <Textarea
          id="description"
          placeholder="Any special handling instructions, dietary info, allergies…"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          data-ocid="donor.description_textarea"
        />
      </div>

      <div className="space-y-2">
        <Label>Urgency</Label>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setUrgency(Urgency.normal)}
            data-ocid="donor.urgency_normal_toggle"
            className={`flex-1 rounded-md border px-3 py-2 text-sm font-medium transition-smooth ${
              urgency === Urgency.normal
                ? "border-primary bg-primary/10 text-primary"
                : "border-border bg-card text-muted-foreground hover:border-primary/50"
            }`}
          >
            Normal
          </button>
          <button
            type="button"
            onClick={() => setUrgency(Urgency.high)}
            data-ocid="donor.urgency_high_toggle"
            className={`flex-1 flex items-center justify-center gap-1.5 rounded-md border px-3 py-2 text-sm font-medium transition-smooth ${
              urgency === Urgency.high
                ? "border-destructive bg-destructive/10 text-destructive"
                : "border-border bg-card text-muted-foreground hover:border-destructive/50"
            }`}
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            High Urgency
          </button>
        </div>
      </div>

      <div className="flex gap-3 pt-1">
        <Button
          type="submit"
          disabled={createPost.isPending}
          className="flex-1"
          data-ocid="donor.submit_button"
        >
          {createPost.isPending ? "Posting…" : "Post Donation"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          data-ocid="donor.cancel_button"
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}

// ─── Main Dashboard ────────────────────────────────────────────────────────────
export function DonorDashboard() {
  const { data: posts = [], isLoading } = useListMyPosts();
  const { data: userRole } = useGetMyRole();
  const [showForm, setShowForm] = useState(false);

  const total = posts.length;
  const active = posts.filter(
    (p) => p.status === PostStatus.open || p.status === PostStatus.assigned,
  ).length;
  const completed = posts.filter(
    (p) => p.status === PostStatus.completed,
  ).length;
  const highUrgency = posts.filter((p) => p.urgency === Urgency.high).length;

  const sortedPosts = [...posts].sort((a, b) => {
    const statusOrder: Record<PostStatus, number> = {
      [PostStatus.open]: 0,
      [PostStatus.assigned]: 1,
      [PostStatus.completed]: 2,
    };
    if (statusOrder[a.status] !== statusOrder[b.status])
      return statusOrder[a.status] - statusOrder[b.status];
    if (a.urgency === Urgency.high && b.urgency !== Urgency.high) return -1;
    if (b.urgency === Urgency.high && a.urgency !== Urgency.high) return 1;
    return Number(b.createdAt - a.createdAt);
  });

  return (
    <Layout role={userRole ?? null}>
      <div className="container mx-auto max-w-3xl px-4 py-8">
        <div className="mb-8 flex flex-col gap-1">
          <h1
            className="font-display text-3xl font-bold text-foreground"
            data-ocid="donor.page"
          >
            Donor Dashboard
          </h1>
          <p className="text-muted-foreground">
            Manage your food donations and track their status.
          </p>
        </div>

        {/* Stats */}
        <section
          className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4"
          data-ocid="donor.stats_section"
        >
          <StatCard
            icon={<Package className="h-5 w-5 text-primary" />}
            label="Total Posts"
            value={total}
            accent="bg-primary/10"
          />
          <StatCard
            icon={<Activity className="h-5 w-5 text-accent-foreground" />}
            label="Active / Pending"
            value={active}
            accent="bg-accent/20"
          />
          <StatCard
            icon={<CheckCircle className="h-5 w-5 text-primary" />}
            label="Completed"
            value={completed}
            accent="bg-primary/10"
          />
          <StatCard
            icon={<AlertTriangle className="h-5 w-5 text-destructive" />}
            label="High Urgency"
            value={highUrgency}
            accent="bg-destructive/10"
          />
        </section>

        {/* Create donation */}
        <section className="mb-8" data-ocid="donor.create_section">
          {!showForm ? (
            <Button
              type="button"
              className="w-full gap-2"
              onClick={() => setShowForm(true)}
              data-ocid="donor.new_post_button"
            >
              <PlusCircle className="h-4 w-4" />
              Post a New Donation
            </Button>
          ) : (
            <Card className="card-elevated">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="font-display text-lg">
                    New Food Donation
                  </CardTitle>
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="text-muted-foreground hover:text-foreground transition-smooth"
                    aria-label="Collapse form"
                    data-ocid="donor.collapse_form_button"
                  >
                    <ChevronUp className="h-5 w-5" />
                  </button>
                </div>
              </CardHeader>
              <Separator />
              <CardContent className="pt-5">
                <CreateDonationForm onClose={() => setShowForm(false)} />
              </CardContent>
            </Card>
          )}
        </section>

        {/* Posts list */}
        <section data-ocid="donor.posts_section">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-xl font-semibold text-foreground">
              My Donations
            </h2>
            {total > 0 && (
              <Badge variant="outline" className="text-xs">
                {total} post{total !== 1 ? "s" : ""}
              </Badge>
            )}
          </div>

          {isLoading ? (
            <div data-ocid="donor.posts_loading_state">
              <LoadingSpinner label="Loading your donations…" />
            </div>
          ) : sortedPosts.length === 0 ? (
            <div
              data-ocid="donor.posts_empty_state"
              className="flex flex-col items-center justify-center gap-4 rounded-lg border border-dashed border-border bg-muted/30 py-14 text-center"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
                <Package className="h-7 w-7 text-primary" />
              </div>
              <div>
                <p className="font-display text-lg font-semibold text-foreground">
                  No donations yet
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Post your first donation to get started.
                </p>
              </div>
              <Button
                type="button"
                onClick={() => setShowForm(true)}
                className="gap-2"
                data-ocid="donor.empty_new_post_button"
              >
                <PlusCircle className="h-4 w-4" />
                Post a Donation
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {sortedPosts.map((post, idx) => (
                <DonationPostCard
                  key={post.id.toString()}
                  post={post}
                  index={idx}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </Layout>
  );
}
