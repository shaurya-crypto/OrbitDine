"use client";

import { StatusBadge } from "@/components/ui/status-badge";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useRef, useCallback } from "react";
import { Clock, CheckCircle2, ChefHat, AlertTriangle, Volume2, VolumeX } from "lucide-react";
import { orderService, type OrderWithItems } from "@/services/order.service";
import { restaurantService } from "@/services/restaurant.service";
import { useAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";

const columns = [
  { key: "new" as const, label: "New Orders", icon: AlertTriangle, color: "text-info", bg: "bg-info-muted" },
  { key: "preparing" as const, label: "Preparing", icon: ChefHat, color: "text-warning", bg: "bg-warning-muted" },
  { key: "ready" as const, label: "Ready to Serve", icon: CheckCircle2, color: "text-success", bg: "bg-success-muted" },
];

function OrderCard({
  order,
  onStatusChange,
  soundEnabled,
}: {
  order: OrderWithItems;
  onStatusChange: (id: string, status: string) => void;
  soundEnabled: boolean;
}) {
  const createdAt = new Date(order.created_at).getTime();
  const [elapsed, setElapsed] = useState(Math.floor((Date.now() - createdAt) / 1000));
  const [isBumping, setIsBumping] = useState(false);

  useEffect(() => {
    if (order.status === "delivered" || order.status === "cancelled") return;
    const iv = setInterval(() => setElapsed(Math.floor((Date.now() - createdAt) / 1000)), 1000);
    return () => clearInterval(iv);
  }, [order.status, createdAt]);

  const elapsedMin = Math.floor(elapsed / 60);
  const elapsedSec = elapsed % 60;
  const isUrgent = elapsed > 600;

  const handleBump = (status: string) => {
    setIsBumping(true);
    setTimeout(() => {
      setIsBumping(false);
      onStatusChange(order.id, status);
    }, 200);
  };

  const nextStatus: Record<string, string> = {
    new: "preparing",
    preparing: "ready",
    ready: "delivered",
  };

  const nextLabel: Record<string, string> = {
    new: "Start Preparing",
    preparing: "Mark Ready",
    ready: "Mark Delivered",
  };

  const nextColor: Record<string, string> = {
    new: "bg-warning/10 text-warning hover:bg-warning/20",
    preparing: "bg-success/10 text-success hover:bg-success/20",
    ready: "bg-info/10 text-info hover:bg-info/20",
  };

  const next = nextStatus[order.status];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95, x: -20 }}
      transition={{ duration: 0.2 }}
      className={cn(
        "card-gradient rounded-2xl border p-4 space-y-3 transition-all duration-300",
        isBumping && "scale-95 opacity-80",
        isUrgent ? "border-danger/50 shadow-[0_0_20px_rgba(239,68,68,0.1)]" : "border-border"
      )}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm font-mono font-bold">{order.id.slice(0, 8)}</span>
          {order.table_number && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-accent-muted text-accent font-medium">{order.table_number}</span>
          )}
        </div>
        <div className={cn("flex items-center gap-1 text-xs font-mono font-medium", isUrgent ? "text-danger" : "text-muted-foreground")}>
          <Clock className="w-3 h-3" />
          {elapsedMin}:{elapsedSec.toString().padStart(2, "0")}
        </div>
      </div>

      <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
        <motion.div
          animate={{ width: `${Math.min((elapsed / 900) * 100, 100)}%` }}
          className={cn("h-full rounded-full transition-colors duration-1000", isUrgent ? "bg-danger" : elapsed > 300 ? "bg-warning" : "bg-success")}
        />
      </div>

      <div className="space-y-2">
        {(order.items || []).map((item, i) => (
          <div key={i} className="flex items-start gap-2 text-sm">
            <span className="text-muted-foreground font-medium">{item.qty}x</span>
            <div className="flex-1">
              <span className="font-medium">{item.name}</span>
              {item.notes && <p className="text-xs text-accent mt-0.5">{item.notes}</p>}
            </div>
          </div>
        ))}
      </div>

      {order.customer_name && order.customer_name !== "Guest" && (
        <p className="text-xs text-muted-foreground">{order.customer_name}</p>
      )}

      {next && (
        <div className="flex gap-2 pt-1">
          <button
            onClick={() => handleBump(next)}
            className={cn("flex-1 py-2.5 rounded-xl text-xs font-semibold active:scale-95 transition-all", nextColor[order.status])}
          >
            {nextLabel[order.status]}
          </button>
        </div>
      )}
    </motion.div>
  );
}

