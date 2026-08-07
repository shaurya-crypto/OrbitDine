"use client";

import { HydrationSafe } from "@/components/ui/hydration-safe";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useMemo, useEffect } from "react";
import { Search, UserPlus, Star, TrendingUp, Users as UsersIcon, DollarSign, Repeat, X, Download, Mail, Phone, Heart } from "lucide-react";
import { formatCurrency, cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth-context";
import { restaurantService } from "@/services/restaurant.service";
import { orderService, type OrderWithItems } from "@/services/order.service";
import toast from "react-hot-toast";

interface CustomerRecord {
  firebase_uid: string;
  name: string;
  orders: number;
  totalSpent: number;
  lastOrderDate: string;
}

export default function CustomersPage() {
  const { user } = useAuth();
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"orders" | "spent">("orders");
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerRecord | null>(null);
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setMounted(true);
    if (!user?.uid) return;

    restaurantService.getByOwnerUid(user.uid).then(async (r) => {
      if (!r) return;
      const orders = await orderService.getOrdersWithItems(r.id);
      setLoading(false);

      // Aggregate orders by customer
      const map = new Map<string, CustomerRecord>();
      for (const order of orders) {
        const uid = order.customer_uid || "guest";
        const existing = map.get(uid);
        const date = new Date(order.created_at).toLocaleDateString();
        if (existing) {
          existing.orders += 1;
          existing.totalSpent += order.total;
          if (new Date(order.created_at) > new Date(existing.lastOrderDate)) {
            existing.lastOrderDate = date;
          }
        } else {
          map.set(uid, {
            firebase_uid: uid,
            name: order.customer_name || "Guest",
            orders: 1,
            totalSpent: order.total,
            lastOrderDate: date,
          });
        }
      }

      setCustomers([...map.values()].sort((a, b) => b.orders - a.orders));
    });
  }, [user?.uid]);

  const filtered = useMemo(() => {
    return customers
      .filter((c) => c.name.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => {
        if (sortBy === "orders") return b.orders - a.orders;
        return b.totalSpent - a.totalSpent;
      });
  }, [customers, search, sortBy]);

  const totalCustomers = customers.length;
  const totalRevenue = customers.reduce((a, b) => a + b.totalSpent, 0);
  const repeatRate = totalCustomers > 0 ? Math.round((customers.filter((c) => c.orders > 3).length / totalCustomers) * 100) : 0;

  const exportCSV = () => {
    const header = "Name,Orders,Total Spent,Last Order";
    const rows = filtered.map((c) => `${c.name},${c.orders},${c.totalSpent},${c.lastOrderDate}`);
    const blob = new Blob([header + "\n" + rows.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "customers-export.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Customers exported");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Customer Insights</h2>
          <p className="text-sm text-muted-foreground mt-1">{totalCustomers} customers tracked</p>
        </div>
        <HydrationSafe>
          <div className="flex items-center gap-2">
            <button onClick={exportCSV} className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-card border border-border text-sm font-medium text-muted-foreground hover:text-foreground hover:border-border-hover transition-colors">
              <Download className="w-4 h-4" /> Export CSV
            </button>
          </div>
        </HydrationSafe>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: "Total Customers", value: totalCustomers, icon: UsersIcon, color: "info" },
          { label: "Total Revenue", value: formatCurrency(totalRevenue), icon: DollarSign, color: "accent" },
          { label: "Repeat Rate", value: `${repeatRate}%`, icon: Repeat, color: "success" },
        ].map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="card-gradient rounded-2xl border border-border p-5 flex items-center gap-4">
            <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center", `bg-${stat.color}-muted`)}><stat.icon className={cn("w-6 h-6", `text-${stat.color}`)} /></div>
            <div><p className="text-2xl font-bold">{stat.value}</p><p className="text-xs text-muted-foreground">{stat.label}</p></div>
          </motion.div>
        ))}
      </div>

      <HydrationSafe>
        <div className="flex items-center gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search customers by name..." className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-card border border-border text-sm outline-none focus:border-accent transition-colors placeholder:text-muted-foreground" />
          </div>
          <div className="flex gap-2">
            {(["orders", "spent"] as const).map((s) => (
              <button key={s} onClick={() => setSortBy(s)} className={cn("px-3 py-2 rounded-xl text-xs font-medium transition-all capitalize", sortBy === s ? "bg-accent text-white" : "bg-card border border-border text-muted-foreground hover:text-foreground")}>
                Sort by {s}
              </button>
            ))}
          </div>
        </div>
      </HydrationSafe>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="card-gradient rounded-2xl border border-border overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left text-xs font-medium text-muted-foreground p-4">Customer</th>
              <th className="text-left text-xs font-medium text-muted-foreground p-4">Orders</th>
              <th className="text-left text-xs font-medium text-muted-foreground p-4">Total Spent</th>
              <th className="text-left text-xs font-medium text-muted-foreground p-4">Last Order</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((customer, i) => (
              <motion.tr key={customer.firebase_uid} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }} onClick={() => setSelectedCustomer(customer)} className="border-b border-border/50 hover:bg-white/[0.02] transition-colors cursor-pointer">
                <td className="p-4"><div className="flex items-center gap-3"><div className="w-9 h-9 rounded-full bg-accent-muted flex items-center justify-center text-accent text-xs font-bold">{customer.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}</div><div><p className="text-sm font-medium">{customer.name}</p><p className="text-xs text-muted-foreground">{customer.firebase_uid.slice(0, 12)}...</p></div></div></td>
                <td className="p-4 text-sm">{customer.orders}</td>
                <td className="p-4 text-sm font-semibold">{formatCurrency(customer.totalSpent)}</td>
                <td className="p-4 text-sm text-muted-foreground">{customer.lastOrderDate}</td>
              </motion.tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={4} className="p-8 text-center text-sm text-muted-foreground">{loading ? "Loading..." : "No customers yet"}</td></tr>
            )}
          </tbody>
        </table>
      </motion.div>

      <AnimatePresence>
        {selectedCustomer && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 z-50" onClick={() => setSelectedCustomer(null)} />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md max-h-[90vh] overflow-y-auto z-50">
              <div className="bg-card border border-border rounded-2xl shadow-2xl p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-bold">Customer Details</h3>
                  <button onClick={() => setSelectedCustomer(null)} className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors"><X className="w-4 h-4" /></button>
                </div>

                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 rounded-2xl gradient-accent flex items-center justify-center text-white text-xl font-bold">
                    {selectedCustomer.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                  </div>
                  <div>
                    <h4 className="text-xl font-bold">{selectedCustomer.name}</h4>
                    <p className="text-sm text-muted-foreground">Customer</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                  <div className="p-3 rounded-xl bg-white/[0.03] border border-border/50">
                    <div className="flex items-center gap-2 mb-1"><UsersIcon className="w-3.5 h-3.5 text-muted-foreground" /><p className="text-xs text-muted-foreground">Total Orders</p></div>
                    <p className="text-lg font-bold">{selectedCustomer.orders}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-white/[0.03] border border-border/50">
                    <div className="flex items-center gap-2 mb-1"><DollarSign className="w-3.5 h-3.5 text-muted-foreground" /><p className="text-xs text-muted-foreground">Total Spent</p></div>
                    <p className="text-lg font-bold">{formatCurrency(selectedCustomer.totalSpent)}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-white/[0.03] border border-border/50">
                    <div className="flex items-center gap-2 mb-1"><TrendingUp className="w-3.5 h-3.5 text-muted-foreground" /><p className="text-xs text-muted-foreground">Last Order</p></div>
                    <p className="text-lg font-bold">{selectedCustomer.lastOrderDate}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-white/[0.03] border border-border/50">
                    <div className="flex items-center gap-2 mb-1"><Star className="w-3.5 h-3.5 text-muted-foreground" /><p className="text-xs text-muted-foreground">Avg. Order</p></div>
                    <p className="text-lg font-bold">{formatCurrency(selectedCustomer.orders > 0 ? Math.round(selectedCustomer.totalSpent / selectedCustomer.orders) : 0)}</p>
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
