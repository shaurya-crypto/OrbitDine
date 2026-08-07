"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ListOrdered, Filter, Timer, Bell, Activity, LayoutDashboard, ArrowRight, Menu, X } from "lucide-react";
import { useState } from "react";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.5, ease: "easeOut" as const },
  }),
};

const features = [
  { icon: ListOrdered, title: "Order Queue Management", desc: "See all incoming orders in a clean, organized queue. Never miss an order again." },
  { icon: Filter, title: "Priority Filtering", desc: "Filter orders by priority level, table, or order type to keep your kitchen focused." },
  { icon: Timer, title: "Timer Tracking", desc: "Every order is timed so you can track prep time and optimize your kitchen workflow." },
  { icon: Bell, title: "Sound Alerts", desc: "Audio notifications for new orders and time-sensitive items keep the team on their toes." },
  { icon: Activity, title: "Status Tracking", desc: "Mark orders as in-progress, ready, or complete with a single tap on any device." },
  { icon: LayoutDashboard, title: "Multi-Station View", desc: "Dedicated views for grill, prep, desserts, and more — each station sees only what matters." },
];

const testimonials = [
  { name: "Tony Romano", role: "Head Chef, Romano's Trattoria", text: "Our ticket times dropped by 35%. The KDS is incredibly intuitive — even our newest line cook picked it up instantly." },
  { name: "Lisa Yamamoto", role: "Owner, Sakura Sushi", text: "Before KDS, our kitchen was chaos during rush hours. Now everything is calm, organized, and on time." },
  { name: "Raj Patel", role: "Ops Director, Spice Coast", text: "The multi-station view is a game-changer. Each section of our kitchen knows exactly what to do and when." },
];

export default function KitchenDisplaySystem() {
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
            Kitchen Display System
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6">
            From Screen to Plate — <br className="hidden sm:block" />
            <span className="text-accent">Zero Delay</span>
          </h1>
          <p className="text-lg text-[#a1a1aa] max-w-2xl mx-auto mb-8">
            Replace paper tickets with a modern kitchen display system that keeps your team organized, fast, and in sync.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/signup" className="bg-accent text-white px-6 py-3 rounded-lg font-medium hover:opacity-90 transition-opacity flex items-center gap-2">
              Get Started <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/contact" className="border border-[#262626] text-[#fafafa] px-6 py-3 rounded-lg font-medium hover:bg-[#262626] transition-colors">
              Watch Demo
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Built for <span className="text-accent">Kitchen Speed</span></h2>
          <p className="text-[#a1a1aa] max-w-xl mx-auto">A kitchen display system designed by people who actually understand restaurant kitchens.</p>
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
          <p className="text-[#a1a1aa] max-w-xl mx-auto">Up and running in three easy steps.</p>
        </motion.div>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            { step: "01", title: "Connect Your Devices", desc: "Set up tablets, TVs, or any screen in your kitchen with our KDS app." },
            { step: "02", title: "Orders Flow In", desc: "Orders from the POS or QR system appear instantly on your kitchen displays." },
            { step: "03", title: "Track & Complete", desc: "Staff update order status in real-time. Front-of-house sees every update." },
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
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Kitchen Tested, <span className="text-accent">Chef Approved</span></h2>
          <p className="text-[#a1a1aa] max-w-xl mx-auto">Hear from kitchens that made the switch.</p>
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
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Transform Your <span className="text-accent">Kitchen</span> Today</h2>
          <p className="text-[#a1a1aa] max-w-xl mx-auto mb-8">Start serving faster with OrbitDine Kitchen Display System. Setup takes minutes, not days.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/signup" className="bg-accent text-white px-6 py-3 rounded-lg font-medium hover:opacity-90 transition-opacity flex items-center gap-2">
              Start Free Trial <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/contact" className="border border-[#262626] text-[#fafafa] px-6 py-3 rounded-lg font-medium hover:bg-[#262626] transition-colors">
              Schedule a Demo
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
