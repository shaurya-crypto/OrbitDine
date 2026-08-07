import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: "new" | "accepted" | "preparing" | "ready" | "out_for_delivery" | "delivered" | "cancelled" | "active" | "break" | "off" | "available" | "unavailable";
  size?: "sm" | "md";
}

const statusConfig: Record<string, { label: string; color: string; bg: string; dot: string }> = {
  new: { label: "New", color: "text-info", bg: "bg-info-muted", dot: "bg-info" },
  preparing: { label: "Preparing", color: "text-warning", bg: "bg-warning-muted", dot: "bg-warning" },
  ready: { label: "Ready", color: "text-success", bg: "bg-success-muted", dot: "bg-success" },
  delivered: { label: "Delivered", color: "text-muted-foreground", bg: "bg-white/5", dot: "bg-muted-foreground" },
  active: { label: "On Duty", color: "text-success", bg: "bg-success-muted", dot: "bg-success" },
  break: { label: "On Break", color: "text-warning", bg: "bg-warning-muted", dot: "bg-warning" },
  off: { label: "Off Duty", color: "text-muted-foreground", bg: "bg-white/5", dot: "bg-muted-foreground" },
  available: { label: "Available", color: "text-success", bg: "bg-success-muted", dot: "bg-success" },
  unavailable: { label: "Unavailable", color: "text-danger", bg: "bg-danger-muted", dot: "bg-danger" },
  accepted: { label: "Accepted", color: "text-info", bg: "bg-info-muted", dot: "bg-info" },
  out_for_delivery: { label: "On the Way", color: "text-accent", bg: "bg-accent-muted", dot: "bg-accent" },
  cancelled: { label: "Cancelled", color: "text-danger", bg: "bg-danger-muted", dot: "bg-danger" },
};

export function StatusBadge({ status, size = "sm" }: StatusBadgeProps) {
  const config = statusConfig[status] || statusConfig.active;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 font-medium rounded-full",
        config.color,
        config.bg,
        size === "sm" ? "px-2.5 py-0.5 text-xs" : "px-3 py-1 text-sm"
      )}
    >
      <span className={cn("w-1.5 h-1.5 rounded-full animate-pulse", config.dot)} />
      {config.label}
    </span>
  );
}
