"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Cloud, MonitorSmartphone, RefreshCw, Smartphone, DollarSign, Zap, ArrowRight, Menu, X } from "lucide-react";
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
  { icon: Cloud, title: "Cloud-Based", desc: "Access your entire system from any browser. Your data lives securely in the cloud — no local servers needed." },
  { icon: MonitorSmartphone, title: "No Hardware Required", desc: "Skip the expensive POS terminals. Use any tablet, phone, or laptop you already own." },
  { icon: RefreshCw, title: "Real-Time Sync", desc: "Every device stays perfectly in sync. Front-of-house, kitchen, and management always see the same data." },
  { icon: Smartphone, title: "Mobile First", desc: "Designed for how restaurants actually work — on the move. Manage everything from your phone." },
  { icon: DollarSign, title: "Affordable Pricing", desc: "Flat monthly pricing with no hidden fees. Pay a fraction of what traditional POS systems cost." },
  { icon: Zap, title: "Easy Setup", desc: "Go from sign-up to first order in under 15 minutes. No technicians, no downtime." },
];

const testimonials = [
  { name: "Rachel Green", role: "Owner, The Fresh Basket", text: "We saved $12,000 by switching from our old POS to OrbitDine. No more $200/month terminal fees. Same functionality, fraction of the price." },
  { name: "Carlos Mendez", role: "Manager, El Sol Cantina", text: "Setup took 10 minutes — literally. We were taking orders on our iPads the same day. No waiting for technicians or hardware delivery." },
  { name: "Nicole Chang", role: "Owner, Boba & Beyond", text: "Being cloud-based means I can check sales, manage inventory, and adjust the menu from home. It has completely changed how I run my business." },
];

export default function RestaurantPOSAlternative() {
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
            Restaurant POS Alternative
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6">
            Ditch the Legacy POS — <br className="hidden sm:block" />
            <span className="text-accent">Embrace the Future</span>
          </h1>
          <p className="text-lg text-[#a1a1aa] max-w-2xl mx-auto mb-8">
            Replace expensive, clunky POS terminals with a modern, cloud-based system that runs on the devices you already own. No hardware, no contracts, no hassle.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/signup" className="bg-accent text-white px-6 py-3 rounded-lg font-medium hover:opacity-90 transition-opacity flex items-center gap-2">
              Switch Today <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/contact" className="border border-[#262626] text-[#fafafa] px-6 py-3 rounded-lg font-medium hover:bg-[#262626] transition-colors">
              Compare Pricing
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Why Switch to <span className="text-accent">OrbitDine</span></h2>
          <p className="text-[#a1a1aa] max-w-xl mx-auto">Everything a POS does, but better, faster, and cheaper.</p>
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
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Switch in <span className="text-accent">15 Minutes</span></h2>
          <p className="text-[#a1a1aa] max-w-xl mx-auto">No downtime, no technicians, no stress.</p>
        </motion.div>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            { step: "01", title: "Sign Up", desc: "Create your account in 30 seconds. No credit card required for the trial." },
            { step: "02", title: "Import Your Menu", desc: "Upload your existing menu or build a new one. We handle data migration from old POS systems." },
            { step: "03", title: "Start Taking Orders", desc: "Open any browser, log in, and start processing orders. It is that simple." },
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
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Restaurants That <span className="text-accent">Made the Switch</span></h2>
          <p className="text-[#a1a1aa] max-w-xl mx-auto">They left legacy POS behind and never looked back.</p>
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
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Ready to <span className="text-accent">Ditch Your POS</span>?</h2>
          <p className="text-[#a1a1aa] max-w-xl mx-auto mb-8">Start your free trial today. No hardware to buy, no contracts to sign, no strings attached.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/signup" className="bg-accent text-white px-6 py-3 rounded-lg font-medium hover:opacity-90 transition-opacity flex items-center gap-2">
              Start Free Trial <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/contact" className="border border-[#262626] text-[#fafafa] px-6 py-3 rounded-lg font-medium hover:bg-[#262626] transition-colors">
              See the Comparison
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
