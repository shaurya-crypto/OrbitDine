"use client";

import { useState, useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Plus } from "lucide-react";



gsap.registerPlugin(ScrollTrigger);

const faqs = [
  { q: "How does QR ordering work?", a: "Guests scan a custom-branded QR code on their table using their smartphone camera. This instantly opens your digital menu — no app download required. They can browse, customize, and send their order directly to your kitchen." },
  { q: "How do I add multiple restaurant locations?", a: "OrbitDine supports multi-branch management from a single dashboard. You can add locations from your account settings and manage each branch's menu, staff, and analytics independently or in aggregate." },
  { q: "Do you offer a referral program?", a: "Yes! We are building a Partner Program designed to reward you for referring restaurants. Join the waitlist to be among the first to access it when it launches." },
  { q: "How are QR codes generated?", a: "QR codes are auto-generated for each table when you set up your restaurant in OrbitDine. You can download and print them instantly — no technical skills needed." },
  { q: "Can I manage menus in real-time?", a: "Absolutely. Any changes you make to your menu — prices, items, categories, photos — are reflected instantly across all digital menus." },
  { q: "Is there a free plan?", a: "Yes. The Starter plan is free forever and includes 1 restaurant, QR ordering, menu management, and basic analytics. Upgrade anytime as your business grows." },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const items = sectionRef.current?.querySelectorAll(".faq-item");
      if (items) {
        gsap.fromTo(
          items,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            stagger: 0.06,
            duration: 0.5,
            ease: "power3.out",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 80%",
              toggleActions: "play none none none",
            },
          }
        );
      }
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  const toggle = (i: number) => {
    setOpenIndex(openIndex === i ? null : i);
  };

  return (
    <section id="faq" ref={sectionRef} className="py-32 px-6 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-accent/5 rounded-full blur-[100px]" />
      </div>

      <div className="max-w-3xl mx-auto relative">
        <div className="text-center mb-12">
          <p className="text-xs uppercase tracking-[.2em] mb-3 text-muted-foreground/60">FAQ</p>
          <h2 className="text-3xl md:text-4xl font-bold">
            Common <span className="gradient-text">Questions.</span>
          </h2>
        </div>

        <div className="space-y-2">
          {faqs.map((faq, i) => {
            const isOpen = openIndex === i;
            return (
              <div
                key={i}
                className={`faq-item rounded-xl border bg-card overflow-hidden transition-all duration-500 ${
                  isOpen
                    ? "border-accent/30 shadow-[0_0_20px_rgba(255,122,0,0.06)]"
                    : "border-border hover:border-border-hover"
                }`}
              >
                <button
                  onClick={() => toggle(i)}
                  className="w-full flex items-center justify-between px-6 py-5 text-left hover:bg-accent-soft transition-colors duration-300"
                >
                  <span className="text-sm font-medium pr-4">{faq.q}</span>
                  <Plus
                    className={`w-4 h-4 shrink-0 text-muted-foreground transition-all duration-500 ${
                      isOpen ? "rotate-45 text-accent" : ""
                    }`}
                  />
                </button>
                <div
                  className="overflow-hidden transition-all duration-500 ease-out"
                  style={{
                    maxHeight: isOpen ? "300px" : "0px",
                    opacity: isOpen ? 1 : 0,
                  }}
                >
                  <div className="px-6 pb-5 text-sm text-muted-foreground leading-relaxed">
                    {faq.a}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
