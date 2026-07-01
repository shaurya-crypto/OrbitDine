import { redirect } from "next/navigation";
import connectToDatabase from "@/lib/mongodb/db";
import Subscription from "@/models/Subscription";
import Invoice from "@/models/Invoice";
import SubscriptionPayment from "@/models/SubscriptionPayment";
import { UsageGuard } from "@/lib/subscriptions/UsageGuard";
import { PLANS, PlanID } from "@/config/plans";
import { CreditCard, CheckCircle2, AlertTriangle, ShieldCheck, ArrowUpRight, Receipt, Crown } from "lucide-react";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

async function getOwnerData() {
  await connectToDatabase();
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;
  if (!token) return null;
  try {
    const decoded: { restaurantId: string; userId: string } = jwt.verify(token, process.env.JWT_SECRET || "default_secret") as any;
    if (!decoded.restaurantId) return null;
    
    const sub = await Subscription.findOne({ restaurantId: decoded.restaurantId }).lean();
    const usage = await UsageGuard.getUsage(decoded.restaurantId, decoded.userId);
    const limits = await UsageGuard.getLimits(decoded.restaurantId);
    
    // Fetch recent invoices
    let invoices: any[] = [];
    if (sub) {
       invoices = await Invoice.find({ restaurantId: decoded.restaurantId }).sort({ createdAt: -1 }).limit(5).lean();
    }

    return { restaurantId: decoded.restaurantId, userId: decoded.userId, sub, usage, limits, invoices };
  } catch (e) {
    return null;
  }
}

