"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CheckCircle } from "lucide-react";


gsap.registerPlugin(ScrollTrigger);

const cards = [
  {
    id: 1,
    title: "Create Restaurant",
    desc: "Set up your restaurant profile in seconds. Add your logo, branding, location, and operating hours.",
    image: "/images/how-it-works/create-restaurant.svg",
    color: "#FF7A00",
  },
  {
    id: 2,
    title: "Setup Tables",
    desc: "Configure your floor plan. Add tables, assign numbers, and organize sections for your servers.",
    image: "/images/how-it-works/setup-tables.svg",
    color: "#10b981",
  },
  {
    id: 3,
    title: "Upload Menu",
    desc: "Upload your menu with rich photos, categories, pricing, and dietary labels. Changes reflect instantly.",
    image: "/images/how-it-works/upload-menu.svg",
    color: "#3b82f6",
  },
  {
    id: 4,
    title: "Generate QR",
    desc: "Auto-generate QR codes for every table. Print and place — no technical setup required.",
    image: "/images/how-it-works/generate-qr.svg",
    color: "#8b5cf6",
  },
  {
    id: 5,
    title: "Receive Orders",
    desc: "Orders flow directly to the kitchen display. No paper tickets, no verbal miscommunication.",
    image: "/images/how-it-works/receive-orders.svg",
    color: "#f59e0b",
  },
];

export function HowItWorksSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const cardContainerRef = useRef<HTMLDivElement>(null);
  const currentIndexRef = useRef(0);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    const pin = pinRef.current;
    if (!section || !pin) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: `+=${cards.length * 100}%`,
        pin: pin,
        pinSpacing: true,
        scrub: 1,
        onUpdate: (self) => {
          const raw = self.progress * cards.length;
          const idx = Math.min(Math.floor(raw), cards.length - 1);
          if (idx !== currentIndexRef.current) {
            currentIndexRef.current = idx;
            setCurrentIndex(idx);
          }
        },
      });

      if (progressRef.current) {
        gsap.set(progressRef.current, { transformOrigin: "top center" });
        gsap.to(progressRef.current, {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: `+=${cards.length * 100}%`,
            scrub: 1,
          },
        });
      }
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="how-it-works"
      ref={sectionRef}
      className="relative"
    >
      <div ref={pinRef} className="min-h-screen flex items-center">
        <div className="max-w-6xl mx-auto px-6 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            {/* Left: Title + Progress */}
            <div className="space-y-8">
              <div>
                <p className="text-xs uppercase tracking-[.2em] mb-3 text-muted-foreground/60">How It Works</p>
                <h2 className="text-4xl md:text-5xl font-bold leading-[1.05] tracking-tight">
                  Restaurant setup<br />
                  <span className="gradient-text">made in minutes.</span>
                </h2>
              </div>

              <div className="flex items-center gap-6">
                <div className="text-5xl font-bold gradient-text tabular-nums">
                  {String(currentIndex + 1).padStart(2, "0")}
                  <span className="text-muted-foreground/30 text-3xl"> / {String(cards.length).padStart(2, "0")}</span>
                </div>

                <div className="w-1 h-24 bg-border rounded-full overflow-hidden relative">
                  <div
                    ref={progressRef}
                    className="absolute top-0 left-0 w-full bg-accent rounded-full"
                    style={{ height: `${((currentIndex + 1) / cards.length) * 100}%`, transform: "scaleY(0)" }}
                  />
                </div>
              </div>

              <p className="text-muted-foreground leading-relaxed">
                Get your restaurant live on OrbitDine in under 5 minutes.
                No technical skills required. No onboarding calls.
              </p>

              <div className="flex gap-2">
                {cards.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      currentIndexRef.current = i;
                      setCurrentIndex(i);
                    }}
                    className={`w-2.5 h-2.5 rounded-full transition-all duration-500 ${
                      i <= currentIndex ? "bg-accent" : "bg-border"
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Right: Interactive Cards */}
            <div ref={cardContainerRef} className="relative h-[460px]">
              {cards.map((card, i) => {
                const isActive = i === currentIndex;

                return (
                  <div
                    key={card.id}
                    className="sticky-card absolute inset-0 rounded-2xl border border-border/60 overflow-hidden card-gradient flex flex-col justify-between"
                    style={{
                      opacity: isActive ? 1 : 0,
                      scale: isActive ? 1 : 0.92,
                      zIndex: cards.length - i,
                      transform: isActive ? "translateY(0) rotate(0deg)" : `translateY(${(i > currentIndex ? 1 : -1) * 15}px)`,
                      transition: "opacity 0.5s cubic-bezier(0.22, 1, 0.36, 1), scale 0.5s cubic-bezier(0.22, 1, 0.36, 1), transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)",
                    }}
                  >
                    <div>
                      <div className="relative">
                        <img
                          src={card.image}
                          alt={card.title}
                          className="w-full h-44 object-cover"
                          loading="lazy"
                        />
                        <span
                          className="absolute top-3 right-3 px-2.5 py-1 rounded-lg text-xs font-bold tracking-widest text-white shadow"
                          style={{ background: card.color }}
                        >
                          Step {card.id}
                        </span>
                      </div>
                      <div className="p-6 md:p-8">
                        <h3 className="text-2xl font-bold mb-3">{card.title}</h3>
                        <p className="text-muted-foreground leading-relaxed">{card.desc}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between px-6 md:px-8 pb-6">
                      <div className="flex items-center gap-2 text-sm text-accent font-medium">
                        <CheckCircle className="w-4 h-4" />
                        <span>Step {card.id} of {cards.length}</span>
                      </div>
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ background: card.color, opacity: isActive ? 1 : 0.35 }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
