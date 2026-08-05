"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { QrCode, ShoppingBag, LayoutGrid, ChefHat, CreditCard, Globe, ArrowRight, Menu, X } from "lucide-react";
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
  { icon: QrCode, title: "QR Menu Scanning", desc: "Customers scan a unique QR code at their table to instantly access your full menu on their phone." },
  { icon: ShoppingBag, title: "Instant Order Placement", desc: "Orders go directly to the kitchen the moment they're placed — no waiting for a server." },
  { icon: LayoutGrid, title: "Table Management", desc: "Visual table layout with real-time occupancy tracking and assignment capabilities." },
  { icon: ChefHat, title: "Real-Time Kitchen Updates", desc: "Kitchen staff receive live order updates with prep status and special instructions." },
  { icon: CreditCard, title: "Contactless Payment", desc: "Secure, PCI-compliant payments processed directly from the customer's device." },
  { icon: Globe, title: "Multi-Language Support", desc: "Automatically detect and serve menus in the customer's preferred language." },
];

const testimonials = [
  { name: "Sarah Chen", role: "Owner, Golden Dragon", text: "We cut our average order time by 40% and customers love the convenience. It's been a game-changer for our busy lunch service." },
  { name: "Marcus Rivera", role: "GM, The Rustic Table", text: "Implementation was seamless. Our staff adapted within a day, and our tables turn faster than ever." },
  { name: "Anika Patel", role: "Director, Spice Route Group", text: "The multi-location QR system lets us manage 12 restaurants from one dashboard. Absolutely brilliant." },
];

export default function RestaurantQROrderingSystem() {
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
      <section className="relative pt-32 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-qr-code w-40 h-40 text-accent/15 animate-float absolute -top-10 -left-10" aria-hidden="true"><rect width="5" height="5" x="3" y="3" rx="1" /><rect width="5" height="5" x="16" y="3" rx="1" /><rect width="5" height="5" x="3" y="16" rx="1" /><path d="M21 16h-3a2 2 0 0 0-2 2v3" /><path d="M21 21v.01" /><path d="M12 7v3a2 2 0 0 1-2 2H7" /><path d="M3 12h.01" /><path d="M12 3h.01" /><path d="M12 16v.01" /><path d="M16 12h1" /><path d="M21 12v.01" /><path d="M12 21v-1" /></svg>
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-qr-code w-28 h-28 text-accent/10 animate-float absolute top-1/3 -right-8" aria-hidden="true" style={{ animationDelay: "1.5s" }}><rect width="5" height="5" x="3" y="3" rx="1" /><rect width="5" height="5" x="16" y="3" rx="1" /><rect width="5" height="5" x="3" y="16" rx="1" /><path d="M21 16h-3a2 2 0 0 0-2 2v3" /><path d="M21 21v.01" /><path d="M12 7v3a2 2 0 0 1-2 2H7" /><path d="M3 12h.01" /><path d="M12 3h.01" /><path d="M12 16v.01" /><path d="M16 12h1" /><path d="M21 12v.01" /><path d="M12 21v-1" /></svg>
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-qr-code w-16 h-16 text-accent/8 animate-float absolute bottom-10 left-1/4" aria-hidden="true" style={{ animationDelay: "3s" }}><rect width="5" height="5" x="3" y="3" rx="1" /><rect width="5" height="5" x="16" y="3" rx="1" /><rect width="5" height="5" x="3" y="16" rx="1" /><path d="M21 16h-3a2 2 0 0 0-2 2v3" /><path d="M21 21v.01" /><path d="M12 7v3a2 2 0 0 1-2 2H7" /><path d="M3 12h.01" /><path d="M12 3h.01" /><path d="M12 16v.01" /><path d="M16 12h1" /><path d="M21 12v.01" /><path d="M12 21v-1" /></svg>
        </div>
        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="relative">
          <div className="inline-block bg-[#f97316]/10 border border-[#f97316]/20 rounded-full px-4 py-1.5 text-sm text-accent mb-6">
            QR Ordering System
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6">
            Scan, Order, Serve — <br className="hidden sm:block" />
            <span className="text-accent">The Modern QR Way</span>
          </h1>
          <p className="text-lg text-[#a1a1aa] max-w-2xl mx-auto mb-8">
            Empower your guests to browse your menu, place orders, and pay — all from their phone. No app downloads, no friction.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/signup" className="bg-accent text-white px-6 py-3 rounded-lg font-medium hover:opacity-90 transition-opacity flex items-center gap-2">
              Get Started Free <ArrowRight className="w-4 h-4" />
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
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Everything You Need for <span className="text-accent">QR Ordering</span></h2>
          <p className="text-[#a1a1aa] max-w-xl mx-auto">A complete contactless ordering solution designed for modern restaurants.</p>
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
          <p className="text-[#a1a1aa] max-w-xl mx-auto">Get up and running in three simple steps.</p>
        </motion.div>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            { step: "01", title: "Generate QR Codes", desc: "Create unique QR codes for each table or zone in your restaurant." },
            { step: "02", title: "Guests Scan & Order", desc: "Customers scan the code, browse the menu, and place their order from their phone." },
            { step: "03", title: "Kitchen Fulfills", desc: "Orders appear instantly on your kitchen display or printer. Serve faster, happier." },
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
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Loved by <span className="text-accent">Restaurants</span></h2>
          <p className="text-[#a1a1aa] max-w-xl mx-auto">See what our customers have to say.</p>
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
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Ready to Modernize Your <span className="text-accent">Restaurant</span>?</h2>
          <p className="text-[#a1a1aa] max-w-xl mx-auto mb-8">Join hundreds of restaurants already using OrbitDine QR ordering to serve more and stress less.</p>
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
