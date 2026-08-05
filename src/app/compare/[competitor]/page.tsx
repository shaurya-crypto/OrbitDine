"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Check, X } from "lucide-react";
import { useParams } from "next/navigation";

const competitorData: Record<string, { name: string; tagline: string }> = {
  petpooja: { name: "PetPooja", tagline: "Popular Indian POS" },
  dotpe: { name: "DotPe", tagline: "Digital ordering platform" },
  toast: { name: "Toast", tagline: "US-based restaurant platform" },
  gloriafood: { name: "GloriaFood", tagline: "Free online ordering" },
};

type Cell = true | false | string;

const comparisonRows: {
  feature: string;
  orbitDine: Cell;
  petpooja: Cell;
  dotpe: Cell;
  toast: Cell;
  gloriafood: Cell;
}[] = [
  { feature: "Pricing", orbitDine: "₹499/mo", petpooja: "₹1,499/mo", dotpe: "₹999/mo", toast: "$0/mo*", gloriafood: "Free*" },
  { feature: "QR Ordering", orbitDine: true, petpooja: true, dotpe: true, toast: true, gloriafood: true },
  { feature: "Digital Menu", orbitDine: true, petpooja: true, dotpe: true, toast: true, gloriafood: true },
  { feature: "Kitchen Display", orbitDine: true, petpooja: false, dotpe: false, toast: true, gloriafood: false },
  { feature: "Analytics", orbitDine: true, petpooja: true, dotpe: false, toast: true, gloriafood: false },
  { feature: "Staff Management", orbitDine: true, petpooja: false, dotpe: false, toast: true, gloriafood: false },
  { feature: "Customer Support", orbitDine: "24/7 Priority", petpooja: "Business Hours", dotpe: "Email Only", toast: "24/7", gloriafood: "Email Only" },
  { feature: "Free Trial", orbitDine: "14 Days", petpooja: false, dotpe: "7 Days", toast: "No", gloriafood: "Yes" },
  { feature: "Mobile App", orbitDine: true, petpooja: true, dotpe: true, toast: true, gloriafood: false },
];

const advantages = [
  {
    title: "Unbeatable Value",
    description:
      "Full-featured restaurant management starting at just ₹499/month — a fraction of what competitors charge.",
  },
  {
    title: "Complete Kitchen Display",
    description:
      "Real-time kitchen display system included in every plan. No upsells, no hidden fees.",
  },
  {
    title: "Built for India",
    description:
      "Designed specifically for Indian restaurants with UPI integration, GST billing, and regional language support.",
  },
  {
    title: "24/7 Priority Support",
    description:
      "Dedicated support around the clock. We answer in under 5 minutes, not 5 business days.",
  },
];

const navLinks = [
  { label: "Features", href: "#features" },
  { label: "Pricing", href: "#pricing" },
  { label: "About", href: "#about" },
];

function CellValue({ value }: { value: Cell }) {
  if (value === true) {
    return (
      <div className="w-6 h-6 rounded-full bg-emerald-500/15 flex items-center justify-center mx-auto">
        <Check className="w-4 h-4 text-emerald-500" />
      </div>
    );
  }
  if (value === false) {
    return (
      <div className="w-6 h-6 rounded-full bg-red-500/15 flex items-center justify-center mx-auto">
        <X className="w-4 h-4 text-red-500" />
      </div>
    );
  }
  return <span className="text-sm font-medium">{value}</span>;
}

