"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { Calendar, CheckCircle, Download, Search, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/utils";
import toast from "react-hot-toast";

type PastOrder = {
  id: string;
  items: string;
  date: string;
  total: number;
  rating: number | null;
};

const HISTORY: PastOrder[] = [
  { id: "ORD-2847", items: "Grilled Salmon, Caesar Salad, Mojito x2", date: "Today", total: 68, rating: 5 },
  { id: "ORD-2843", items: "Truffle Pasta, Tiramisu", date: "Yesterday", total: 40, rating: 5 },
  { id: "ORD-2839", items: "Wagyu Burger, Espresso", date: "Jul 25", total: 35, rating: 4 },
  { id: "ORD-2831", items: "Margherita Pizza, Garlic Bread, Fresh Lemonade", date: "Jul 23", total: 35, rating: 5 },
  { id: "ORD-2824", items: "Tom Yum Soup, Caesar Salad", date: "Jul 20", total: 28, rating: 4 },
  { id: "ORD-2818", items: "Grilled Salmon, Tiramisu, Mojito", date: "Jul 18", total: 55, rating: 5 },
  { id: "ORD-2810", items: "Wagyu Burger x2, Creme Brulee", date: "Jul 15", total: 72, rating: 4 },
  { id: "ORD-2802", items: "Truffle Pasta, Espresso", date: "Jul 12", total: 30, rating: 5 },
];

export default function CustomerHistoryPage() {
  const [search, setSearch] = useState("");
  const [orders] = useState<PastOrder[]>(HISTORY);

  const filtered = orders.filter(
    (o) =>
      o.id.toLowerCase().includes(search.toLowerCase()) ||
      o.items.toLowerCase().includes(search.toLowerCase())
  );

  const totalSpent = orders.reduce((a, b) => a + b.total, 0);
  const avgRating = (orders.filter((o) => o.rating !== null).reduce((a, b) => a + (b.rating || 0), 0) / orders.length).toFixed(1);

  const exportCSV = () => {
    const header = "Order ID,Items,Date,Total,Rating";
    const rows = filtered.map((o) => `${o.id},"${o.items}",${o.date},${o.total},${o.rating || "N/A"}`);
    const blob = new Blob([header + "\n" + rows.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "order-history.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("History exported");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Order History</h2>
          <p className="text-sm text-muted-foreground mt-1">{orders.length} past orders</p>
        </div>
        <button
          onClick={exportCSV}
          className="flex items-center gap-2 px-3 py-2 rounded-xl bg-card border border-border text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          <Download className="w-3.5 h-3.5" /> Export
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card-gradient rounded-2xl border border-border p-5 text-center">
          <p className="text-2xl font-bold">{orders.length}</p>
          <p className="text-xs text-muted-foreground mt-1">Total Orders</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card-gradient rounded-2xl border border-border p-5 text-center">
          <p className="text-2xl font-bold">{formatCurrency(totalSpent)}</p>
          <p className="text-xs text-muted-foreground mt-1">Total Spent</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card-gradient rounded-2xl border border-border p-5 text-center">
          <div className="flex items-center justify-center gap-1">
            <p className="text-2xl font-bold">{avgRating}</p>
            <Star className="w-5 h-5 text-warning fill-warning" />
          </div>
          <p className="text-xs text-muted-foreground mt-1">Avg. Rating</p>
        </motion.div>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search orders..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-card border border-border text-sm outline-none focus:border-accent transition-colors placeholder:text-muted-foreground"
        />
      </div>

      {/* History Table */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="card-gradient rounded-2xl border border-border overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left text-xs font-medium text-muted-foreground p-4">Order ID</th>
              <th className="text-left text-xs font-medium text-muted-foreground p-4">Items</th>
              <th className="text-left text-xs font-medium text-muted-foreground p-4">Date</th>
              <th className="text-left text-xs font-medium text-muted-foreground p-4">Total</th>
              <th className="text-left text-xs font-medium text-muted-foreground p-4">Rating</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((order, i) => (
              <motion.tr
                key={order.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.03 }}
                className="border-b border-border/50 hover:bg-white/[0.02] transition-colors"
              >
                <td className="p-4 text-sm font-mono font-medium">{order.id}</td>
                <td className="p-4 text-sm text-muted-foreground max-w-[300px] truncate">{order.items}</td>
                <td className="p-4 text-sm text-muted-foreground">{order.date}</td>
                <td className="p-4 text-sm font-semibold">{formatCurrency(order.total)}</td>
                <td className="p-4">
                  <div className="flex items-center gap-1">
                    {order.rating ? (
                      <>
                        {Array.from({ length: 5 }, (_, si) => (
                          <Star
                            key={si}
                            className={cn("w-3.5 h-3.5", si < order.rating! ? "text-warning fill-warning" : "text-muted-foreground/30")}
                          />
                        ))}
                      </>
                    ) : (
                      <span className="text-xs text-muted-foreground">Not rated</span>
                    )}
                  </div>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </motion.div>
    </div>
  );
}
