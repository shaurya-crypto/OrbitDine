import { Metadata } from "next";
import { Navbar } from "@/components/shared/Navbar";
import { PricingSection } from "@/components/landing/PricingSection";
import { FAQSection } from "@/components/landing/FAQSection";
import { Footer } from "@/components/shared/Footer";
import { SchemaMarkup } from "@/components/seo/SchemaMarkup";
import connectToDatabase from "@/lib/mongodb/db";
import Subscription from "@/models/Subscription";

export const metadata: Metadata = {
  title: "OrbitDine Pricing | Transparent Plans for Restaurants",
  description: "View OrbitDine's pricing plans. Affordable restaurant management software with zero hidden fees. Scale from a single cafe to a franchise.",
  alternates: { canonical: "/pricing" },
};

// Revalidate every 60 seconds or make it dynamic
export const revalidate = 60; 

async function getFoundingPartnerSpots() {
  try {
    await connectToDatabase();
    const count = await Subscription.countDocuments({ plan: "FOUNDING_PARTNER" });
    return Math.max(0, 10 - count);
  } catch (e) {
    console.error("Failed to fetch founding partner spots", e);
    return 10; // Fallback
  }
}

export default async function PricingPage() {
  const remainingSpots = await getFoundingPartnerSpots();

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "Is there a free trial?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes, OrbitDine offers a fully-featured free tier so you can test our QR ordering and KDS before committing."
        }
      },
      {
        "@type": "Question",
        "name": "Do I need custom hardware?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "No, OrbitDine has zero hardware lock-in. Our software runs on any iPad, Android tablet, or smartphone you already own."
        }
      }
    ]
  };

  return (
    <main className="min-h-screen bg-zinc-950 relative selection:bg-accent/30">
      <SchemaMarkup schema={faqSchema} />
      <Navbar />
      <div className="pt-24">
        <PricingSection remainingSpots={remainingSpots} />
        <FAQSection />
      </div>
      <Footer />
    </main>
  );
}
