"use client";

import { useEffect, useRef, useState } from "react";
import { Handshake } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import StarBorder from "@/components/ui/StarBorder";
import PartnerWaitlistModal from "@/components/landing/PartnerWaitlistModal";

gsap.registerPlugin(ScrollTrigger);

export function PartnerSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (contentRef.current) {
        gsap.fromTo(
          contentRef.current,
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: sectionRef.current, start: "top 80%", toggleActions: "play none none none" } }
        );
      }
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <>
      <section ref={sectionRef} className="py-24 px-6 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-accent/3 rounded-full blur-[140px]" />
          <div
            className="absolute inset-0 opacity-[0.02]"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
              backgroundSize: "200px 200px",
            }}
          />
        </div>

        <div ref={contentRef} className="max-w-3xl mx-auto relative">
          <div className="rounded-3xl border border-border/50 p-10 md:p-14 card-gradient text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-40 h-40 bg-accent/5 rounded-full blur-[60px]" />
            <div className="absolute bottom-0 left-0 w-40 h-40 bg-info/5 rounded-full blur-[60px]" />

            <div className="relative">
              <p className="text-xs uppercase tracking-[.2em] mb-3" style={{ color: "#6B7280" }}>Partnership</p>
              <div className="w-16 h-16 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center mx-auto mb-6">
                <Handshake className="w-7 h-7 text-accent" />
              </div>
              <h2 className="text-3xl md:text-4xl font-bold mb-4">The OrbitDine Partner Program</h2>
              <p className="text-muted-foreground leading-relaxed max-w-xl mx-auto mb-8">
                Know a restaurant that could benefit from OrbitDine? We&apos;re building a partner program designed to reward you for helping us grow.
              </p>
              <p className="text-sm text-muted-foreground/70 max-w-lg mx-auto mb-8 leading-relaxed">
                When you successfully refer a new restaurant and they become an active subscriber, you&apos;ll earn benefits and rewards through our upcoming referral network. We handle the software, the servers, and the technical support&mdash;you just make the introduction.
              </p>
              <StarBorder color="#FF7A00" speed="6s" thickness={3} onClick={() => setModalOpen(true)}>
                Join Partner Waitlist
              </StarBorder>
            </div>
          </div>
        </div>
      </section>

      <PartnerWaitlistModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}