export default async function BillingCenterPage() {
  const data = await getOwnerData();
  if (!data) redirect("/login");

  const { sub, usage, limits, invoices } = data;
  const currentPlanId: PlanID = sub?.plan || "FREE_TRIAL";
  const planConfig = PLANS[currentPlanId];

  // Calculate Trial Remaining
  let trialDaysRemaining = 0;
  if (sub?.status === "TRIAL" && sub.trialEndsAt) {
    const now = new Date();
    const diffTime = Math.max(0, new Date(sub.trialEndsAt).getTime() - now.getTime());
    trialDaysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  const ProgressBar = ({ label, current, max }: { label: string, current: number, max: number }) => {
    const percentage = Math.min(100, Math.round((current / max) * 100));
    const isWarning = percentage >= 90;
    const isAlert = percentage >= 100;
    
    let color = "bg-green-500";
    if (isAlert) color = "bg-red-500";
    else if (isWarning) color = "bg-orange-500";

    return (
      <div className="mb-4">
        <div className="flex justify-between items-end mb-1">
          <span className="text-sm font-medium text-text-primary">{label}</span>
          <span className="text-sm text-text-secondary">{current} / {max > 1000 ? "Unlimited" : max}</span>
        </div>
        <div className="w-full h-2 bg-surface rounded-full overflow-hidden border border-border">
          <div className={`h-full ${color} transition-all duration-500`} style={{ width: `${percentage}%` }} />
        </div>
        {isWarning && !isAlert && <p className="text-xs text-orange-500 mt-1 flex items-center gap-1"><AlertTriangle size={12}/> Approaching limit</p>}
        {isAlert && <p className="text-xs text-red-500 mt-1 flex items-center gap-1"><AlertTriangle size={12}/> Upgrade required</p>}
      </div>
    );
  };

  return (
    <div className="max-w-[1200px] mx-auto space-y-8 p-4 md:p-8">
      <div className="flex flex-col md:flex-row justify-between md:items-end gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-text-primary mb-2">Billing & Subscriptions</h1>
          <p className="text-text-secondary">Manage your plan, limits, and payment methods.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Current Plan Overview */}
        <div className="lg:col-span-2 space-y-8">
          <div className="p-8 rounded-3xl border border-border bg-gradient-to-br from-zinc-50 to-zinc-100 dark:from-zinc-900 dark:to-zinc-950 relative overflow-hidden">
            {/* Background Accent */}
            {currentPlanId === "FOUNDING_PARTNER" && (
               <div className="absolute top-0 right-0 p-8 opacity-10">
                 <Crown className="w-48 h-48 text-orange-500" />
               </div>
            )}

            <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h2 className="text-2xl font-bold text-text-primary">{planConfig.name}</h2>
                  {sub?.status === "TRIAL" && (
                    <span className="px-3 py-1 bg-blue-500/10 text-blue-500 text-xs font-bold rounded-full uppercase tracking-wide">Trial Active</span>
                  )}
                  {sub?.status === "ACTIVE" && (
                    <span className="px-3 py-1 bg-green-500/10 text-green-500 text-xs font-bold rounded-full uppercase tracking-wide">Active</span>
                  )}
                  {(sub?.status === "EXPIRED" || sub?.status === "PAST_DUE") && (
                    <span className="px-3 py-1 bg-red-500/10 text-red-500 text-xs font-bold rounded-full uppercase tracking-wide">Expired</span>
                  )}
                </div>
                <p className="text-text-secondary mb-4">
                  {sub?.status === "TRIAL" 
                    ? `Your trial ends in ${trialDaysRemaining} days.`
                    : sub?.status === "ACTIVE"
                    ? `Your next billing date is ${new Date(sub.expiresAt).toLocaleDateString()}.`
                    : "Your subscription requires attention."}
                </p>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-bold text-text-primary">₹{planConfig.price.toLocaleString()}</span>
                  <span className="text-text-secondary">{planConfig.billingCycle === "one_time" ? "One-time" : `/${planConfig.billingCycle}`}</span>
                </div>
              </div>
              
              <div className="flex flex-col gap-3 w-full md:w-auto">
                <a href="/pricing" className="px-6 py-3 bg-accent hover:bg-accent/90 text-white font-semibold rounded-xl transition-all shadow-lg flex items-center justify-center gap-2">
                  Upgrade Plan <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>

          {/* Usage Statistics */}
          <div className="p-8 rounded-3xl border border-border bg-surface">
            <h3 className="text-xl font-semibold text-text-primary mb-6 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-accent" />
              Resource Usage
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-2">
              <ProgressBar label="Active Menus" current={usage.menus} max={limits.maxMenus} />
              <ProgressBar label="Staff Accounts" current={usage.staff} max={limits.maxStaff} />
              <ProgressBar label="Tables" current={usage.tables} max={limits.maxTables} />
              <ProgressBar label="Locations" current={usage.locations} max={limits.maxLocations} />
              <ProgressBar label="Managers" current={usage.managers} max={limits.maxManagers} />
            </div>
          </div>
        </div>

        {/* Sidebar: Invoices & Payment */}
        <div className="space-y-8">
          <div className="p-6 rounded-3xl border border-border bg-surface">
            <h3 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-text-secondary" />
              Payment Method
            </h3>
            <div className="p-4 rounded-xl border border-border bg-base flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-6 bg-zinc-200 dark:bg-zinc-800 rounded flex items-center justify-center text-xs font-bold text-zinc-500">CARD</div>
                <div>
                  <p className="text-sm font-medium text-text-primary">Razorpay Managed</p>
                  <p className="text-xs text-text-secondary">Updates via checkout</p>
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-3xl border border-border bg-surface">
            <h3 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
              <Receipt className="w-5 h-5 text-text-secondary" />
              Recent Invoices
            </h3>
            {invoices.length === 0 ? (
              <p className="text-sm text-text-secondary text-center py-4">No invoices found.</p>
            ) : (
              <div className="space-y-3">
                {invoices.map((inv: any) => (
                  <div key={inv._id} className="flex items-center justify-between p-3 rounded-xl hover:bg-base transition-colors border border-transparent hover:border-border cursor-pointer">
                    <div>
                      <p className="text-sm font-medium text-text-primary">{inv.invoiceNumber}</p>
                      <p className="text-xs text-text-secondary">{new Date(inv.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-text-primary">₹{inv.amount}</p>
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        inv.status === "paid" ? "bg-green-500/10 text-green-500" : "bg-orange-500/10 text-orange-500"
                      }`}>
                        {inv.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
