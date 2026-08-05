import { cn } from "@/lib/utils";
import { AlertTriangle, Inbox, Search } from "lucide-react";

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: "search" | "inbox" | "alert";
  action?: React.ReactNode;
}

const icons = {
  search: Search,
  inbox: Inbox,
  alert: AlertTriangle,
};

export function EmptyState({ title, description, icon = "inbox", action }: EmptyStateProps) {
  const Icon = icons[icon];

  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 rounded-2xl bg-accent-muted flex items-center justify-center mb-4">
        <Icon className="w-8 h-8 text-accent" />
      </div>
      <h3 className="text-lg font-semibold mb-1">{title}</h3>
      <p className="text-sm text-muted-foreground max-w-sm mb-6">{description}</p>
      {action}
    </div>
  );
}
