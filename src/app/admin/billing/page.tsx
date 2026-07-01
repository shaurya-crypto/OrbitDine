import connectToDatabase from "@/lib/mongodb/db";
import Subscription from "@/models/Subscription";
import Invoice from "@/models/Invoice";
import SubscriptionPayment from "@/models/SubscriptionPayment";
import { PLANS, PlanID } from "@/config/plans";
import { DollarSign, Users, Activity, Crown, AlertTriangle, TrendingUp } from "lucide-react";

async function getSaaSMetrics() {
  await connectToDatabase();

  const [
    subs,
    invoices,
    failedPayments,
    foundingPartners
  ] = await Promise.all([
    Subscription.find().lean(),
    Invoice.find({ status: "paid" }).lean(),
    SubscriptionPayment.countDocuments({ status: "failed" }),
    Subscription.countDocuments({ plan: "FOUNDING_PARTNER" })
  ]);

  let mrr = 0;
  let arr = 0;
  let activeSubs = 0;
  let trialUsers = 0;
  
  const planDistribution: Record<string, number> = {
    FREE_TRIAL: 0,
    MONTHLY: 0,
    QUARTERLY: 0,
    HALF_YEAR: 0,
    ANNUAL: 0,
    ENTERPRISE: 0,
    FOUNDING_PARTNER: 0
  };

  subs.forEach((sub: any) => {
    if (sub.status === "ACTIVE") activeSubs++;
    if (sub.status === "TRIAL") trialUsers++;

    const p = sub.plan as PlanID;
    if (planDistribution[p] !== undefined) {
      planDistribution[p]++;
    }

    if (sub.status === "ACTIVE" && PLANS[p]) {
       const planConfig = PLANS[p];
       if (planConfig.billingCycle === "monthly") mrr += planConfig.price;
       if (planConfig.billingCycle === "quarterly") mrr += planConfig.price / 3;
       if (planConfig.billingCycle === "half_year") mrr += planConfig.price / 6;
       if (planConfig.billingCycle === "annual") mrr += planConfig.price / 12;
    }
  });

  arr = mrr * 12;

  const totalRevenue = invoices.reduce((sum: number, inv: any) => sum + inv.amount, 0);

  return {
    mrr: Math.round(mrr),
    arr: Math.round(arr),
    activeSubs,
    trialUsers,
    failedPayments,
    totalRevenue,
    foundingPartnerRemaining: Math.max(0, 10 - foundingPartners),
    planDistribution
  };
}

export default async function AdminSaaSDashboard() {
  const metrics = await getSaaSMetrics();

  const MetricCard = ({ title, value, icon, subtitle }: { title: string, value: string | number, icon: React.ReactNode, subtitle?: string }) => (
    <div className="p-6 bg-surface border border-border rounded-3xl">
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-text-secondary font-medium">{title}</h3>
        <div className="text-accent">{icon}</div>
      </div>
      <div className="text-3xl font-bold text-text-primary">{value}</div>
      {subtitle && <p className="text-sm text-text-tertiary mt-2">{subtitle}</p>}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto space-y-8 p-4 md:p-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-text-primary mb-2">SaaS Overview</h1>
        <p className="text-text-secondary">Enterprise billing metrics and subscription health.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard 
          title="Monthly Recurring Rev" 
          value={`₹${metrics.mrr.toLocaleString()}`} 
          icon={<DollarSign size={24} />} 
          subtitle={`ARR: ₹${metrics.arr.toLocaleString()}`}
        />
        <MetricCard 
          title="Active Subscriptions" 
          value={metrics.activeSubs} 
          icon={<Activity size={24} />} 
        />
        <MetricCard 
          title="Trial Users" 
          value={metrics.trialUsers} 
          icon={<Users size={24} />} 
        />
        <MetricCard 
          title="Founding Partner Slots" 
          value={metrics.foundingPartnerRemaining} 
          icon={<Crown size={24} className={metrics.foundingPartnerRemaining === 0 ? "text-red-500" : "text-orange-500"} />} 
          subtitle="Out of 10 maximum"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="p-8 rounded-3xl border border-border bg-surface">
          <h3 className="text-xl font-semibold mb-6">Plan Distribution</h3>
          <div className="space-y-4">
            {Object.entries(metrics.planDistribution).map(([plan, count]) => (
              <div key={plan} className="flex items-center justify-between">
                <span className="text-text-secondary">{plan.replace("_", " ")}</span>
                <span className="font-semibold">{count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="p-8 rounded-3xl border border-border bg-surface space-y-6">
          <h3 className="text-xl font-semibold mb-2">Financial Health</h3>
          
          <div className="p-4 rounded-2xl bg-base border border-border flex items-center justify-between">
            <div className="flex items-center gap-3">
              <TrendingUp className="text-green-500" />
              <span className="font-medium">Total Lifetime Revenue</span>
            </div>
            <span className="text-xl font-bold">₹{metrics.totalRevenue.toLocaleString()}</span>
          </div>

          <div className="p-4 rounded-2xl bg-base border border-border flex items-center justify-between">
            <div className="flex items-center gap-3">
              <AlertTriangle className="text-red-500" />
              <span className="font-medium">Failed Payment Attempts</span>
            </div>
            <span className="text-xl font-bold text-red-500">{metrics.failedPayments}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
