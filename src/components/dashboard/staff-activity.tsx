"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { staffService } from "@/services/staff.service";
import { restaurantService } from "@/services/restaurant.service";
import { useAuth } from "@/lib/auth-context";
import type { DbStaff } from "@/types/database";
import { User, Coffee, Moon, Star } from "lucide-react";

const STATUS_ICON: Record<string, typeof User> = {
  active: User,
  break: Coffee,
  off: Moon,
};

const STATUS_COLOR: Record<string, string> = {
  active: "text-success",
  break: "text-warning",
  off: "text-muted-foreground",
};

const STATUS_BG: Record<string, string> = {
  active: "bg-success/10",
  break: "bg-warning/10",
  off: "bg-muted/30",
};

export function StaffActivity() {
  const { user } = useAuth();
  const [staff, setStaff] = useState<DbStaff[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (!user?.uid) return;
    restaurantService.getByOwnerUid(user.uid).then((r) => {
      if (r) staffService.getStaff(r.id).then(setStaff);
    });
  }, [user?.uid]);

  const active = staff.filter((s) => s.status === "active").length;
  const onBreak = staff.filter((s) => s.status === "break").length;
  const off = staff.filter((s) => s.status === "off").length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.5 }}
      className="card-gradient rounded-2xl border border-border p-6"
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-medium text-muted-foreground">Staff Activity</h3>
          <p className="text-2xl font-bold mt-1">{staff.length} Members</p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="text-success">{active} active</span>
          <span className="text-muted-foreground">·</span>
          <span className="text-warning">{onBreak} break</span>
          <span className="text-muted-foreground">·</span>
          <span className="text-muted-foreground">{off} off</span>
        </div>
      </div>

      {staff.length > 0 && (
        <div className="flex h-2 rounded-full overflow-hidden mb-4 bg-muted/30">
          <div className="bg-success transition-all duration-500" style={{ width: `${(active / staff.length) * 100}%` }} />
          <div className="bg-warning transition-all duration-500" style={{ width: `${(onBreak / staff.length) * 100}%` }} />
          <div className="bg-muted-foreground/30 transition-all duration-500" style={{ width: `${(off / staff.length) * 100}%` }} />
        </div>
      )}

      <div className="space-y-2 max-h-[280px] overflow-y-auto pr-1 scrollbar-thin">
        <AnimatePresence>
          {staff.map((member) => {
            const Icon = STATUS_ICON[member.status] || User;
            const initials = member.name.split(" ").map((n) => n[0]).join("").slice(0, 2);
            return (
              <motion.div
                key={member.id}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/[0.02] transition-colors"
              >
                <div className="relative">
                  <div className="w-9 h-9 rounded-full bg-accent-muted flex items-center justify-center text-accent text-xs font-bold">
                    {initials}
                  </div>
                  <div className={cn("absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-background", STATUS_BG[member.status])}>
                    <Icon className={cn("w-2 h-2 m-auto mt-[1px]", STATUS_COLOR[member.status])} />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{member.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{member.role} · {member.shift}</p>
                </div>
                <div className="flex items-center gap-1 text-xs">
                  <Star className="w-3 h-3 text-warning fill-warning" />
                  <span className="font-medium">{member.rating}</span>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
        {staff.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-8">No staff members yet</p>
        )}
      </div>
    </motion.div>
  );
}