export default function ComparePage() {
  const params = useParams();
  const competitorSlug = params.competitor as string;
  const competitor = competitorData[competitorSlug];

  if (!competitor) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-[#fafafa] flex items-center justify-center">
        <div className="text-center">
          <img src="/logo.jpeg" alt="OrbitDine logo" className="w-16 h-16 mx-auto mb-6 rounded-2xl object-cover" />
          <h1 className="text-4xl font-bold mb-4">Competitor Not Found</h1>
          <p className="text-gray-400 mb-8">
            We don&apos;t have a comparison for this platform yet.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 bg-[#f97316] text-white px-6 py-3 rounded-xl font-semibold hover:bg-[#ea580c] transition-colors"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-[#fafafa]">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-[#0a0a0a]/80 backdrop-blur-xl border-b border-[#262626]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2">
              <img src="/logo.jpeg" alt="OrbitDine logo" className="w-8 h-8 rounded-lg object-cover" />
              <span className="text-xl font-bold">OrbitDine</span>
            </Link>
            <div className="hidden md:flex items-center gap-8">
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </div>
            <div className="flex items-center gap-3">
              <Link
                href="/login"
                className="px-4 py-2 text-sm font-medium text-gray-300 hover:text-white transition-colors"
              >
                Login
              </Link>
              <Link
                href="/signup"
                className="px-4 py-2 text-sm font-medium bg-[#f97316] text-white rounded-xl hover:bg-[#ea580c] transition-colors"
              >
                Sign Up
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-block px-4 py-1.5 bg-[#f97316]/10 text-[#f97316] rounded-full text-sm font-medium mb-6 border border-[#f97316]/20">
              {competitor.tagline}
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
              OrbitDine vs{" "}
              <span className="text-[#f97316]">{competitor.name}</span>
            </h1>
            <p className="text-lg text-gray-400 max-w-2xl mx-auto">
              See why thousands of restaurants are switching from {competitor.name} to OrbitDine for
              better features, lower prices, and unmatched support.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Comparison Table */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <div className="card-gradient rounded-2xl border border-[#262626] overflow-hidden overflow-x-auto">
              {/* Table Header */}
              <div className="grid grid-cols-3 text-center border-b border-[#262626] min-w-[520px]">
                <div className="p-4 text-sm text-gray-400 font-medium">Feature</div>
                <div className="p-4 border-x border-[#262626]">
                  <span className="text-sm font-bold text-[#f97316]">OrbitDine</span>
                </div>
                <div className="p-4">
                  <span className="text-sm font-medium text-gray-300">{competitor.name}</span>
                </div>
              </div>

              {/* Table Rows */}
              {comparisonRows.map((row, i) => (
                <div
                  key={row.feature}
                  className={`grid grid-cols-3 text-center items-center min-w-[520px] ${
                    i < comparisonRows.length - 1 ? "border-b border-[#262626]" : ""
                  }`}
                >
                  <div className="p-4 text-sm text-gray-400 text-left pl-6">
                    {row.feature}
                  </div>
                  <div className="p-4 border-x border-[#262626]">
                    <CellValue value={row.orbitDine} />
                  </div>
                  <div className="p-4">
                    <CellValue value={(row as Record<string, Cell>)[competitorSlug]} />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Why OrbitDine */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 border-t border-[#262626]">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Why OrbitDine Wins
            </h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Here&apos;s why restaurants are choosing OrbitDine over {competitor.name}.
            </p>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {advantages.map((adv, i) => (
              <motion.div
                key={adv.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="card-gradient rounded-2xl border border-[#262626] p-6"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 rounded-lg bg-[#f97316]/15 flex items-center justify-center">
                    <Check className="w-5 h-5 text-[#f97316]" />
                  </div>
                  <h3 className="text-lg font-semibold">{adv.title}</h3>
                </div>
                <p className="text-gray-400 text-sm">{adv.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl sm:text-4xl font-bold mb-6">
              Ready to Switch from {competitor.name}?
            </h2>
            <p className="text-gray-400 max-w-xl mx-auto mb-8">
              Start your free 14-day trial today. No credit card required.
              See why restaurants prefer OrbitDine.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 px-8 py-4 bg-[#f97316] text-white rounded-xl font-semibold hover:bg-[#ea580c] transition-colors text-lg"
              >
                Start Free Trial
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 px-8 py-4 border border-[#262626] text-white rounded-xl font-semibold hover:bg-[#141414] transition-colors text-lg"
              >
                Book a Demo
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#262626] py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <img src="/logo.jpeg" alt="OrbitDine logo" className="w-6 h-6 rounded-md object-cover" />
                <span className="text-lg font-bold">OrbitDine</span>
              </div>
              <p className="text-gray-400 text-sm">
                Smart restaurant management for the modern world.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-3">Product</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link href="/#features" className="hover:text-white transition-colors">Features</Link></li>
                <li><Link href="/pricing" className="hover:text-white transition-colors">Pricing</Link></li>
                <li><Link href="/contact" className="hover:text-white transition-colors">Contact</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-3">Company</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link href="/about" className="hover:text-white transition-colors">About</Link></li>
                <li><Link href="/digital-menu-software" className="hover:text-white transition-colors">Digital Menu</Link></li>
                <li><Link href="/restaurant-analytics" className="hover:text-white transition-colors">Analytics</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-3">Legal</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link href="/privacy" className="hover:text-white transition-colors">Privacy</Link></li>
                <li><Link href="/terms" className="hover:text-white transition-colors">Terms</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-[#262626] pt-8 text-center text-sm text-gray-500">
            &copy; {new Date().getFullYear()} OrbitDine. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
