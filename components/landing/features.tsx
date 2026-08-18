"use client";

import BubbleMenu from "@/components/ui/BubbleMenu";

export function FeatureSection() {
  const features = [
    {
      label: "Scan & Order",
      href: "#",
      ariaLabel: "Scan & Order",
      rotation: -8,
      hoverStyles: { bgColor: "#FF7A00", textColor: "#ffffff" },
    },
    {
      label: "Digital Menu",
      href: "#",
      ariaLabel: "Digital Menu",
      rotation: 8,
      hoverStyles: { bgColor: "#10b981", textColor: "#ffffff" },
    },
    {
      label: "Kitchen Display",
      href: "#",
      ariaLabel: "Kitchen Display",
      rotation: 8,
      hoverStyles: { bgColor: "#3b82f6", textColor: "#ffffff" },
    },
    {
      label: "Staff Operations",
      href: "#",
      ariaLabel: "Staff Operations",
      rotation: -8,
      hoverStyles: { bgColor: "#8b5cf6", textColor: "#ffffff" },
    },
    {
      label: "Analytics",
      href: "#",
      ariaLabel: "Analytics",
      rotation: 8,
      hoverStyles: { bgColor: "#f59e0b", textColor: "#ffffff" },
    },
    {
      label: "QR Payments",
      href: "#",
      ariaLabel: "QR Payments",
      rotation: -8,
      hoverStyles: { bgColor: "#ef4444", textColor: "#ffffff" },
    },
  ];

  return (
    <section id="features" className="py-32 px-6 relative overflow-hidden min-h-screen flex items-center justify-center">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-accent/5 rounded-full blur-[150px]" />
      </div>

      <div className="max-w-6xl mx-auto w-full">
        <div className="text-center mb-16">
          <p className="text-xs uppercase tracking-[.2em] mb-3 text-muted-foreground/60">Features</p>
          <h2 className="text-3xl md:text-5xl font-bold">
            Everything You Need.<br />
            <span className="gradient-text">Nothing You Don't.</span>
          </h2>
        </div>

        <div className="relative h-[70vh] min-h-[500px]">
          <BubbleMenu
            logo={<span style={{ fontWeight: 700, fontSize: "0.9rem" }}>OrbitDine</span>}
            items={features}
            menuAriaLabel="Toggle features"
            menuBg="rgba(20,20,20,0.8)"
            menuContentColor="#fafafa"
            useFixedPosition={false}
            animationEase="back.out(1.5)"
            animationDuration={0.5}
            staggerDelay={0.12}
          />
        </div>
      </div>
    </section>
  );
}
