import { UsageGuard } from "@/lib/subscriptions/UsageGuard";
import { AlertTriangle, AlertCircle } from "lucide-react";

export async function LimitWarningBanner({ restaurantId, ownerId }: { restaurantId: string, ownerId: string }) {
  const limits = await UsageGuard.getLimits(restaurantId);
  const usage = await UsageGuard.getUsage(restaurantId, ownerId);

  const calculateUsage = (current: number, max: number) => (current / max) * 100;
  
  const usages = [
    { name: "Menus", current: usage.menus, max: limits.maxMenus, percent: calculateUsage(usage.menus, limits.maxMenus) },
    { name: "Staff", current: usage.staff, max: limits.maxStaff, percent: calculateUsage(usage.staff, limits.maxStaff) },
    { name: "Tables", current: usage.tables, max: limits.maxTables, percent: calculateUsage(usage.tables, limits.maxTables) },
    { name: "Locations", current: usage.locations, max: limits.maxLocations, percent: calculateUsage(usage.locations, limits.maxLocations) }
  ];

  // Find the most critical usage
  const sorted = usages.sort((a, b) => b.percent - a.percent);
  const highest = sorted[0];

  if (highest.percent >= 100) {
    return (
      <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-2xl flex items-start gap-3 mb-6">
        <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
        <div>
          <h4 className="font-semibold text-sm">Action Required: {highest.name} limit reached</h4>
          <p className="text-sm opacity-90">You have used all {highest.max} of your available {highest.name.toLowerCase()}. Upgrade your plan to continue adding more.</p>
          <a href="/dashboard/owner/billing" className="inline-block mt-2 text-xs font-bold uppercase tracking-wider bg-red-500 text-white px-3 py-1.5 rounded-lg hover:bg-red-600 transition-colors">
            Upgrade Plan
          </a>
        </div>
      </div>
    );
  }

  if (highest.percent >= 90) {
    return (
      <div className="bg-orange-500/10 border border-orange-500/20 text-orange-500 p-4 rounded-2xl flex items-start gap-3 mb-6">
        <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
        <div>
          <h4 className="font-semibold text-sm">Warning: {highest.name} limit almost reached</h4>
          <p className="text-sm opacity-90">You have {highest.max - highest.current} {highest.name.toLowerCase()} slots remaining. Upgrade your plan to avoid interruption.</p>
          <a href="/dashboard/owner/billing" className="inline-block mt-2 text-xs font-bold uppercase tracking-wider bg-orange-500 text-white px-3 py-1.5 rounded-lg hover:bg-orange-600 transition-colors">
            View Plans
          </a>
        </div>
      </div>
    );
  }

  if (highest.percent >= 70) {
    return (
      <div className="bg-blue-500/10 border border-blue-500/20 text-blue-500 p-3 rounded-2xl flex items-center gap-3 mb-6">
        <AlertCircle className="w-4 h-4 shrink-0" />
        <p className="text-sm">You are approaching your {highest.name.toLowerCase()} limit ({highest.current}/{highest.max}).</p>
      </div>
    );
  }

  return null;
}
