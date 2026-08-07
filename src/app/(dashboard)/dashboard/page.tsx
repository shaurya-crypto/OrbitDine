"use client";

import { KPICard } from "@/components/ui/kpi-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { AreaChart } from "@/components/charts/area-chart";
import { BarChart } from "@/components/charts/bar-chart";
import { DonutChart } from "@/components/charts/donut-chart";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useCallback } from "react";
import {
  DollarSign,
  ShoppingBag,
  Clock,
  Users,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  RefreshCw,
  Download,
  BarChart3,
  LayoutGrid,
  Table as TableIcon,
} from "lucide-react";
import { formatCurrency, formatNumber, cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth-context";
import { restaurantService } from "@/services/restaurant.service";
import { orderService, type OrderWithItems } from "@/services/order.service";
import { menuService } from "@/services/menu.service";
import { staffService } from "@/services/staff.service";
import Link from "next/link";

const dateRangeDays: Record<string, number> = {
  Today: 1,
  "7 Days": 7,
  "30 Days": 30,
  "90 Days": 90,
};
const dateRanges = Object.keys(dateRangeDays);

type ViewMode = "charts" | "tables" | "split";

const CATEGORY_COLORS = ["#f97316", "#3b82f6", "#10b981", "#ef4444", "#8b5cf6", "#ec4899", "#06b6d4", "#f59e0b"];

export default function DashboardPage() {
  const { user } = useAuth();
  const [dateRange, setDateRange] = useState("7 Days");
  const [mounted, setMounted] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("split");
  const [showComparison, setShowComparison] = useState(false);

  // Real data
  const [restaurantId, setRestaurantId] = useState<string | null>(null);
  const [todayStats, setTodayStats] = useState({ totalRevenue: 0, totalOrders: 0, avgOrderValue: 0, pendingOrders: 0 });
  const [prevStats, setPrevStats] = useState({ totalRevenue: 0, totalOrders: 0 });
  const [revenueData, setRevenueData] = useState<{ name: string; revenue: number; orders: number }[]>([]);
  const [prevRevenueData, setPrevRevenueData] = useState<{ name: string; revenue: number; orders: number }[]>([]);
  const [recentOrders, setRecentOrders] = useState<OrderWithItems[]>([]);
  const [topItems, setTopItems] = useState<{ name: string; orders: number; price: number }[]>([]);
  const [categoryBreakdown, setCategoryBreakdown] = useState<{ name: string; value: number; color: string }[]>([]);
  const [activeStaffCount, setActiveStaffCount] = useState(0);
  const [loading, setLoading] = useState(true);

  // Load restaurant ID
  useEffect(() => {
    if (!user?.uid) return;
    restaurantService.getByOwnerUid(user.uid).then((r) => {
      if (r) setRestaurantId(r.id);
    });
  }, [user?.uid]);

  // Load all dashboard data
  const loadDashboard = useCallback(async () => {
    if (!restaurantId) return;
    setLoading(true);

    const days = dateRangeDays[dateRange] || 7;

    const [today, recent, top, categories, staff, prevRevenues] = await Promise.all([
      orderService.getTodayStats(restaurantId),
      orderService.getRecentOrders(restaurantId, 10),
      menuService.getTopSelling(restaurantId, 5),
      menuService.getCategoryBreakdown(restaurantId),
      staffService.getStaff(restaurantId),
      orderService.getRevenueByPeriod(restaurantId, days),
    ]);

    setTodayStats(today);
    setRecentOrders(recent);
    setTopItems(top.map((t) => ({ name: t.name, orders: t.orders, price: t.price })));
    setCategoryBreakdown(categories.map((c, i) => ({ ...c, value: Math.round((c.revenue / (categories.reduce((a, b) => a + b.revenue, 0) || 1)) * 100), color: CATEGORY_COLORS[i % CATEGORY_COLORS.length] })));
    setActiveStaffCount(staff.filter((s) => s.status === "active").length);
    setRevenueData(prevRevenues);

    // Previous period stats
    if (days > 1) {
      const prevStart = new Date();
      prevStart.setDate(prevStart.getDate() - days * 2);
      const prevEnd = new Date();
      prevEnd.setDate(prevEnd.getDate() - days);
      // Approximate previous period total from revenue data
      const prevRevenue = prevRevenues.reduce((a, b) => a + b.revenue, 0);
      setPrevStats({ totalRevenue: prevRevenue, totalOrders: prevRevenues.reduce((a, b) => a + b.orders, 0) });
    }

    setLoading(false);
  }, [restaurantId, dateRange]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  // Realtime subscription for live order updates
  useEffect(() => {
    if (!restaurantId) return;

    const unsubscribe = orderService.subscribeToOrders(restaurantId, () => {
      // Refresh dashboard data on any order change
      loadDashboard();
    });

    return unsubscribe;
  }, [restaurantId, loadDashboard]);

  useEffect(() => { setMounted(true); }, []);

  const weeklyTotal = revenueData.reduce((a, b) => a + b.revenue, 0);
  const revenueChange = prevStats.totalRevenue > 0
    ? ((weeklyTotal - prevStats.totalRevenue) / prevStats.totalRevenue) * 100
    : 0;

  const exportCSV = () => {
    const header = "Order ID,Customer,Items,Total,Status,Time";
    const rows = recentOrders.map(
      (o) => `${o.id.slice(0, 8)},${o.customer_name},${o.items?.length || 0},${o.total},${o.status},${o.created_at}`
    );
    const blob = new Blob([header + "\n" + rows.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "orders-export.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1 bg-card border border-border rounded-xl p-1">
            {dateRanges.map((r) => (
              <button
                key={r}
                onClick={() => setDateRange(r)}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
                  dateRange === r ? "bg-accent text-white shadow-sm" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {r}
              </button>
            ))}
          </div>
          <button
            onClick={loadDashboard}
            className="w-9 h-9 rounded-xl bg-card border border-border flex items-center justify-center hover:border-border-hover transition-colors"
            title="Refresh data"
          >
            <RefreshCw className={cn("w-4 h-4 text-muted-foreground", loading && "animate-spin")} />
          </button>
          <button
            onClick={() => setShowComparison(!showComparison)}
            className={cn(
              "flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium border transition-all",
              showComparison ? "bg-accent-muted border-accent/30 text-accent" : "bg-card border-border text-muted-foreground"
            )}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            Compare
          </button>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-card border border-border rounded-xl p-1">
            <button onClick={() => setViewMode("charts")} className={cn("px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all", viewMode === "charts" ? "bg-accent text-white" : "text-muted-foreground hover:text-foreground")} title="Charts view">
              <BarChart3 className="w-3.5 h-3.5" />
            </button>
            <button onClick={() => setViewMode("split")} className={cn("px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all", viewMode === "split" ? "bg-accent text-white" : "text-muted-foreground hover:text-foreground")} title="Split view">
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button onClick={() => setViewMode("tables")} className={cn("px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all", viewMode === "tables" ? "bg-accent text-white" : "text-muted-foreground hover:text-foreground")} title="Tables view">
              <TableIcon className="w-3.5 h-3.5" />
            </button>
          </div>
          <button
            onClick={exportCSV}
            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-card border border-border text-xs font-medium text-muted-foreground hover:text-foreground hover:border-border-hover transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Export
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Today's Revenue"
          value={formatCurrency(todayStats.totalRevenue)}
          change={Number(revenueChange.toFixed(1))}
          icon={<DollarSign className="w-5 h-5" />}
          delay={0}
        />
        <KPICard
          title="Orders Today"
          value={formatNumber(todayStats.totalOrders)}
          change={todayStats.totalOrders > 0 ? 5.0 : 0}
          icon={<ShoppingBag className="w-5 h-5" />}
          delay={0.1}
        />
        <KPICard
          title="Avg. Order Value"
          value={formatCurrency(todayStats.avgOrderValue)}
          change={0}
          icon={<Clock className="w-5 h-5" />}
          delay={0.2}
        />
        <KPICard
          title="Active Staff"
          value={formatNumber(activeStaffCount)}
          change={0}
          icon={<Users className="w-5 h-5" />}
          delay={0.3}
        />
      </div>

      {/* View Mode: Charts */}
      {(viewMode === "charts" || viewMode === "split") && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="lg:col-span-2 card-gradient rounded-2xl border border-border p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground">Revenue ({dateRange})</h3>
                  <p className="text-2xl font-bold mt-1">{formatCurrency(weeklyTotal)}</p>
                </div>
                <div className={cn("flex items-center gap-1 text-xs font-medium", revenueChange >= 0 ? "text-success" : "text-danger")}>
                  {revenueChange >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                  {formatCurrency(Math.abs(revenueChange))} vs last period
                </div>
              </div>
              <AreaChart data={revenueData} xKey="name" yKey="revenue" />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="card-gradient rounded-2xl border border-border p-6"
            >
              <h3 className="text-sm font-medium text-muted-foreground mb-1">Category Split</h3>
              <p className="text-2xl font-bold mt-1">{categoryBreakdown.length} Categories</p>
              {categoryBreakdown.length > 0 ? (
                <>
                  <DonutChart data={categoryBreakdown} height={180} />
                  <div className="space-y-2 mt-4">
                    {categoryBreakdown.map((cat) => (
                      <div key={cat.name} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color }} />
                          <span className="text-muted-foreground">{cat.name}</span>
                        </div>
                        <span className="font-medium">{cat.value}%</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="flex items-center justify-center h-[180px] text-sm text-muted-foreground">No data yet</div>
              )}
            </motion.div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.6 }}
              className="card-gradient rounded-2xl border border-border p-6"
            >
              <h3 className="text-sm font-medium text-muted-foreground mb-1">Revenue Over Time</h3>
              <p className="text-2xl font-bold mt-1">
                {revenueData.length > 0 ? `${revenueData.length} data points` : "No data"}
              </p>
              {revenueData.length > 0 ? (
                <BarChart data={revenueData} xKey="name" yKey="revenue" height={220} />
              ) : (
                <div className="flex items-center justify-center h-[220px] text-sm text-muted-foreground">Place orders to see data</div>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.7 }}
              className="card-gradient rounded-2xl border border-border p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground">Top Items</h3>
                  <p className="text-2xl font-bold mt-1">Best Sellers</p>
                </div>
              </div>
              {topItems.length > 0 ? (
                <div className="space-y-3">
                  {topItems.map((item, i) => (
                    <div key={item.name} className="flex items-center gap-4 p-3 rounded-xl hover:bg-white/[0.02] transition-colors">
                      <span className="w-6 h-6 rounded-lg bg-accent-muted flex items-center justify-center text-accent text-xs font-bold">{i + 1}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{item.name}</p>
                        <p className="text-xs text-muted-foreground">{item.orders} orders</p>
                      </div>
                      <span className="text-sm font-semibold">{formatCurrency(item.price * item.orders)}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex items-center justify-center h-[200px] text-sm text-muted-foreground">No items sold yet</div>
              )}
            </motion.div>
          </div>
        </>
      )}

      {/* View Mode: Tables */}
      {(viewMode === "tables" || viewMode === "split") && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.8 }}
          className="card-gradient rounded-2xl border border-border p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-sm font-medium text-muted-foreground">Recent Orders</h3>
              <p className="text-2xl font-bold mt-1">Live Feed</p>
            </div>
            <Link href="/kitchen" className="text-sm text-accent hover:text-accent-hover transition-colors flex items-center gap-1">
              View Kitchen <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left text-xs font-medium text-muted-foreground pb-3 pr-4">Order ID</th>
                  <th className="text-left text-xs font-medium text-muted-foreground pb-3 pr-4">Customer</th>
                  <th className="text-left text-xs font-medium text-muted-foreground pb-3 pr-4">Items</th>
                  <th className="text-left text-xs font-medium text-muted-foreground pb-3 pr-4">Total</th>
                  <th className="text-left text-xs font-medium text-muted-foreground pb-3 pr-4">Status</th>
                  <th className="text-left text-xs font-medium text-muted-foreground pb-3">Time</th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence>
                  {recentOrders.length > 0 ? (
                    recentOrders.map((order) => (
                      <motion.tr
                        key={order.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 10 }}
                        transition={{ duration: 0.3 }}
                        className="border-b border-border/50 hover:bg-white/[0.02] transition-colors cursor-pointer"
                        onClick={() => {
                          const nextStatus = orderService.updateOrderStatus;
                          const statusOrder: string[] = ["new", "accepted", "preparing", "ready", "delivered"];
                          const currentIdx = statusOrder.indexOf(order.status);
                          if (currentIdx >= 0 && currentIdx < statusOrder.length - 1) {
                            const next = statusOrder[currentIdx + 1] as "accepted" | "preparing" | "ready" | "delivered";
                            nextStatus(order.id, next).then(() => loadDashboard());
                          }
                        }}
                      >
                        <td className="py-3.5 pr-4 text-sm font-mono font-medium">{order.id.slice(0, 8)}</td>
                        <td className="py-3.5 pr-4 text-sm">{order.customer_name}</td>
                        <td className="py-3.5 pr-4 text-sm text-muted-foreground">{order.items?.length || 0} items</td>
                        <td className="py-3.5 pr-4 text-sm font-semibold">{formatCurrency(order.total)}</td>
                        <td className="py-3.5 pr-4"><StatusBadge status={order.status} /></td>
                        <td className="py-3.5 text-sm text-muted-foreground">{new Date(order.created_at).toLocaleTimeString()}</td>
                      </motion.tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-sm text-muted-foreground">
                        No orders yet. They will appear here in real-time.
                      </td>
                    </tr>
                  )}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {/* Pending Orders Alert */}
      {todayStats.pendingOrders > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-xl border border-warning/30 bg-warning-muted flex items-center gap-3"
        >
          <div className="w-8 h-8 rounded-lg bg-warning/20 flex items-center justify-center">
            <ShoppingBag className="w-4 h-4 text-warning" />
          </div>
          <div>
            <p className="text-sm font-medium">{todayStats.pendingOrders} pending order{todayStats.pendingOrders !== 1 ? "s" : ""}</p>
            <p className="text-xs text-muted-foreground">New orders waiting to be accepted</p>
          </div>
        </motion.div>
      )}
    </div>
  );
}
