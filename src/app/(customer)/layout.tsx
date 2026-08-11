"use client";

import { useState } from "react";
import { CustomerSidebar } from "@/components/layout/customer-sidebar";
import { CustomerDock } from "@/components/layout/customer-dock";
import { Topbar } from "@/components/layout/topbar";
import { HydrationSafe } from "@/components/ui/hydration-safe";

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <HydrationSafe>
        <CustomerSidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      </HydrationSafe>
      <div className="ml-0 md:ml-[260px] transition-all duration-300">
        <HydrationSafe>
          <Topbar title="OrbitDine" onMenuClick={() => setMobileOpen(true)} />
        </HydrationSafe>
        <main className="p-6 pb-32">{children}</main>
      </div>
      <HydrationSafe>
        <CustomerDock />
      </HydrationSafe>
    </div>
  );
}
