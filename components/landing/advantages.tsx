"use client";

import { CreditCard, Lock, HeadphonesIcon, Wifi, Zap, Cpu } from "lucide-react";
import Carousel, { type CarouselItem } from "@/components/ui/Carousel";

const cards: CarouselItem[] = [
  {
    icon: <CreditCard className="carousel-icon" />,
    title: "No Hidden Fees",
    description: "Flat monthly subscription only. We never ask for any percentage of your orders or hidden fees.",
    id: 1,
  },
  {
    icon: <Lock className="carousel-icon" />,
    title: "Data Ownership",
    description: "All customer data, analytics, and insights belong to you. We never share your data.",
    id: 2,
  },
  {
    icon: <HeadphonesIcon className="carousel-icon" />,
    title: "Dedicated Support",
    description: "Email assistance, onboarding guidance, restaurant setup help, and technical troubleshooting.",
    id: 3,
  },
  {
    icon: <Wifi className="carousel-icon" />,
    title: "Offline Capability",
    description: "Manager dashboard works without internet. Queue actions locally, sync when back online.",
    id: 4,
  },
  {
    icon: <Zap className="carousel-icon" />,
    title: "Live in 3-4 Days",
    description: "Not months. Your restaurant goes live on OrbitDine within days of signing up.",
    id: 5,
  },
  {
    icon: <Cpu className="carousel-icon" />,
    title: "Modern Technology",
    description: "Built from the ground up with a modern tech stack. Fast, reliable, and scales with you.",
    id: 6,
  },
];

export function AdvantageSection() {
  return (
    <section className="py-32 px-6 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/3 w-[500px] h-[500px] bg-accent/5 rounded-full blur-[140px]" />
        <div className="absolute bottom-0 right-1/3 w-[400px] h-[400px] bg-info/5 rounded-full blur-[120px]" />
      </div>

      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <p className="text-xs uppercase tracking-[.2em] mb-3 text-muted-foreground/60">Why OrbitDine</p>
          <h2 className="text-3xl md:text-5xl font-bold">
            Built Different.<br />
            <span className="gradient-text">Built for Restaurants That Mean Business.</span>
          </h2>
        </div>

        <div className="flex justify-center">
          <Carousel
            items={cards}
            baseWidth={440}
            autoplay
            autoplayDelay={4000}
            pauseOnHover
            loop
          />
        </div>
      </div>
    </section>
  );
}
