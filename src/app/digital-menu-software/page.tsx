"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { RefreshCw, Camera, FolderTree, DollarSign, AlertTriangle, Sparkles, ArrowRight, Menu, X } from "lucide-react";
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
  { icon: RefreshCw, title: "Live Menu Updates", desc: "Push menu changes instantly across all devices. No reprints, no delays — always accurate." },
  { icon: Camera, title: "Beautiful Food Photography", desc: "Showcase your dishes with stunning visuals that make mouths water before the first bite." },
  { icon: FolderTree, title: "Category Management", desc: "Organize your menu into intuitive categories that customers can browse effortlessly." },
  { icon: DollarSign, title: "Price Management", desc: "Update pricing across all locations with a single click. Schedule price changes in advance." },
  { icon: AlertTriangle, title: "Allergen Labels", desc: "Clearly mark allergens and dietary info so customers can order with confidence." },
  { icon: Sparkles, title: "Seasonal Specials", desc: "Highlight limited-time items and seasonal promotions to drive revenue." },
];

const testimonials = [
  { name: "David Kim", role: "Chef & Owner, Umami Kitchen", text: "Our digital menu increased average order value by 22%. Customers try more items when the photos look incredible." },
  { name: "Laura Martinez", role: "Operations, Bellissima Group", text: "Updating menus across 8 locations used to take a week. Now it takes 5 minutes. That is real efficiency." },
  { name: "James O'Brien", role: "Manager, The Green Fork", text: "The allergen labeling feature has been a lifesaver for our allergy-conscious customers. They keep coming back." },
];

export default function DigitalMenuSoftware() {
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
            Digital Menu Software
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6">
            Your Menu, <br className="hidden sm:block" />
            <span className="text-accent">Reimagined Digitally</span>
          </h1>
          <p className="text-lg text-[#a1a1aa] max-w-2xl mx-auto mb-8">
            Create stunning, interactive menus that captivate your diners and keep them coming back. Update instantly, manage from anywhere.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/signup" className="bg-accent text-white px-6 py-3 rounded-lg font-medium hover:opacity-90 transition-opacity flex items-center gap-2">
              Build Your Menu <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/contact" className="border border-[#262626] text-[#fafafa] px-6 py-3 rounded-lg font-medium hover:bg-[#262626] transition-colors">
              Book a Demo
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Powerful <span className="text-accent">Menu Management</span></h2>
          <p className="text-[#a1a1aa] max-w-xl mx-auto">Everything you need to create and manage a world-class digital menu.</p>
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
          <p className="text-[#a1a1aa] max-w-xl mx-auto">Go from idea to live menu in minutes.</p>
        </motion.div>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            { step: "01", title: "Design Your Menu", desc: "Use our drag-and-drop builder to arrange items, categories, and stunning food photos." },
            { step: "02", title: "Add Details & Pricing", desc: "Set descriptions, prices, allergen info, and dietary labels for each item." },
            { step: "03", title: "Publish & Share", desc: "Go live instantly. Share via QR code, link, or embed on your website." },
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
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Trusted by <span className="text-accent">Top Restaurants</span></h2>
          <p className="text-[#a1a1aa] max-w-xl mx-auto">See how restaurants are transforming their menus.</p>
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
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Ready to Create Your <span className="text-accent">Digital Menu</span>?</h2>
          <p className="text-[#a1a1aa] max-w-xl mx-auto mb-8">Join thousands of restaurants serving beautiful menus with OrbitDine.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/signup" className="bg-accent text-white px-6 py-3 rounded-lg font-medium hover:opacity-90 transition-opacity flex items-center gap-2">
              Start Free Trial <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/contact" className="border border-[#262626] text-[#fafafa] px-6 py-3 rounded-lg font-medium hover:bg-[#262626] transition-colors">
              Book a Demo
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
