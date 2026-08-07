"use client";

import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Sun, Moon, ArrowRight } from "lucide-react";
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

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border/50 bg-background/60 backdrop-blur-xl">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <img src="/logo.jpeg" alt="OrbitDine logo" className="w-8 h-8 rounded-lg object-cover" />
          <span className="font-bold">OrbitDine</span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          <Link href="/#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Features</Link>
          <Link href="/pricing" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Pricing</Link>
          <Link href="/about" className="text-sm text-muted-foreground hover:text-foreground transition-colors">About</Link>
          <Link href="/contact" className="text-sm text-foreground font-medium transition-colors">Contact</Link>
        </div>

        <div className="hidden md:flex items-center gap-3">
          <Link href="/login" className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Login</Link>
          <StarBorder as={Link} href="/signup" color="#FF7A00" speed="6s" thickness={3}>
            Sign Up
          </StarBorder>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <button onClick={() => setMobileOpen(!mobileOpen)} className="w-10 h-10 rounded-xl flex items-center justify-center hover:bg-white/5 transition-colors">
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="md:hidden border-t border-border overflow-hidden">
          <div className="px-6 py-4 space-y-3">
            <Link href="/#features" className="block text-sm text-muted-foreground py-2">Features</Link>
            <Link href="/pricing" className="block text-sm text-muted-foreground py-2">Pricing</Link>
            <Link href="/about" className="block text-sm text-muted-foreground py-2">About</Link>
            <Link href="/contact" className="block text-sm font-medium py-2">Contact</Link>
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
            <p className="text-sm text-muted-foreground leading-relaxed max-w-sm">The premium restaurant operating system designed for the future of dining.</p>
          </div>
          <div>
            <h4 className="text-sm font-semibold mb-4">Product</h4>
            <ul className="space-y-2.5">
              {[{ label: "Features", href: "/#features" }, { label: "Pricing", href: "/pricing" }, { label: "QR Ordering", href: "/restaurant-qr-ordering-system" }, { label: "KDS", href: "/kitchen-display-system" }].map((l) => (
                <li key={l.label}><Link href={l.href} className="text-sm text-muted-foreground hover:text-foreground transition-colors">{l.label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold mb-4">Company</h4>
            <ul className="space-y-2.5">
              {[{ label: "About Us", href: "/about" }, { label: "Digital Menu", href: "/digital-menu-software" }, { label: "Analytics", href: "/restaurant-analytics" }, { label: "Contact", href: "/contact" }].map((l) => (
                <li key={l.label}><Link href={l.href} className="text-sm text-muted-foreground hover:text-foreground transition-colors">{l.label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold mb-4">Legal</h4>
            <ul className="space-y-2.5">
              {[{ label: "Privacy Policy", href: "/privacy" }, { label: "Terms of Service", href: "/terms" }].map((l) => (
                <li key={l.label}><Link href={l.href} className="text-sm text-muted-foreground hover:text-foreground transition-colors">{l.label}</Link></li>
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

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      {/* Hero */}
      <section className="pt-32 pb-20 px-6">
        <motion.div initial="hidden" animate="visible" variants={stagger} className="max-w-4xl mx-auto text-center">
          <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 border border-accent/20 mb-6">
            <span className="text-accent text-sm font-medium">Contact</span>
          </motion.div>
          <motion.h1 variants={fadeUp} className="text-4xl md:text-6xl font-bold mb-6 tracking-tight">
            Get in <span className="gradient-text">Touch</span>
          </motion.h1>
          <motion.p variants={fadeUp} className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Have a question, want a demo, or just want to say hello? We&apos;d love to hear from you.
          </motion.p>
        </motion.div>
      </section>

      {/* Demo CTA */}
      <section className="pb-20 px-6">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={fadeUp}
          className="max-w-3xl mx-auto"
        >
          <div className="card-gradient rounded-2xl border border-border p-10 text-center">
            <h2 className="text-2xl md:text-3xl font-bold mb-4">
              See OrbitDine in Action
            </h2>
            <p className="text-muted-foreground mb-8 max-w-md mx-auto leading-relaxed">
              Want a walkthrough of the platform or answers to your questions? Start a free trial and our team will guide you through setup.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <StarBorder as={Link} href="/signup" color="#FF7A00" speed="6s" thickness={3}>
                <span className="flex items-center gap-2">
                  Start Free Trial
                  <ArrowRight className="w-4 h-4" />
                </span>
              </StarBorder>
              <StarBorder as={Link} href="/pricing" color="var(--color-foreground)" speed="6s" thickness={3}>
                <span>View Pricing</span>
              </StarBorder>
            </div>
          </div>
        </motion.div>
      </section>

      <Footer />
    </div>
  );
}
