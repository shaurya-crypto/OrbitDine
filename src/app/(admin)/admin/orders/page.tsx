"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, RefreshCw, Store, ShoppingCart, X, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/utils";
import { adminApi } from "@/lib/admin-api";
import toast from "react-hot-toast";

interface OrderItem {
  id: string;
  name: string;
  qty: number;
  price: number;
}

interface AdminOrder {
  id: string;
  restaurant_id: string;
  restaurant_name: string;
  customer_name: string;
  customer_uid: string | null;
  table_number: string;
  total: number;
  status: string;
  payment_status: string;
  payment_method: string;
  created_at: string;
  items: OrderItem[];
}

const statuses = [
  "new",
  "accepted",
  "preparing",
  "ready",
  "out_for_delivery",
  "delivered",
  "cancelled",
];

const statusColors: Record<string, string> = {
  new: "bg-info-muted text-info",
  accepted: "bg-accent-muted text-accent",
  preparing: "bg-warning-muted text-warning",
  ready: "bg-success-muted text-success",
  out_for_delivery: "bg-accent-muted text-accent",
  delivered: "bg-success-muted text-success",
  cancelled: "bg-danger-muted text-danger",
};

const paymentColors: Record<string, string> = {
  pending: "bg-warning-muted text-warning",
  paid: "bg-success-muted text-success",
  failed: "bg-danger-muted text-danger",
  refunded: "bg-info-muted text-info",
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [restaurants, setRestaurants] = useState<{ id: string; name: string }[]>([]);
  const [restaurantFilter, setRestaurantFilter] = useState("");
  const [selected, setSelected] = useState<AdminOrder | null>(null);
  const [updating, setUpdating] = useState(false);

  const load = (status?: string, restaurantId?: string) => {
    setLoading(true);
    adminApi
      .getOrders(restaurantId || undefined, status || undefined)
      .then((d) => setOrders(d.orders))
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    adminApi
      .getRestaurants()
      .then((d) => setRestaurants(d.restaurants.map((r: any) => ({ id: r.id, name: r.name }))))
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const applyFilters = () => {
    load(statusFilter, restaurantFilter);
  };

  const updateStatus = async (status: string) => {
    if (!selected) return;
    setUpdating(true);
    try {
      await adminApi.updateOrder({ id: selected.id, status });
      toast.success("Order status updated");
      setSelected({ ...selected, status });
      load(statusFilter, restaurantFilter);
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setUpdating(false);
    }
  };

  const updatePayment = async (payment_status: string) => {
    if (!selected) return;
    setUpdating(true);
    try {
      await adminApi.updateOrder({ id: selected.id, payment_status });
      toast.success("Payment status updated");
      setSelected({ ...selected, payment_status });
      load(statusFilter, restaurantFilter);
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setUpdating(false);
    }
  };

  const summary = useMemo(() => {
    return {
      count: orders.length,
      revenue: orders.reduce((a, o) => a + (o.total || 0), 0),
      delivered: orders.filter((o) => o.status === "delivered").length,
      cancelled: orders.filter((o) => o.status === "cancelled").length,
    };
  }, [orders]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">All Orders</h2>
          <p className="text-sm text-muted-foreground mt-1">
            {orders.length} orders · {formatCurrency(summary.revenue)} total
          </p>
        </div>
        <button
          onClick={() => load(statusFilter, restaurantFilter)}
          className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-card border border-border text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          <RefreshCw className="w-4 h-4" /> Refresh
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex-1 min-w-[220px]">
          <div className="relative">
            <Store className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <select
              value={restaurantFilter}
              onChange={(e) => setRestaurantFilter(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-card border border-border text-sm outline-none focus:border-accent transition-colors appearance-none"
            >
              <option value="">All restaurants</option>
              {restaurants.map((r) => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {["", ...statuses].map((s) => (
            <button
              key={s || "all"}
              onClick={() => setStatusFilter(s)}
              className={cn(
                "px-3 py-2 rounded-xl text-xs font-medium capitalize transition-all",
                statusFilter === s
                  ? "bg-accent text-white"
                  : "bg-card border border-border text-muted-foreground hover:text-foreground"
              )}
            >
              {s || "All"}
            </button>
          ))}
          <button
            onClick={applyFilters}
            className="px-3 py-2 rounded-xl bg-accent/10 text-accent text-xs font-medium hover:bg-accent/20 transition-all"
          >
            Apply
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-32">
          <Loader2 className="w-6 h-6 animate-spin text-accent" />
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card-gradient rounded-2xl border border-border overflow-x-auto"
        >
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Order</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Restaurant</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Customer</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Total</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Status</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Payment</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Date</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o, i) => (
                <motion.tr
                  key={o.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.02 }}
                  onClick={() => setSelected(o)}
                  className="border-b border-border/50 hover:bg-white/[0.02] transition-colors cursor-pointer"
                >
                  <td className="p-4 text-sm font-mono text-muted-foreground">#{o.id.slice(0, 8)}</td>
                  <td className="p-4 text-sm font-medium">{o.restaurant_name}</td>
                  <td className="p-4 text-sm">{o.customer_name}</td>
                  <td className="p-4 text-sm font-semibold">{formatCurrency(o.total)}</td>
                  <td className="p-4">
                    <span className={cn("px-2.5 py-1 rounded-full text-[11px] font-semibold capitalize", statusColors[o.status])}>
                      {o.status.replace("_", " ")}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={cn("px-2.5 py-1 rounded-full text-[11px] font-semibold capitalize", paymentColors[o.payment_status])}>
                      {o.payment_status.replace("_", " ")}
                    </span>
                  </td>
                  <td className="p-4 text-sm text-muted-foreground">{new Date(o.created_at).toLocaleDateString()}</td>
                </motion.tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-12 text-center text-sm text-muted-foreground">
                    No orders found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </motion.div>
      )}

      <AnimatePresence>
        {selected && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-50"
              onClick={() => setSelected(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg z-50 max-h-[90vh] overflow-y-auto"
            >
              <div className="bg-card border border-border rounded-2xl shadow-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-bold">Order #{selected.id.slice(0, 8)}</h3>
                    <p className="text-xs text-muted-foreground">{selected.restaurant_name} · Table {selected.table_number || "—"}</p>
                  </div>
                  <button onClick={() => setSelected(null)} className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="rounded-xl bg-white/[0.03] border border-border/50 p-4 mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs text-muted-foreground">Customer</p>
                    <p className="text-sm font-medium">{selected.customer_name}</p>
                  </div>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs text-muted-foreground">Placed</p>
                    <p className="text-sm">{new Date(selected.created_at).toLocaleString()}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-muted-foreground">Payment method</p>
                    <p className="text-sm">{selected.payment_method || "—"}</p>
                  </div>
                </div>

                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1.5">
                  <ShoppingCart className="w-3.5 h-3.5" /> Items
                </p>
                <div className="rounded-xl bg-white/[0.03] border border-border/50 p-4 mb-4">
                  {(selected.items || []).map((it) => (
                    <div key={it.id} className="flex items-center justify-between py-1.5 text-sm">
                      <span className="flex items-center gap-2">
                        <span className="text-muted-foreground">{it.qty}×</span> {it.name}
                      </span>
                      <span className="font-medium">{formatCurrency(it.price * it.qty)}</span>
                    </div>
                  ))}
                  <div className="flex items-center justify-between pt-2 mt-2 border-t border-border">
                    <span className="text-sm font-semibold">Total</span>
                    <span className="text-lg font-bold">{formatCurrency(selected.total)}</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-medium text-muted-foreground/80 mb-2 block uppercase tracking-wider">
                      Order Status
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {statuses.map((s) => (
                        <button
                          key={s}
                          onClick={() => updateStatus(s)}
                          disabled={updating}
                          className={cn(
                            "px-3 py-2 rounded-xl text-xs font-medium capitalize border transition-all disabled:opacity-50",
                            selected.status === s
                              ? "border-accent/40 bg-accent/10 text-accent"
                              : "border-white/[0.06] bg-white/[0.02] text-muted-foreground hover:border-white/15"
                          )}
                        >
                          {s.replace("_", " ")}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-medium text-muted-foreground/80 mb-2 block uppercase tracking-wider">
                      Payment Status
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {["pending", "paid", "failed", "refunded"].map((s) => (
                        <button
                          key={s}
                          onClick={() => updatePayment(s)}
                          disabled={updating}
                          className={cn(
                            "px-3 py-2 rounded-xl text-xs font-medium capitalize border transition-all disabled:opacity-50",
                            selected.payment_status === s
                              ? "border-accent/40 bg-accent/10 text-accent"
                              : "border-white/[0.06] bg-white/[0.02] text-muted-foreground hover:border-white/15"
                          )}
                        >
                          {s.replace("_", " ")}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
