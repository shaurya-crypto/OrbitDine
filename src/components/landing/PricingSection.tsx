
"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Star, Shield, ArrowRight } from "lucide-react";
import { useAuthStore } from "@/stores/authStore";
import { useRouter } from "next/navigation";

interface PricingSectionProps {
  remainingSpots?: number;
}

const plans = [
  {
    id: "FREE_TRIAL",
    name: "Free Trial",
    price: "₹0",
    duration: "14 Days",
    description: "Experience the full OrbitDine platform risk-free.",
    features: [
      "QR Ordering & Digital Menu",
      "Table Management",
      "Kitchen Dashboard",
      "Customer Database",
      "Staff Accounts",
      "Basic Analytics"
    ],
    cta: "Start Free Trial",
    link: "/signup?plan=FREE_TRIAL",
    highlight: false,
  },
  {
    id: "MONTHLY",
    name: "Starter",
    price: "₹999",
    duration: "/ month",
    description: "Perfect for single locations starting out.",
    features: [
      "Everything in Free Trial",
      "Loyalty Program",
      "WhatsApp Support",
      "Up to 100 Menus",
      "Up to 15 Staff"
    ],
    cta: "Get Started",
    link: "/signup?plan=MONTHLY",
    highlight: false,
  },
  {
    id: "QUARTERLY",
    name: "Growth",
    price: "₹2,499",
    duration: "/ quarter",
    description: "For growing restaurants needing more power.",
    features: [
      "Everything in Starter",
      "Priority Support",
      "Advanced Analytics",
      "Quarterly Business Review",
      "Priority Issue Resolution"
    ],
    cta: "Upgrade to Growth",
    link: "/signup?plan=QUARTERLY",
    highlight: false,
  },
  {
    id: "HALF_YEAR",
    name: "Pro",
    price: "₹4,499",
    duration: "/ 6 months",
    description: "Maximize efficiency with deep insights.",
    features: [
      "Everything in Growth",
      "Staff Training Session",
      "Business Insights Report",
      "Early Feature Access",
      "Enhanced Support"
    ],
    cta: "Go Pro",
    link: "/signup?plan=HALF_YEAR",
    highlight: false,
  },
  {
    id: "ANNUAL",
    name: "Business",
    price: "₹8,999",
    duration: "/ year",
    description: "The ultimate package for serious operators.",
    features: [
      "Everything in Pro",
      "Maximum Savings",
      "Priority Access To New Features",
      "Annual Strategy Review",
      "Dedicated Success Guidance"
    ],
    cta: "Save with Annual",
    link: "/signup?plan=ANNUAL",
    highlight: true,
    badge: "Most Popular"
  },
  {
    id: "ENTERPRISE",
    name: "Enterprise",
    price: "Custom",
    duration: "",
    description: "For multi-outlet chains and franchises.",
    features: [
      "Multi Outlet Management",
      "Centralized Dashboard",
      "Chain Analytics",
      "Dedicated Account Support",
      "Custom Integrations",
      "Priority Development"
    ],
    cta: "Contact Sales",
    link: "/contact",
    highlight: false,
  }
];

