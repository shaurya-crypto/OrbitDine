"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Menu, X, Sun, Moon, Check, ChevronDown } from "lucide-react";
import { useState } from "react";
import StarBorder from "@/components/ui/StarBorder";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const stagger = {
  visible: { transition: { staggerChildren: 0.1 } },
};

function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  const toggle = () => setTheme((t) => (t === "dark" ? "light" : "dark"));

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border/50 bg-background/60 backdrop-blur-xl">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <img src="/logo.jpeg" alt="OrbitDine logo" className="w-8 h-8 rounded-lg object-cover" />
          <span className="font-bold">OrbitDine</span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          <Link href="/#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            Features
          </Link>
          <Link href="/pricing" className="text-sm text-foreground font-medium transition-colors">
            Pricing
          </Link>
          <Link href="/about" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            About
          </Link>
          <Link href="/contact" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            Contact
          </Link>
        </div>

        <div className="hidden md:flex items-center gap-3">
          <button
            onClick={toggle}
            className="w-9 h-9 rounded-xl bg-card border border-border flex items-center justify-center hover:border-border-hover transition-colors"
          >
            {theme === "dark" ? <Sun className="w-4 h-4 text-muted-foreground" /> : <Moon className="w-4 h-4 text-muted-foreground" />}
          </button>
          <Link href="/login" className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            Login
          </Link>
          <StarBorder as={Link} href="/signup" color="#FF7A00" speed="6s" thickness={3}>
            Sign Up
          </StarBorder>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <button onClick={toggle} className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-white/5 transition-colors">
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button onClick={() => setMobileOpen(!mobileOpen)} className="w-10 h-10 rounded-xl flex items-center justify-center hover:bg-white/5 transition-colors">
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="md:hidden border-t border-border overflow-hidden"
        >
          <div className="px-6 py-4 space-y-3">
            <Link href="/#features" className="block text-sm text-muted-foreground py-2">Features</Link>
            <Link href="/pricing" className="block text-sm font-medium py-2">Pricing</Link>
            <Link href="/about" className="block text-sm text-muted-foreground py-2">About</Link>
            <Link href="/contact" className="block text-sm text-muted-foreground py-2">Contact</Link>
            <div className="pt-3 border-t border-border flex flex-col gap-2">
              <Link href="/login" className="text-sm font-medium py-2">Login</Link>
              <StarBorder as={Link} href="/signup" color="#FF7A00" speed="6s" thickness={3} className="w-full">
                Sign Up
              </StarBorder>
            </div>
          </div>
        </motion.div>
      )}
    </nav>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border py-16 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-12">
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-3 mb-4">
              <img src="/logo.jpeg" alt="OrbitDine logo" className="w-9 h-9 rounded-xl object-cover" />
              <span className="text-lg font-bold">OrbitDine</span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-sm">
              The premium restaurant operating system designed for the future of dining.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold mb-4">Product</h4>
            <ul className="space-y-2.5">
              {[{ label: "Features", href: "/#features" }, { label: "Pricing", href: "/pricing" }, { label: "QR Ordering", href: "/restaurant-qr-ordering-system" }, { label: "KDS", href: "/kitchen-display-system" }].map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-sm text-muted-foreground hover:text-foreground transition-colors">{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold mb-4">Company</h4>
            <ul className="space-y-2.5">
              {[{ label: "About Us", href: "/about" }, { label: "Digital Menu", href: "/digital-menu-software" }, { label: "Analytics", href: "/restaurant-analytics" }, { label: "Contact", href: "/contact" }].map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-sm text-muted-foreground hover:text-foreground transition-colors">{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold mb-4">Legal</h4>
            <ul className="space-y-2.5">
              {[{ label: "Privacy Policy", href: "/privacy" }, { label: "Terms of Service", href: "/terms" }].map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-sm text-muted-foreground hover:text-foreground transition-colors">{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-border flex items-center justify-between">
          <p className="text-xs text-muted-foreground">&copy; {new Date().getFullYear()} OrbitDine. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

const tiers = [
  {
    name: "Starter",
    price: "$0",
    period: "/mo",
    description: "Perfect for single-location restaurants getting started with digital management.",
    features: [
      "Basic dashboard",
      "1 location",
      "5 staff members",
      "Email support",
    ],
    cta: "Get Started Free",
    highlighted: false,
  },
  {
    name: "Growth",
    price: "$29",
    period: "/mo",
    description: "For growing restaurants that need multi-location management and analytics.",
    features: [
      "Full dashboard",
      "3 locations",
      "25 staff members",
      "Priority support",
      "Analytics & insights",
      "Custom branding",
    ],
    cta: "Start Growth Plan",
    highlighted: true,
  },
  {
    name: "Enterprise",
    price: "$79",
    period: "/mo",
    description: "For restaurant chains that need unlimited scale and dedicated support.",
    features: [
      "Everything in Growth",
      "Unlimited locations",
      "Unlimited staff",
      "Dedicated account manager",
      "Full API access",
      "99.9% SLA guarantee",
    ],
    cta: "Contact Sales",
    highlighted: false,
  },
];

const comparisonFeatures = [
  { feature: "Dashboard Access", starter: "Basic", growth: "Full", enterprise: "Full" },
  { feature: "Locations", starter: "1", growth: "3", enterprise: "Unlimited" },
  { feature: "Staff Members", starter: "5", growth: "25", enterprise: "Unlimited" },
  { feature: "Analytics", starter: "—", growth: "Advanced", enterprise: "Advanced" },
  { feature: "Custom Branding", starter: "—", growth: "✓", enterprise: "✓" },
  { feature: "API Access", starter: "—", growth: "—", enterprise: "✓" },
  { feature: "SLA Guarantee", starter: "—", growth: "—", enterprise: "99.9%" },
  { feature: "Support", starter: "Email", growth: "Priority", enterprise: "Dedicated Manager" },
];

const faqs = [
  {
    q: "Can I switch plans at any time?",
    a: "Yes. You can upgrade or downgrade your plan at any time. Changes take effect on your next billing cycle, and we prorate any differences.",
  },
  {
    q: "Is there a free trial for the Growth plan?",
    a: "Absolutely. Every Growth plan starts with a 14-day free trial. No credit card required. If you don't upgrade, you'll automatically be moved to the Starter plan.",
  },
  {
    q: "What payment methods do you accept?",
    a: "We accept all major credit cards, debit cards, and bank transfers for Enterprise plans. All payments are processed securely through Stripe.",
  },
  {
    q: "How does the Enterprise plan pricing work?",
    a: "Enterprise pricing starts at $79/mo for standard usage. For large chains with high-volume needs, we offer custom pricing. Contact our sales team for a tailored quote.",
  },
  {
    q: "What happens to my data if I downgrade?",
    a: "Your data is always safe. If you downgrade, you retain access to all your data. Some advanced features will be read-only until you upgrade again.",
  },
];

export default function PricingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      {/* Hero */}
      <section className="pt-32 pb-20 px-6">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={stagger}
          className="max-w-4xl mx-auto text-center"
        >
          <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 border border-accent/20 mb-6">
            <span className="text-accent text-sm font-medium">Pricing</span>
          </motion.div>
          <motion.h1 variants={fadeUp} className="text-4xl md:text-6xl font-bold mb-6 tracking-tight">
            Simple, Transparent
            <br />
            <span className="gradient-text">Pricing</span>
          </motion.h1>
          <motion.p variants={fadeUp} className="text-lg text-muted-foreground max-w-2xl mx-auto">
            No hidden fees. No percentage cuts from your revenue. Just a flat monthly subscription that scales with your restaurant.
          </motion.p>
        </motion.div>
      </section>

      {/* Pricing Tiers */}
      <section className="pb-20 px-6">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={stagger}
          className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8"
        >
          {tiers.map((tier) => (
            <motion.div
              key={tier.name}
              variants={fadeUp}
              className={`card-gradient rounded-2xl border p-8 flex flex-col ${
                tier.highlighted
                  ? "border-accent shadow-[0_0_40px_rgba(249,115,22,0.1)]"
                  : "border-border"
              }`}
            >
              {tier.highlighted && (
                <div className="inline-flex self-start px-3 py-1 rounded-full bg-accent/10 border border-accent/20 mb-4">
                  <span className="text-accent text-xs font-semibold">Most Popular</span>
                </div>
              )}
              <h3 className="text-xl font-bold mb-2">{tier.name}</h3>
              <p className="text-sm text-muted-foreground mb-6">{tier.description}</p>
              <div className="flex items-baseline gap-1 mb-8">
                <span className="text-4xl font-bold">{tier.price}</span>
                <span className="text-muted-foreground text-sm">{tier.period}</span>
              </div>
              <ul className="space-y-3 mb-8 flex-1">
                {tier.features.map((f) => (
                  <li key={f} className="flex items-center gap-3 text-sm">
                    <Check className="w-4 h-4 text-accent flex-shrink-0" />
                    <span className="text-muted-foreground">{f}</span>
                  </li>
                ))}
              </ul>
              <StarBorder
                as={Link}
                href="/signup"
                color={tier.highlighted ? "#FF7A00" : "var(--color-foreground)"}
                speed="6s"
                thickness={3}
                className="block w-full"
              >
                {tier.cta}
              </StarBorder>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Comparison Table */}
      <section className="pb-20 px-6">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={stagger}
          >
            <motion.h2 variants={fadeUp} className="text-3xl font-bold text-center mb-12">
              Plan Comparison
            </motion.h2>
            <motion.div variants={fadeUp} className="card-gradient rounded-2xl border border-border overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-4 px-6 font-semibold text-muted-foreground">Feature</th>
                      <th className="text-center py-4 px-6 font-semibold">Starter</th>
                      <th className="text-center py-4 px-6 font-semibold text-accent">Growth</th>
                      <th className="text-center py-4 px-6 font-semibold">Enterprise</th>
                    </tr>
                  </thead>
                  <tbody>
                    {comparisonFeatures.map((row, i) => (
                      <tr key={row.feature} className={i < comparisonFeatures.length - 1 ? "border-b border-border/50" : ""}>
                        <td className="py-4 px-6 text-muted-foreground">{row.feature}</td>
                        <td className="py-4 px-6 text-center">{row.starter}</td>
                        <td className="py-4 px-6 text-center text-accent">{row.growth}</td>
                        <td className="py-4 px-6 text-center">{row.enterprise}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* FAQ */}
      <section className="pb-24 px-6">
        <div className="max-w-3xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={stagger}
          >
            <motion.h2 variants={fadeUp} className="text-3xl font-bold text-center mb-12">
              Frequently Asked Questions
            </motion.h2>
            <motion.div variants={fadeUp} className="space-y-4">
              {faqs.map((faq, i) => (
                <div key={i} className="card-gradient rounded-2xl border border-border overflow-hidden">
                  <button
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="w-full flex items-center justify-between px-6 py-5 text-left"
                  >
                    <span className="text-sm font-medium pr-4">{faq.q}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-muted-foreground flex-shrink-0 transition-transform ${
                        openFaq === i ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {openFaq === i && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="px-6 pb-5"
                    >
                      <p className="text-sm text-muted-foreground leading-relaxed">{faq.a}</p>
                    </motion.div>
                  )}
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
