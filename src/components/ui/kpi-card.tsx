import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { motion } from "framer-motion";

interface KPICardProps {
  title: string;
  value: string | number;
  change?: number;
  icon: React.ReactNode;
  suffix?: string;
  delay?: number;
}

export function KPICard({ title, value, change, icon, suffix, delay = 0 }: KPICardProps) {
  const trend = change !== undefined ? (change > 0 ? "up" : change < 0 ? "down" : "flat") : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="group relative card-gradient rounded-2xl border border-border p-6 hover:border-border-hover transition-all duration-300 overflow-hidden"
    >
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-br from-accent/5 to-transparent" />

      <div className="relative flex items-start justify-between">
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground font-medium">{title}</p>
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-bold tracking-tight">{value}</span>
            {suffix && <span className="text-sm text-muted-foreground">{suffix}</span>}
          </div>
          {trend && (
            <div className={cn(
              "flex items-center gap-1 text-xs font-medium",
              trend === "up" && "text-success",
              trend === "down" && "text-danger",
              trend === "flat" && "text-muted-foreground"
            )}>
              {trend === "up" && <TrendingUp className="w-3 h-3" />}
              {trend === "down" && <TrendingDown className="w-3 h-3" />}
              {trend === "flat" && <Minus className="w-3 h-3" />}
              <span>{Math.abs(change!)}% vs last week</span>
            </div>
          )}
        </div>
        <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-accent-muted flex items-center justify-center text-accent">
          {icon}
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-1">
        <div className={cn(
          "h-full transition-all duration-700",
          trend === "up" && "bg-success",
          trend === "down" && "bg-danger",
          trend === "flat" && "bg-muted"
        )} style={{ width: trend ? "60%" : "0%" }} />
      </div>
    </motion.div>
  );
}