export function PricingSection({ remainingSpots = 10 }: PricingSectionProps) {
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  const { userId, roles, restaurantId } = useAuthStore();
  const router = useRouter();
  const isAuthenticated = !!userId;

  const handlePlanClick = (e: React.MouseEvent, planId: string, link: string) => {
    e.preventDefault();
    if (planId === "ENTERPRISE") {
      router.push("/contact");
      return;
    }
    
    if (isAuthenticated) {
      // If they already have an owner role and a restaurant context, go straight to billing
      if (roles.includes("owner") && restaurantId) {
        router.push(`/dashboard/owner/billing?upgradePlan=${planId}`);
      } else {
        // If they are a superadmin testing this, or an owner who hasn't finished onboarding
        // They MUST create a restaurant first before they can buy a plan
        router.push(`/onboarding?plan=${planId}`);
      }
    } else {
      router.push(`/signup?plan=${planId}`);
    }
  };

  return (
    <section className="py-24 relative overflow-hidden bg-base text-text-primary" id="pricing">
      {/* Background gradients */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full max-w-[1200px] pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/5 dark:bg-blue-500/10 blur-[120px] rounded-full mix-blend-multiply dark:mix-blend-screen" />
        <div className="absolute top-[20%] right-[-10%] w-[30%] h-[50%] bg-orange-500/5 dark:bg-orange-500/10 blur-[120px] rounded-full mix-blend-multiply dark:mix-blend-screen" />
      </div>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-20">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-6xl font-bold tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-r from-text-primary to-text-tertiary"
          >
            Invest in your restaurant's future.
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-lg text-text-secondary"
          >
            Transparent pricing that scales with your business. No hidden fees, no commission on orders. Just powerful software.
          </motion.p>
        </div>

        {/* Standard Plans Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-8 mb-16">
          {plans.map((plan, i) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              onHoverStart={() => setHoveredCard(plan.id)}
              onHoverEnd={() => setHoveredCard(null)}
              className={`relative flex flex-col p-8 rounded-[2rem] border transition-all duration-300 ${
                plan.highlight 
                  ? 'bg-surface border-orange-500/50 shadow-2xl shadow-orange-500/10' 
                  : 'bg-surface border-border hover:border-accent/50'
              }`}
            >
              {plan.badge && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-gradient-to-r from-orange-500 to-red-500 rounded-full text-xs font-bold tracking-wide text-white shadow-lg">
                  {plan.badge}
                </div>
              )}

              <h3 className="text-xl font-semibold text-text-primary mb-2">{plan.name}</h3>
              <p className="text-sm text-text-secondary mb-6 min-h-[40px]">{plan.description}</p>
              
              <div className="mb-8 flex items-baseline gap-2">
                <span className="text-5xl font-bold tracking-tight">{plan.price}</span>
                <span className="text-text-tertiary font-medium">{plan.duration}</span>
              </div>

              <div className="flex-1 space-y-4 mb-8">
                {plan.features.map((feature, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <Check className={`w-5 h-5 shrink-0 ${plan.highlight ? 'text-orange-500' : 'text-accent'}`} />
                    <span className="text-sm text-text-secondary">{feature}</span>
                  </div>
                ))}
              </div>

              <a 
                onClick={(e) => handlePlanClick(e, plan.id, plan.link)}
                href={plan.link}
                className={`w-full py-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all ${
                  plan.highlight
                    ? 'bg-text-primary text-base hover:opacity-90 hover:scale-[1.02] shadow-lg'
                    : 'bg-hover text-text-primary hover:bg-border/50 border border-border'
                }`}
              >
                {plan.cta}
                <ArrowRight className="w-4 h-4" />
              </a>
            </motion.div>
          ))}
        </div>

        {/* Founding Partner Special Banner */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="relative overflow-hidden rounded-[2.5rem] border border-orange-500/30 bg-surface shadow-2xl"
        >
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] mix-blend-overlay"></div>
          <div className="absolute -right-40 -top-40 w-96 h-96 bg-orange-500/10 blur-[100px] rounded-full pointer-events-none"></div>

          <div className="relative z-10 grid md:grid-cols-2 gap-12 items-center p-8 md:p-12">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-600 dark:text-orange-400 text-sm font-medium mb-6">
                <Star className="w-4 h-4 fill-orange-500" />
                Strictly Limited to 10 Restaurants
              </div>
              <h3 className="text-3xl md:text-5xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-text-primary to-text-tertiary">
                Founding Partner
              </h3>
              <div className="flex items-baseline gap-2 mb-6">
                <span className="text-4xl font-bold text-text-primary">₹1,999</span>
                <span className="text-text-secondary">one-time payment</span>
              </div>
              <p className="text-text-secondary text-lg mb-8 max-w-md">
                Lock in lifetime benefits, direct influence on our product roadmap, and deep discounts. We only have capacity for 10 visionary owners.
              </p>
              
              <div className="space-y-4 mb-8">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-hover border border-border flex items-center justify-center">
                    <span className="text-xl font-bold text-text-primary">{remainingSpots}</span>
                  </div>
                  <div className="text-sm">
                    <p className="text-text-primary font-medium">Spots Remaining</p>
                    <p className="text-orange-600 dark:text-orange-400 font-medium">Selling out fast</p>
                  </div>
                </div>
              </div>

              <a 
                onClick={(e) => remainingSpots > 0 && handlePlanClick(e, "FOUNDING_PARTNER", "/signup?plan=FOUNDING_PARTNER")}
                href={remainingSpots === 0 ? "#" : "/signup?plan=FOUNDING_PARTNER"}
                className={`w-full md:w-auto px-8 py-4 rounded-xl font-bold tracking-wide transition-all flex items-center justify-center gap-2 ${
                  remainingSpots === 0 
                  ? "bg-hover text-text-tertiary cursor-not-allowed border border-border" 
                  : "bg-orange-500 hover:bg-orange-600 text-white hover:scale-105 active:scale-95 shadow-lg shadow-orange-500/20"
                }`}
              >
                {remainingSpots === 0 ? "Sold Out" : "Claim Founding Partner Status"}
                {remainingSpots > 0 && <ArrowRight className="w-5 h-5" />}
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                "3 Months Free Access After Launch",
                "30% Discount First Paid Year",
                "Direct Founder Support",
                "Free Menu Digitization",
                "Priority Onboarding",
                "Product Roadmap Influence",
                "Founding Partner Badge",
                "Locked Pricing Benefits"
              ].map((benefit, i) => (
                <div key={i} className="flex items-start gap-3 p-4 rounded-2xl bg-hover border border-border">
                  <Shield className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
                  <span className="text-sm font-medium text-text-primary">{benefit}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
