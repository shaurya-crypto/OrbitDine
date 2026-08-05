"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { TrendingUp, Clock, Utensils, Users, UserCheck, LineChart, ArrowRight, Menu, X, DollarSign, ShoppingCart, Wallet, Activity } from "lucide-react";
import { useState } from "react";
import { AreaChart } from "@/components/charts/area-chart";
import { BarChart } from "@/components/charts/bar-chart";
import { DonutChart } from "@/components/charts/donut-chart";

const revenueData = [
  { month: "Jan", revenue: 28500 }, { month: "Feb", revenue: 31200 }, { month: "Mar", revenue: 29800 },
  { month: "Apr", revenue: 35600 }, { month: "May", revenue: 38900 }, { month: "Jun", revenue: 42300 },
  { month: "Jul", revenue: 45700 }, { month: "Aug", revenue: 44100 }, { month: "Sep", revenue: 47800 },
  { month: "Oct", revenue: 51200 }, { month: "Nov", revenue: 48900 }, { month: "Dec", revenue: 53400 },
];

const topDishes = [
  { name: "Butter Chicken", orders: 842 }, { name: "Biryani", orders: 723 },
  { name: "Dal Makhani", orders: 654 }, { name: "Naan Platter", orders: 587 },
  { name: "Gulab Jamun", orders: 491 }, { name: "Paneer Tikka", orders: 423 },
];

const categoryData = [
  { name: "Main Course", value: 42, color: "#f97316" },
  { name: "Starters", value: 24, color: "#22c55e" },
  { name: "Beverages", value: 18, color: "#3b82f6" },
  { name: "Desserts", value: 16, color: "#a855f7" },
];

const kpis = [
  { icon: DollarSign, label: "Total Revenue", value: "$492,500", change: "+18.2%" },
  { icon: ShoppingCart, label: "Total Orders", value: "12,847", change: "+12.5%" },
  { icon: Wallet, label: "Avg. Order Value", value: "$38.32", change: "+5.1%" },
  { icon: Activity, label: "Active Customers", value: "3,421", change: "+22.3%" },
];

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.5, ease: "easeOut" as const },
  }),
};

const features = [
  { icon: TrendingUp, title: "Revenue Tracking", desc: "Monitor daily, weekly, and monthly revenue with real-time dashboards and trend visualization." },
  { icon: Clock, title: "Peak Hour Analysis", desc: "Identify your busiest hours to optimize staffing, inventory, and table turnover strategies." },
  { icon: Utensils, title: "Menu Performance", desc: "See which dishes sell best, which underperform, and optimize your menu for maximum profit." },
  { icon: Users, title: "Customer Insights", desc: "Understand customer behavior, visit frequency, and spending patterns to personalize service." },
  { icon: UserCheck, title: "Staff Analytics", desc: "Track staff performance, sales contribution, and productivity across your team." },
  { icon: LineChart, title: "Predictive Forecasting", desc: "AI-powered forecasts predict demand, helping you prep smarter and waste less." },
];

const testimonials = [
  { name: "Elena Vasquez", role: "Owner, Casa Elena", text: "The analytics dashboard gave me insights I never had before. We identified our top 3 dishes and removed the bottom 10. Revenue is up 18%." },
  { name: "Tom Harrison", role: "GM, Harbor Grill", text: "Peak hour analysis helped us right-size our staffing. We saved $4,000 a month in labor costs without hurting service quality." },
  { name: "Priya Sharma", role: "CEO, Tandoori Nights", text: "The predictive forecasting is like having a crystal ball. We reduced food waste by 30% because we know exactly what to prep each day." },
];

