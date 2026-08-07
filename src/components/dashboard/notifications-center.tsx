"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  AlertTriangle,
  CheckCircle,
  Info,
  XCircle,
  Bell,
  X,
  Clock,
  ChefHat,
  Package,
  Star,
  TrendingUp,
} from "lucide-react";
import toast from "react-hot-toast";

type NotificationType = "success" | "warning" | "error" | "info";

type Notification = {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  time: string;
  read: boolean;
};

const NOTIFICATION_CONFIG: Record<NotificationType, { icon: typeof Bell; color: string; bg: string }> = {
  success: { icon: CheckCircle, color: "text-success", bg: "bg-success-muted" },
  warning: { icon: AlertTriangle, color: "text-warning", bg: "bg-warning-muted" },
  error: { icon: XCircle, color: "text-danger", bg: "bg-danger-muted" },
  info: { icon: Info, color: "text-info", bg: "bg-info-muted" },
};

const SEED_NOTIFICATIONS: Notification[] = [
  { id: "n1", type: "success", title: "Order Delivered", message: "ORD-2847 delivered to T12", time: "2 min ago", read: false },
  { id: "n2", type: "warning", title: "High Wait Time", message: "ORD-2845 waiting 12+ min", time: "3 min ago", read: false },
  { id: "n3", type: "info", title: "Staff Update", message: "Emma Davis started shift", time: "5 min ago", read: true },
  { id: "n4", type: "error", title: "Low Stock", message: "Salmon running low (3 left)", time: "8 min ago", read: false },
  { id: "n5", type: "success", title: "Target Reached", message: "Lunch revenue target met", time: "15 min ago", read: true },
];

const LIVE_NOTIFICATIONS: Omit<Notification, "id" | "time">[] = [
  { type: "warning", title: "Kitchen Alert", message: "Grill station backed up", read: false },
  { type: "success", title: "Payment Received", message: "ORD-2850 paid $134", read: false },
  { type: "info", title: "Reservation", message: "Table T08 reserved for 8PM", read: false },
  { type: "warning", title: "Stock Alert", message: "Mojito mix getting low", read: false },
  { type: "success", title: "New Order", message: "ORD-2851 — 4 items, T15", read: false },
];

export function NotificationsCenter() {
  const [notifications, setNotifications] = useState<Notification[]>(SEED_NOTIFICATIONS);
  const [expanded, setExpanded] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Add new live notifications periodically
  useEffect(() => {
    if (!mounted) return;
    const iv = setInterval(() => {
      const template = LIVE_NOTIFICATIONS[Math.floor(Math.random() * LIVE_NOTIFICATIONS.length)];
      const newNotif: Notification = {
        ...template,
        id: `n${Date.now()}`,
        time: "Just now",
        read: false,
      };
      setNotifications((prev) => [newNotif, ...prev.slice(0, 9)]);
    }, 12000);
    return () => clearInterval(iv);
  }, [mounted]);

  const unread = notifications.filter((n) => !n.read).length;

  const markRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    toast.success("All notifications marked as read");
  };

  const displayed = expanded ? notifications : notifications.slice(0, 4);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.7 }}
      className="card-gradient rounded-2xl border border-border p-6"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-accent" />
          <h3 className="text-sm font-medium text-muted-foreground">Notifications</h3>
          {unread > 0 && (
            <span className="w-5 h-5 rounded-full bg-danger text-white text-[10px] font-bold flex items-center justify-center">
              {unread}
            </span>
          )}
        </div>
        <button
          onClick={markAllRead}
          className="text-xs text-accent hover:text-accent-hover transition-colors"
        >
          Mark all read
        </button>
      </div>

      <div className="space-y-2">
        <AnimatePresence>
          {displayed.map((notif) => {
            const cfg = NOTIFICATION_CONFIG[notif.type];
            const Icon = cfg.icon;
            return (
              <motion.div
                key={notif.id}
                layout
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                onClick={() => markRead(notif.id)}
                className={cn(
                  "flex items-start gap-3 p-3 rounded-xl border border-border transition-all duration-200 cursor-pointer",
                  notif.read ? "opacity-60" : "hover:bg-white/[0.02]"
                )}
              >
                <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0", cfg.bg)}>
                  <Icon className={cn("w-4 h-4", cfg.color)} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium truncate">{notif.title}</p>
                    {!notif.read && <span className="w-1.5 h-1.5 rounded-full bg-accent flex-shrink-0" />}
                  </div>
                  <p className="text-xs text-muted-foreground truncate mt-0.5">{notif.message}</p>
                </div>
                <div className="flex items-center gap-1 text-[10px] text-muted-foreground flex-shrink-0">
                  <Clock className="w-2.5 h-2.5" />
                  {notif.time}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {notifications.length > 4 && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full mt-3 py-2 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          {expanded ? "Show less" : `Show ${notifications.length - 4} more`}
        </button>
      )}
    </motion.div>
  );
}
