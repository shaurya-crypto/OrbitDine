"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Menu, X, Sun, Moon, Lightbulb, Gem, Layers, Shield } from "lucide-react";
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
          <Link href="/about" className="text-sm text-foreground font-medium transition-colors">About</Link>
          <Link href="/contact" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Contact</Link>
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
            <Link href="/about" className="block text-sm font-medium py-2">About</Link>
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

const team = [
  {
    initials: "SL",
    name: "Sarah Lin",
    role: "CEO & Co-Founder",
    bio: "Former restaurant owner turned tech entrepreneur. Built OrbitDine from her own pain points running 3 locations.",
  },
  {
    initials: "MR",
    name: "Marcus Rivera",
    role: "CTO & Co-Founder",
    bio: "Ex-Google engineer with 10+ years in distributed systems. Passionate about building reliable, fast software.",
  },
  {
    initials: "AK",
    name: "Aisha Kapoor",
    role: "Head of Design",
    bio: "Award-winning UX designer who previously led product design at a top restaurant tech company.",
  },
  {
    initials: "JC",
    name: "James Chen",
    role: "Head of Sales",
    bio: "Built sales teams at two successful SaaS startups. Deep expertise in the hospitality industry.",
  },
];

const values = [
  { icon: Lightbulb, title: "Innovation", description: "We constantly push boundaries, using the latest technology to solve real restaurant challenges." },
  { icon: Gem, title: "Quality", description: "Every feature is crafted with care. We believe great software should feel effortless to use." },
  { icon: Layers, title: "Simplicity", description: "Complexity is our job, not yours. We make powerful tools feel intuitive and approachable." },
  { icon: Shield, title: "Trust", description: "Your data is yours. We earn trust through transparency, security, and unwavering reliability." },
];

const milestones = [
  { year: "2021", title: "Founded", description: "OrbitDine was born in a small garage office, driven by a mission to modernize restaurant operations." },
  { year: "2022", title: "First 100 Restaurants", description: "Hit the milestone of onboarding 100 restaurants, proving the product-market fit." },
  { year: "2023", title: "Series A", description: "Raised $12M in Series A funding to accelerate product development and expand the team." },
  { year: "2024", title: "500+ Restaurants", description: "Crossed 500 active restaurants on the platform with a 97% customer satisfaction rate." },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      {/* Hero */}
      <section className="pt-32 pb-20 px-6">
        <motion.div initial="hidden" animate="visible" variants={stagger} className="max-w-4xl mx-auto text-center">
          <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 border border-accent/20 mb-6">
            <span className="text-accent text-sm font-medium">About Us</span>
          </motion.div>
          <motion.h1 variants={fadeUp} className="text-4xl md:text-6xl font-bold mb-6 tracking-tight">
            The Story Behind
            <br />
            <span className="gradient-text">OrbitDine</span>
          </motion.h1>
          <motion.p variants={fadeUp} className="text-lg text-muted-foreground max-w-2xl mx-auto">
            We&apos;re on a mission to give every restaurant the technology it deserves — without the complexity or the cost.
          </motion.p>
        </motion.div>
      </section>

      {/* Mission */}
      <section className="pb-20 px-6">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={stagger} className="max-w-4xl mx-auto">
          <motion.div variants={fadeUp} className="card-gradient rounded-2xl border border-border p-8 md:p-12">
            <h2 className="text-2xl font-bold mb-4">Our Mission</h2>
            <p className="text-muted-foreground leading-relaxed text-lg">
              To empower every restaurant — from a single food truck to a national chain — with a world-class operating system. We believe technology should elevate the dining experience, not complicate it. OrbitDine exists to handle the backend, so restaurateurs can focus on what they love: creating amazing food and unforgettable experiences.
            </p>
          </motion.div>
        </motion.div>
      </section>

      {/* Team */}
      <section className="pb-20 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={stagger}>
            <motion.h2 variants={fadeUp} className="text-3xl font-bold text-center mb-4">Meet the Team</motion.h2>
            <motion.p variants={fadeUp} className="text-muted-foreground text-center mb-12 max-w-lg mx-auto">A small but mighty group of people obsessed with making restaurants run better.</motion.p>
            <motion.div variants={stagger} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {team.map((member) => (
                <motion.div key={member.name} variants={fadeUp} className="card-gradient rounded-2xl border border-border p-6 text-center">
                  <div className="w-16 h-16 rounded-full gradient-accent flex items-center justify-center mx-auto mb-4">
                    <span className="text-white text-lg font-bold">{member.initials}</span>
                  </div>
                  <h3 className="font-semibold mb-1">{member.name}</h3>
                  <p className="text-accent text-sm mb-3">{member.role}</p>
                  <p className="text-sm text-muted-foreground leading-relaxed">{member.bio}</p>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Values */}
      <section className="pb-20 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={stagger}>
            <motion.h2 variants={fadeUp} className="text-3xl font-bold text-center mb-4">Our Values</motion.h2>
            <motion.p variants={fadeUp} className="text-muted-foreground text-center mb-12 max-w-lg mx-auto">The principles that guide every decision we make.</motion.p>
            <motion.div variants={stagger} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {values.map((v) => (
                <motion.div key={v.title} variants={fadeUp} className="card-gradient rounded-2xl border border-border p-6">
                  <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center mb-4">
                    <v.icon className="w-6 h-6 text-accent" />
                  </div>
                  <h3 className="font-semibold mb-2">{v.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{v.description}</p>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Timeline */}
      <section className="pb-20 px-6">
        <div className="max-w-3xl mx-auto">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={stagger}>
            <motion.h2 variants={fadeUp} className="text-3xl font-bold text-center mb-12">Our Journey</motion.h2>
            <motion.div variants={stagger} className="space-y-8">
              {milestones.map((m, i) => (
                <motion.div key={m.year} variants={fadeUp} className="flex gap-6">
                  <div className="flex flex-col items-center">
                    <div className="w-12 h-12 rounded-full gradient-accent flex items-center justify-center flex-shrink-0">
                      <span className="text-white text-xs font-bold">{m.year}</span>
                    </div>
                    {i < milestones.length - 1 && <div className="w-px flex-1 bg-border mt-2" />}
                  </div>
                  <div className="pb-8">
                    <h3 className="font-semibold text-lg mb-1">{m.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{m.description}</p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="pb-24 px-6">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={stagger} className="max-w-2xl mx-auto text-center">
          <motion.h2 variants={fadeUp} className="text-3xl font-bold mb-4">Join Our Journey</motion.h2>
          <motion.p variants={fadeUp} className="text-muted-foreground mb-8">We&apos;re always looking for talented people who are passionate about building products that make a difference.</motion.p>
          <motion.div variants={fadeUp} className="flex items-center justify-center gap-4">
            <StarBorder as={Link} href="/contact" color="#FF7A00" speed="6s" thickness={3}>
              Get in Touch
            </StarBorder>
            <StarBorder as={Link} href="/signup" color="var(--color-foreground)" speed="6s" thickness={3}>
              See the Product
            </StarBorder>
          </motion.div>
        </motion.div>
      </section>

      <Footer />
    </div>
  );
}
