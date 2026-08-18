import connectToDatabase from "@/lib/mongodb/db";
import AdminPlatformCache from "@/models/AdminPlatformCache";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { Users, Store, IndianRupee, ShoppingBag, ShieldAlert, AlertTriangle } from "lucide-react";
import { FeedClient } from "./FeedClient";
import { DashboardCharts } from "./DashboardCharts";

export const dynamic = "force-dynamic";

export default async function SuperAdminDashboard() {
  await connectToDatabase();

  const cache = await AdminPlatformCache.findOne({ cacheKey: "platform_kpis" }).lean();
  
  const planData = cache?.planDistribution || [
    { name: 'Free', count: 0, mrr: 0 },
    { name: 'Pro', count: 0, mrr: 0 },
    { name: 'Enterprise', count: 0, mrr: 0 },
  ];

  const growthData = cache?.growthData || [];

  return (
    <div className="p-6 pb-20 space-y-6">
      <div>
        <h1 className="text-page-title text-text-primary">Platform Overview</h1>
        <p className="text-caption text-text-secondary mt-0.5">Real-time metrics and global activity.</p>
      </div>

      {/* Server Component wrapped KPI fetching for speed */}
      <KPICards cache={cache} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="col-span-1 lg:col-span-2">
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-section-title text-text-primary">Platform Growth</h2>
              <div className="flex items-center gap-4 text-[11px] font-medium">
                <div className="flex items-center gap-1.5 text-text-tertiary"><div className="w-2 h-2 rounded-full bg-purple-500"></div> Users</div>
                <div className="flex items-center gap-1.5 text-text-tertiary"><div className="w-2 h-2 rounded-full bg-blue-500"></div> Restaurants</div>
              </div>
            </div>
            <DashboardCharts planData={planData} growthData={growthData} />
          </div>
        </div>
        
        <div className="col-span-1">
          <div className="card p-5 h-full">
            <h2 className="text-section-title text-text-primary mb-4">Live Activity</h2>
            <FeedClient />
          </div>
        </div>

        {/* Global Risk Detection Widget (Phase 4 BI) */}
        <div className="col-span-1 lg:col-span-3">
          <div className="card p-5">
            <div className="flex items-center gap-3 mb-4">
              <ShieldAlert className="text-red-500 w-5 h-5" />
              <h2 className="text-section-title text-text-primary">Global Risk Detection (AI)</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="w-4 h-4 text-red-500" />
                  <span className="text-sm font-bold text-red-500">Fraud Alert</span>
                </div>
                <p className="text-xs text-text-secondary leading-relaxed">
                  Detected unusual order volume from 3 IP addresses on Restaurant ID: <span className="font-mono text-text-primary">64a7...c3d4</span>. Orders flagged for manual review.
                </p>
                <div className="mt-3 text-right">
                  <span className="text-[10px] uppercase tracking-wider text-red-400 font-bold cursor-pointer hover:underline">Review Now ➔</span>
                </div>
              </div>

              <div className="bg-orange-500/10 border border-orange-500/20 p-4 rounded-xl">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="w-4 h-4 text-orange-500" />
                  <span className="text-sm font-bold text-orange-500">Churn Warning</span>
                </div>
                <p className="text-xs text-text-secondary leading-relaxed">
                  12 Pro-tier restaurants show &gt;30% drop in active sessions this week. Revenue at risk: <span className="font-mono text-text-primary">₹35,988/mo</span>.
                </p>
                <div className="mt-3 text-right">
                  <span className="text-[10px] uppercase tracking-wider text-orange-400 font-bold cursor-pointer hover:underline">View Cohort ➔</span>
                </div>
              </div>

              <div className="bg-blue-500/10 border border-blue-500/20 p-4 rounded-xl">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="w-4 h-4 text-blue-500" />
                  <span className="text-sm font-bold text-blue-500">System Load Forecast</span>
                </div>
                <p className="text-xs text-text-secondary leading-relaxed">
                  Predicting peak load at 8:00 PM today (+45% traffic). Recommend preemptive WebSocket scaling on Cluster A.
                </p>
                <div className="mt-3 text-right">
                  <span className="text-[10px] uppercase tracking-wider text-blue-400 font-bold cursor-pointer hover:underline">Scale Infra ➔</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function KPICards({ cache }: { cache: any }) {
  const kpis = [
    { label: "Total Revenue", value: `₹${(cache?.totalRevenue || 0).toLocaleString()}`, icon: IndianRupee, color: "text-emerald-500", bg: "bg-emerald-500/10" },
    { label: "Restaurants", value: (cache?.totalRestaurants || 0).toLocaleString(), icon: Store, color: "text-blue-500", bg: "bg-blue-500/10" },
    { label: "Total Users", value: (cache?.totalUsers || 0).toLocaleString(), icon: Users, color: "text-purple-500", bg: "bg-purple-500/10" },
    { label: "Total Orders", value: (cache?.totalOrders || 0).toLocaleString(), icon: ShoppingBag, color: "text-orange-500", bg: "bg-orange-500/10" },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {kpis.map((kpi, idx) => {
        const Icon = kpi.icon;
        return (
          <div key={idx} className="card p-4 flex items-center gap-3">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${kpi.bg}`}>
              <Icon className={`w-5 h-5 ${kpi.color}`} />
            </div>
            <div>
              <p className="text-caption text-text-secondary">{kpi.label}</p>
              <h3 className="text-metric-value text-text-primary">{kpi.value}</h3>
            </div>
          </div>
        );
      })}
    </div>
  );
}
