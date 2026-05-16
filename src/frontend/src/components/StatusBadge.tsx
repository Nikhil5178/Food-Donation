import { PostStatus } from "@/backend";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Clock, UserCheck } from "lucide-react";

interface StatusBadgeProps {
  status: PostStatus;
  className?: string;
}

const statusConfig: Record<
  PostStatus,
  {
    label: string;
    icon: React.ReactNode;
    variant: "default" | "secondary" | "outline" | "destructive";
  }
> = {
  [PostStatus.open]: {
    label: "Open",
    icon: <Clock className="h-3 w-3" />,
    variant: "default",
  },
  [PostStatus.assigned]: {
    label: "Assigned",
    icon: <UserCheck className="h-3 w-3" />,
    variant: "secondary",
  },
  [PostStatus.completed]: {
    label: "Completed",
    icon: <CheckCircle className="h-3 w-3" />,
    variant: "outline",
  },
};

export function StatusBadge({ status, className = "" }: StatusBadgeProps) {
  const config = statusConfig[status];
  return (
    <Badge
      variant={config.variant}
      className={`gap-1 text-[10px] font-semibold uppercase tracking-wide ${className}`}
    >
      {config.icon}
      {config.label}
    </Badge>
  );
}
