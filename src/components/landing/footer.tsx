"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import StarBorder from "@/components/ui/StarBorder";

gsap.registerPlugin(ScrollTrigger);

const footerLinks = {
  Product: [
    { label: "Features", href: "/#features" },
    { label: "Pricing", href: "/pricing" },
    { label: "QR Ordering", href: "/restaurant-qr-ordering-system" },
    { label: "KDS", href: "/kitchen-display-system" },
  ],
  Company: [
    { label: "About Us", href: "/about" },
    { label: "Digital Menu", href: "/digital-menu-software" },
    { label: "Analytics", href: "/restaurant-analytics" },
    { label: "Contact", href: "/contact" },
  ],
  Resources: [
    { label: "POS Alternative", href: "/restaurant-pos-alternative" },
    { label: "Management", href: "/restaurant-management-software" },
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms", href: "/terms" },
  ],
};

export function FooterSection() {
  const footerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const items = footerRef.current?.querySelectorAll(".fade-item");
      if (items) {
        gsap.from(items, {
          opacity: 0,
          y: 30,
          stagger: 0.06,
          duration: 0.6,
          ease: "power3.out",
          scrollTrigger: {
            trigger: footerRef.current,
            start: "top 95%",
          },
        });
      }
    }, footerRef);
    return () => ctx.revert();
  }, []);

  return (
    <footer ref={footerRef} className="relative border-t border-border bg-sidebar/30 overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute inset-0 opacity-[0.02]"
          style={{
            backgroundImage: `linear-gradient(rgba(255,122,0,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,122,0,0.3) 1px, transparent 1px)`,
            backgroundSize: "60px 60px",
          }}
        />
        <div className="absolute top-0 left-1/3 w-[400px] h-[400px] bg-accent/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 w-[300px] h-[300px] bg-accent/3 rounded-full blur-[100px]" />
      </div>

      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-accent/40 to-transparent" />

      <div className="relative max-w-6xl mx-auto px-6 pt-20 pb-12">
        {/* CTA */}
        <div className="fade-item text-center mb-16 pb-16 border-b border-border">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Transform<br />
            <span className="gradient-text">Your Restaurant?</span>
          </h2>
          <p className="text-muted-foreground mb-8 max-w-md mx-auto">
            Join thousands of restaurants using OrbitDine to streamline operations and grow revenue.
          </p>
          <div className="flex items-center justify-center gap-4">
            <StarBorder as={Link} href="/signup" color="#FF7A00" speed="6s" thickness={3}>
              <span className="flex items-center gap-2">
                Start Free Trial
                <ArrowRight className="w-4 h-4" />
              </span>
            </StarBorder>
            <StarBorder as={Link} href="/contact" color="var(--color-foreground)" speed="6s" thickness={3}>
              <span className="block">
                Contact Sales
              </span>
            </StarBorder>
          </div>
        </div>

        {/* Links */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 fade-item">
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <img src="/logo.jpeg" alt="OrbitDine logo" className="w-8 h-8 rounded-lg object-cover" />
              <span className="text-lg font-bold">OrbitDine</span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed mb-4">
              The premium restaurant operating system designed for the future of dining.
            </p>

          </div>
          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h4 className="text-sm font-semibold mb-4">{title}</h4>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="fade-item mt-12 pt-8 border-t border-border flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex flex-col items-center md:items-start gap-3">
            <span className="text-sm font-semibold text-foreground tracking-wide">OrbitDine</span>
          </div>
          <p className="text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} OrbitDine. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