export default function KitchenPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<OrderWithItems[]>([]);
  const [restaurantId, setRestaurantId] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>("all");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const prevOrderCountRef = useRef(0);

  const playNotificationSound = useCallback(() => {
    if (!soundEnabled) return;
    try {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = 800;
      osc.type = "sine";
      gain.gain.value = 0.1;
      osc.start();
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
      osc.stop(ctx.currentTime + 0.3);
    } catch {}
  }, [soundEnabled]);

  useEffect(() => {
    if (!user?.uid) return;
    restaurantService.getByOwnerUid(user.uid).then((r) => {
      if (r) {
        setRestaurantId(r.id);
        orderService.getOrdersWithItems(r.id).then(setOrders);
      }
    });
  }, [user?.uid]);

  // Realtime subscription
  useEffect(() => {
    if (!restaurantId) return;

    const unsubscribe = orderService.subscribeToOrders(restaurantId, (updatedOrder) => {
      setOrders((prev) => {
        const exists = prev.find((o) => o.id === updatedOrder.id);
        if (exists) {
          return prev.map((o) => (o.id === updatedOrder.id ? { ...o, ...updatedOrder } : o));
        }
        // New order — fetch with items
        orderService.getOrdersWithItems(restaurantId).then(setOrders);
        return prev;
      });

      // Play sound for new orders
      if (updatedOrder.status === "new") {
        playNotificationSound();
        toast.success("New order received!");
      }
    });

    return unsubscribe;
  }, [restaurantId, playNotificationSound]);

  // Auto-refresh items for realtime orders
  useEffect(() => {
    if (!restaurantId || orders.length === 0) return;
    // Check if we need to fetch items for any order
    const needsItems = orders.some((o) => !o.items || o.items.length === 0);
    if (needsItems) {
      orderService.getOrdersWithItems(restaurantId).then(setOrders);
    }
  }, [orders, restaurantId]);

  const filteredOrders = filter === "all" ? orders : orders.filter((o) => o.status === filter);
  const grouped = {
    new: filteredOrders.filter((o) => o.status === "new"),
    preparing: filteredOrders.filter((o) => o.status === "preparing"),
    ready: filteredOrders.filter((o) => o.status === "ready"),
  };

  const totalActive = orders.filter((o) => o.status !== "delivered" && o.status !== "cancelled").length;

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    const updated = await orderService.updateOrderStatus(orderId, newStatus as OrderWithItems["status"]);
    if (updated) {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: updated.status } : o)));
      if (newStatus === "ready") playNotificationSound();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold">Kitchen Display</h2>
          <p className="text-sm text-muted-foreground mt-1">{totalActive} active orders</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={cn(
              "w-9 h-9 rounded-xl border flex items-center justify-center transition-colors",
              soundEnabled ? "bg-accent-muted border-accent/30 text-accent" : "bg-card border-border text-muted-foreground"
            )}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
          <div className="flex items-center gap-1 bg-card border border-border rounded-xl p-1">
            {["all", "new", "preparing", "ready"].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-xs font-medium transition-all capitalize",
                  filter === f ? "bg-accent text-white shadow-sm" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {columns.map((col) => (
          <motion.div key={col.key} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card-gradient rounded-xl border border-border p-4 flex items-center gap-3">
            <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", col.bg)}>
              <col.icon className={cn("w-5 h-5", col.color)} />
            </div>
            <div>
              <p className="text-2xl font-bold">{grouped[col.key].length}</p>
              <p className="text-xs text-muted-foreground">{col.label}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {columns.map((col) => (
          <div key={col.key} className="space-y-3">
            <div className="flex items-center gap-2 px-1 mb-2">
              <col.icon className={cn("w-4 h-4", col.color)} />
              <h3 className="text-sm font-semibold">{col.label}</h3>
              <span className="text-xs text-muted-foreground bg-white/5 px-2 py-0.5 rounded-full">{grouped[col.key].length}</span>
            </div>
            <div className="space-y-3 min-h-[200px]">
              <AnimatePresence mode="popLayout">
                {grouped[col.key].map((order) => (
                  <OrderCard key={order.id} order={order} onStatusChange={handleStatusChange} soundEnabled={soundEnabled} />
                ))}
              </AnimatePresence>
              {grouped[col.key].length === 0 && (
                <div className="text-center py-12 text-sm text-muted-foreground border border-dashed border-border rounded-2xl">No orders</div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
