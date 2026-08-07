"use client";

import { useState, useEffect } from "react";
import { Navbar } from "@/components/landing/navbar";
import { HeroSection } from "@/components/landing/hero";
import { ProblemSection } from "@/components/landing/problems";
import { ConnectedEcosystem } from "@/components/landing/connected-ecosystem";
import { HowItWorksSection } from "@/components/landing/how-it-works";
import { FeatureSection } from "@/components/landing/features";
import { AdvantageSection } from "@/components/landing/advantages";
import { FoundersSection } from "@/components/landing/founders";
import { FaqSection } from "@/components/landing/faq";
import { PartnerSection } from "@/components/landing/partner";
import { FooterSection } from "@/components/landing/footer";
import Loader from "@/components/Loader";

export default function Home() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 3000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      {loading && <Loader />}
      <div className="min-h-screen bg-background">
        <Navbar />
        <main>
          <HeroSection />
          <ProblemSection />
          <ConnectedEcosystem />
          <HowItWorksSection />
          <FeatureSection />
          <AdvantageSection />
          <FoundersSection />
          <FaqSection />
          <PartnerSection />
        </main>
        <FooterSection />
      </div>
    </>
  );
}
