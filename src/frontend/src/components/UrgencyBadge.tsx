import { Urgency } from "@/backend";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle } from "lucide-react";

interface UrgencyBadgeProps {
  urgency: Urgency;
  className?: string;
}

export function UrgencyBadge({ urgency, className = "" }: UrgencyBadgeProps) {
  if (urgency === Urgency.high) {
    return (
      <Badge
        variant="destructive"
        className={`gap-1 font-semibold uppercase tracking-wide text-[10px] ${className}`}
      >
        <AlertTriangle className="h-3 w-3" />
        High Urgency
      </Badge>
    );
  }

  return (
    <Badge
      variant="secondary"
      className={`font-medium uppercase tracking-wide text-[10px] ${className}`}
    >
      Normal
    </Badge>
  );
}