export default function RestaurantAnalytics() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-[#fafafa]">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0a0a0a]/80 backdrop-blur-xl border-b border-[#262626]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2 text-xl font-bold">
              <img src="/logo.jpeg" alt="OrbitDine logo" className="w-6 h-6 rounded-md object-cover" />
              <span>OrbitDine</span>
            </Link>
            <div className="hidden md:flex items-center gap-8">
              <Link href="/" className="text-sm text-[#a1a1aa] hover:text-[#fafafa] transition-colors">Home</Link>
              <Link href="/#features" className="text-sm text-[#a1a1aa] hover:text-[#fafafa] transition-colors">Features</Link>
              <Link href="/#pricing" className="text-sm text-[#a1a1aa] hover:text-[#fafafa] transition-colors">Pricing</Link>
              <Link href="/login" className="text-sm text-[#a1a1aa] hover:text-[#fafafa] transition-colors">Login</Link>
              <Link href="/signup" className="text-sm bg-accent text-white px-4 py-2 rounded-lg hover:opacity-90 transition-opacity">Sign Up</Link>
            </div>
            <button className="md:hidden text-[#fafafa]" onClick={() => setMobileOpen(!mobileOpen)}>
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
        {mobileOpen && (
          <div className="md:hidden bg-[#0a0a0a] border-t border-[#262626] px-4 py-4 space-y-3">
            <Link href="/" className="block text-sm text-[#a1a1aa]">Home</Link>
            <Link href="/#features" className="block text-sm text-[#a1a1aa]">Features</Link>
            <Link href="/#pricing" className="block text-sm text-[#a1a1aa]">Pricing</Link>
            <Link href="/login" className="block text-sm text-[#a1a1aa]">Login</Link>
            <Link href="/signup" className="block text-sm bg-accent text-white px-4 py-2 rounded-lg text-center">Sign Up</Link>
          </div>
        )}
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center">
        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <div className="inline-block bg-[#f97316]/10 border border-[#f97316]/20 rounded-full px-4 py-1.5 text-sm text-accent mb-6">
            Restaurant Analytics
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6">
            Data-Driven Decisions <br className="hidden sm:block" />
            <span className="text-accent">for Your Restaurant</span>
          </h1>
          <p className="text-lg text-[#a1a1aa] max-w-2xl mx-auto mb-8">
            Unlock powerful insights from your restaurant data. Track performance, forecast demand, and make smarter business decisions.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/signup" className="bg-accent text-white px-6 py-3 rounded-lg font-medium hover:opacity-90 transition-opacity flex items-center gap-2">
              Explore Dashboard <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/contact" className="border border-[#262626] text-[#fafafa] px-6 py-3 rounded-lg font-medium hover:bg-[#262626] transition-colors">
              Book a Demo
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Dashboard Preview */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Live Dashboard <span className="text-accent">Preview</span></h2>
          <p className="text-[#a1a1aa] max-w-xl mx-auto">Real-time metrics and charts from a restaurant using OrbitDine Analytics.</p>
        </motion.div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {kpis.map((kpi, i) => (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.4 }}
              className="card-gradient rounded-2xl border border-[#262626] p-5 hover:border-[#f97316]/30 transition-all"
            >
              <div className="flex items-center justify-between mb-3">
                <kpi.icon className="w-5 h-5 text-accent" />
                <span className="text-xs font-medium text-green-400 bg-green-400/10 px-2 py-0.5 rounded-full">{kpi.change}</span>
              </div>
              <div className="text-2xl font-bold mb-1">{kpi.value}</div>
              <div className="text-xs text-[#a1a1aa]">{kpi.label}</div>
            </motion.div>
          ))}
        </div>

        {/* Chart Cards */}
        <div className="grid lg:grid-cols-2 gap-6 mb-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="card-gradient rounded-2xl border border-[#262626] p-6"
          >
            <h3 className="text-sm font-semibold mb-1">Revenue Trend</h3>
            <p className="text-xs text-[#a1a1aa] mb-6">Monthly revenue over the last 12 months</p>
            <AreaChart data={revenueData} xKey="month" yKey="revenue" height={260} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="card-gradient rounded-2xl border border-[#262626] p-6"
          >
            <h3 className="text-sm font-semibold mb-1">Top Dishes</h3>
            <p className="text-xs text-[#a1a1aa] mb-6">Best-selling menu items by order count</p>
            <BarChart data={topDishes} xKey="name" yKey="orders" height={260} color="#22c55e" />
          </motion.div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="lg:col-span-2 card-gradient rounded-2xl border border-[#262626] p-6"
          >
            <h3 className="text-sm font-semibold mb-1">Sales by Category</h3>
            <p className="text-xs text-[#a1a1aa] mb-2">Revenue distribution across menu categories</p>
            <DonutChart data={categoryData} height={260} innerRadius={65} outerRadius={100} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="card-gradient rounded-2xl border border-[#262626] p-6"
          >
            <h3 className="text-sm font-semibold mb-4">Quick Stats</h3>
            <div className="space-y-5">
              {[
                { label: "Peak Hour", value: "7:30 PM", sub: "Sat–Sun" },
                { label: "Avg. Table Time", value: "42 min", sub: "−3 min vs last month" },
                { label: "Top Category", value: "Main Course", sub: "42% of revenue" },
                { label: "Repeat Rate", value: "68%", sub: "+5.2% this quarter" },
              ].map((s, i) => (
                <motion.div
                  key={s.label}
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.5 + i * 0.08 }}
                >
                  <div className="text-xs text-[#a1a1aa] mb-0.5">{s.label}</div>
                  <div className="text-sm font-semibold">{s.value}</div>
                  <div className="text-[10px] text-[#737373]">{s.sub}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.6 }}
          className="mt-8 text-center"
        >
          <Link
            href="/signup"
            className="inline-flex items-center gap-2 bg-accent text-white px-6 py-3 rounded-lg font-medium hover:opacity-90 transition-opacity text-sm"
          >
            Explore Full Dashboard <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Insights That Drive <span className="text-accent">Profit</span></h2>
          <p className="text-[#a1a1aa] max-w-xl mx-auto">Every metric you need to run a smarter, more profitable restaurant.</p>
        </motion.div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <motion.div key={i} custom={i} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
              className="card-gradient rounded-2xl border border-[#262626] p-6 hover:border-[#f97316]/30 transition-colors">
              <f.icon className="w-10 h-10 text-accent mb-4" />
              <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
              <p className="text-[#a1a1aa] text-sm leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-[#262626]">
        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">How It <span className="text-accent">Works</span></h2>
          <p className="text-[#a1a1aa] max-w-xl mx-auto">Start getting insights in minutes.</p>
        </motion.div>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            { step: "01", title: "Connect Your Data", desc: "Link your POS, online ordering, and payment systems to OrbitDine." },
            { step: "02", title: "View Your Dashboard", desc: "Real-time metrics populate across revenue, customers, menu, and staff views." },
            { step: "03", title: "Act on Insights", desc: "Use AI-powered recommendations to optimize pricing, staffing, and inventory." },
          ].map((s, i) => (
            <motion.div key={i} custom={i} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="text-center">
              <div className="text-5xl font-bold text-accent/20 mb-4">{s.step}</div>
              <h3 className="text-xl font-semibold mb-2">{s.title}</h3>
              <p className="text-[#a1a1aa] text-sm">{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-[#262626]">
        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Results That <span className="text-accent">Speak</span></h2>
          <p className="text-[#a1a1aa] max-w-xl mx-auto">Restaurants using OrbitDine Analytics are seeing real results.</p>
        </motion.div>
        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <motion.div key={i} custom={i} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
              className="card-gradient rounded-2xl border border-[#262626] p-6">
              <p className="text-[#a1a1aa] text-sm leading-relaxed mb-6">&ldquo;{t.text}&rdquo;</p>
              <div>
                <div className="font-semibold text-sm">{t.name}</div>
                <div className="text-[#a1a1aa] text-xs">{t.role}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="card-gradient rounded-2xl border border-[#262626] p-12 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Start Making <span className="text-accent">Smarter Decisions</span></h2>
          <p className="text-[#a1a1aa] max-w-xl mx-auto mb-8">Get your restaurant analytics up and running in minutes. No complex setup required.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/signup" className="bg-accent text-white px-6 py-3 rounded-lg font-medium hover:opacity-90 transition-opacity flex items-center gap-2">
              Start Free Trial <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/contact" className="border border-[#262626] text-[#fafafa] px-6 py-3 rounded-lg font-medium hover:bg-[#262626] transition-colors">
              Talk to Sales
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#262626] py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-12">
          <div>
            <Link href="/" className="flex items-center gap-2 text-xl font-bold mb-4">
              <img src="/logo.jpeg" alt="OrbitDine logo" className="w-6 h-6 rounded-md object-cover" />
              <span>OrbitDine</span>
            </Link>
            <p className="text-[#a1a1aa] text-sm leading-relaxed">The modern restaurant management platform. From QR ordering to analytics, we have got it all.</p>
          </div>
          <div>
            <h4 className="font-semibold mb-4 text-sm">Product</h4>
            <div className="space-y-2">
              <Link href="/restaurant-qr-ordering-system" className="block text-[#a1a1aa] text-sm hover:text-[#fafafa]">QR Ordering</Link>
              <Link href="/digital-menu-software" className="block text-[#a1a1aa] text-sm hover:text-[#fafafa]">Digital Menu</Link>
              <Link href="/kitchen-display-system" className="block text-[#a1a1aa] text-sm hover:text-[#fafafa]">Kitchen Display</Link>
              <Link href="/restaurant-analytics" className="block text-[#a1a1aa] text-sm hover:text-[#fafafa]">Analytics</Link>
            </div>
          </div>
          <div>
            <h4 className="font-semibold mb-4 text-sm">Company</h4>
            <div className="space-y-2">
              <Link href="/about" className="block text-[#a1a1aa] text-sm hover:text-[#fafafa]">About</Link>
              <Link href="/pricing" className="block text-[#a1a1aa] text-sm hover:text-[#fafafa]">Pricing</Link>
              <Link href="/#features" className="block text-[#a1a1aa] text-sm hover:text-[#fafafa]">Features</Link>
              <Link href="/contact" className="block text-[#a1a1aa] text-sm hover:text-[#fafafa]">Contact</Link>
            </div>
          </div>
          <div>
            <h4 className="font-semibold mb-4 text-sm">Legal</h4>
            <div className="space-y-2">
              <Link href="/privacy" className="block text-[#a1a1aa] text-sm hover:text-[#fafafa]">Privacy Policy</Link>
              <Link href="/terms" className="block text-[#a1a1aa] text-sm hover:text-[#fafafa]">Terms of Service</Link>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-12 pt-8 border-t border-[#262626] text-center text-[#a1a1aa] text-sm">
          &copy; {new Date().getFullYear()} OrbitDine. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
