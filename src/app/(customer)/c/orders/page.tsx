"use client";

import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { Clock, CheckCircle, ChefHat, Package, Truck, XCircle, ShoppingBag } from "lucide-react";
import { cn, formatCurrency } from "@/lib/utils";
import { useAuth } from "@/lib/auth-context";
import { orderService, type OrderWithItems } from "@/services/order.service";

const STATUS_CONFIG: Record<string, { icon: typeof Clock; color: string; bg: string; label: string }> = {
  new: { icon: Clock, color: "text-info", bg: "bg-info-muted", label: "Order Placed" },
  accepted: { icon: CheckCircle, color: "text-info", bg: "bg-info-muted", label: "Accepted" },
  preparing: { icon: ChefHat, color: "text-warning", bg: "bg-warning-muted", label: "Preparing" },
  ready: { icon: Package, color: "text-success", bg: "bg-success-muted", label: "Ready" },
  out_for_delivery: { icon: Truck, color: "text-accent", bg: "bg-accent-muted", label: "On the Way" },
  delivered: { icon: CheckCircle, color: "text-success", bg: "bg-success-muted", label: "Delivered" },
  cancelled: { icon: XCircle, color: "text-danger", bg: "bg-danger-muted", label: "Cancelled" },
};

const PROGRESS_ORDER = ["new", "accepted", "preparing", "ready", "out_for_delivery", "delivered"];

function getTimeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export default function CustomerOrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<OrderWithItems[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (!user?.uid) return;
    orderService.getCustomerOrders(user.uid).then(setOrders);
  }, [user?.uid]);

  if (!mounted) return null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">My Orders</h2>
        <p className="text-sm text-muted-foreground mt-1">
          {orders.length} order{orders.length !== 1 ? "s" : ""} total
        </p>
      </div>

      {orders.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card-gradient rounded-2xl border border-border p-12 text-center"
        >
          <ShoppingBag className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Orders Yet</h3>
          <p className="text-sm text-muted-foreground">Browse restaurants and place your first order!</p>
        </motion.div>
      ) : (
        <div className="space-y-4">
          {orders.map((order, i) => {
            const cfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.new;
            const Icon = cfg.icon;
            const progressIdx = PROGRESS_ORDER.indexOf(order.status);

            return (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="card-gradient rounded-2xl border border-border p-6"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", cfg.bg)}>
                      <Icon className={cn("w-5 h-5", cfg.color)} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold">Order #{order.id.slice(0, 8)}</p>
                      <p className="text-xs text-muted-foreground">{getTimeAgo(order.created_at)}</p>
                    </div>
                  </div>
                  <span className={cn("px-3 py-1 rounded-full text-xs font-medium", cfg.bg, cfg.color)}>
                    {cfg.label}
                  </span>
                </div>

                {/* Status Progress */}
                {order.status !== "cancelled" && (
                  <div className="flex items-center gap-1 mb-4">
                    {PROGRESS_ORDER.map((s, si) => {
                      const sCfg = STATUS_CONFIG[s];
                      const SIcon = sCfg.icon;
                      const active = progressIdx >= si;
                      return (
                        <div key={s} className="flex-1 flex flex-col items-center gap-1">
                          <div className={cn("w-7 h-7 rounded-full flex items-center justify-center transition-all", active ? sCfg.bg : "bg-white/[0.03]")}>
                            <SIcon className={cn("w-3.5 h-3.5", active ? sCfg.color : "text-muted-foreground/40")} />
                          </div>
                          <span className={cn("text-[9px] hidden sm:block", active ? "text-foreground" : "text-muted-foreground/40")}>
                            {sCfg.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Items */}
                <div className="space-y-2 mb-4">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">
                        {item.qty}x {item.name}
                      </span>
                      <span>{formatCurrency(item.price * item.qty)}</span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-border">
                  {order.notes && (
                    <span className="text-xs text-muted-foreground truncate max-w-[200px]">Note: {order.notes}</span>
                  )}
                  <span className="text-lg font-bold">{formatCurrency(order.total)}</span>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
