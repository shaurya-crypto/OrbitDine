"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import {
  Percent,
  Bell,
  Printer,
  RotateCcw,
  Ban,
  BadgeCheck,
  Plus,
  Zap,
} from "lucide-react";
import toast from "react-hot-toast";
import { cn } from "@/lib/utils";

const actions = [
  { label: "Apply Discount", icon: Percent, color: "text-accent", bg: "bg-accent-muted" },
  { label: "Fire Alert", icon: Bell, color: "text-danger", bg: "bg-danger-muted" },
  { label: "Print Bill", icon: Printer, color: "text-info", bg: "bg-info-muted" },
  { label: "Reset KDS", icon: RotateCcw, color: "text-warning", bg: "bg-warning-muted" },
  { label: "Void Order", icon: Ban, color: "text-danger", bg: "bg-danger-muted" },
  { label: "Mark Ready", icon: BadgeCheck, color: "text-success", bg: "bg-success-muted" },
];

export function QuickActions() {
  const [activeAction, setActiveAction] = useState<string | null>(null);

  const handleClick = (label: string) => {
    setActiveAction(label);
    toast.success(`${label} executed`, { icon: "⚡" });
    setTimeout(() => setActiveAction(null), 800);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.4 }}
      className="card-gradient rounded-2xl border border-border p-6"
    >
      <div className="flex items-center gap-2 mb-4">
        <Zap className="w-4 h-4 text-accent" />
        <h3 className="text-sm font-medium text-muted-foreground">Quick Actions</h3>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {actions.map((action) => (
          <motion.button
            key={action.label}
            onClick={() => handleClick(action.label)}
            whileTap={{ scale: 0.95 }}
            className={cn(
              "flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium border border-border transition-all duration-200",
              "hover:border-border-hover hover:bg-white/[0.02]",
              activeAction === action.label && "ring-2 ring-accent ring-offset-1 ring-offset-background"
            )}
          >
            <div className={cn("w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0", action.bg)}>
              <action.icon className={cn("w-3.5 h-3.5", action.color)} />
            </div>
            <span className="truncate">{action.label}</span>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}
