"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const cards = [
  {
    index: "01",
    image: "/images/problems/manual-order.svg",
    label: "Manual Order-Taking",
    desc: "Phones ring, tickets pile up, and orders get lost somewhere between paper and POS. Every single mistake lands directly on your margin.",
  },
  {
    index: "02",
    image: "/images/problems/disconnected.svg",
    label: "Disconnected Systems",
    desc: "Your POS, kitchen, and online orders each live in their own silo — forcing double data entry, constant firefighting, and zero shared truth.",
  },
  {
    index: "03",
    image: "/images/problems/no-data.svg",
    label: "No Real-Time Data",
    desc: "By the time a trend surfaces, it's already gone. No live stock, no live demand, no live performance — just guesswork and hindsight.",
  },
  {
    index: "04",
    image: "/images/problems/money-leak.svg",
    label: "Money Leaking Daily",
    desc: "Slow service, wrong orders, and wasted inventory quietly drain thousands from your bottom line every single month.",
  },
];

const stats = [
  {
    value: "40%",
    label: "of orders carry an error from manual entry",
    color: "#ef4444",
  },
  {
    value: "5+ hrs",
    label: "a day lost to phone orders and admin busywork",
    color: "#f59e0b",
  },
  {
    value: "0",
    label: "live visibility into today's demand, stock, and staffing",
    color: "#3b82f6",
  },
  {
    value: "₹Lakhs",
    label: "drained per outlet every year by operational waste",
    color: "#8b5cf6",
  },
];

export function ProblemSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const items = sectionRef.current?.querySelectorAll(".problem-card");
      if (items) {
        gsap.fromTo(
          items,
          { opacity: 0, y: 40 },
          {
            opacity: 1,
            y: 0,
            stagger: 0.1,
            duration: 0.6,
            ease: "power3.out",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 70%",
              toggleActions: "play none none none",
            },
          }
        );
      }

      const statItems = sectionRef.current?.querySelectorAll(".problem-stat");
      if (statItems) {
        gsap.fromTo(
          statItems,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            stagger: 0.08,
            duration: 0.5,
            ease: "power2.out",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 75%",
              toggleActions: "play none none none",
            },
          }
        );
      }
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="py-32 px-6 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/3 w-[600px] h-[600px] bg-accent/5 rounded-full blur-[150px]" />
      </div>

      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-16">
          <p className="text-xs uppercase tracking-[.2em] mb-3 text-muted-foreground/60">The Problem</p>
          <h2 className="text-3xl md:text-5xl font-bold">
            Restaurant Operations<br />
            <span className="gradient-text">Are More Complex Than Ever</span>
          </h2>
          <p className="mt-4 text-muted-foreground max-w-xl mx-auto">
            Manual order-taking, disconnected systems, and lack of real-time data are quietly costing
            restaurants thousands every month — and most owners don't even see it coming.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-14">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="problem-stat rounded-2xl border border-border/50 p-5 card-gradient text-center"
            >
              <p className="text-3xl md:text-4xl font-extrabold" style={{ color: stat.color }}>
                {stat.value}
              </p>
              <p className="text-xs text-muted-foreground leading-relaxed mt-1">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {cards.map((card) => (
            <div
              key={card.label}
              className="problem-card relative rounded-2xl border border-border/50 overflow-hidden card-gradient hover:border-border/80 transition-all duration-300"
            >
              <div className="relative">
                <img
                  src={card.image}
                  alt={card.label}
                  className="w-full h-44 object-cover"
                  loading="lazy"
                />
                <span className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-background/70 backdrop-blur text-xs font-bold tracking-widest text-muted-foreground">
                  {card.index}
                </span>
              </div>
              <div className="p-6">
                <h3 className="text-lg font-semibold mb-2">{card.label}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{card.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <p className="text-center text-sm text-muted-foreground mt-12">
          Sound familiar? <span className="text-foreground font-medium">This is exactly what OrbitDine was built to fix.</span>
        </p>
      </div>
    </section>
  );
}
