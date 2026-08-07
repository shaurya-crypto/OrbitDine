"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AdminSidebar } from "@/components/layout/admin-sidebar";
import { Topbar } from "@/components/layout/topbar";
import { HydrationSafe } from "@/components/ui/hydration-safe";
import { useAuth } from "@/lib/auth-context";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { role, loaded } = useAuth();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (loaded && role !== "admin") {
      router.replace("/login");
    }
  }, [loaded, role, router]);

  if (!loaded || role !== "admin") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-sm text-muted-foreground">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <HydrationSafe>
        <AdminSidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      </HydrationSafe>
      <div className="ml-0 md:ml-[260px] transition-all duration-300">
        <HydrationSafe>
          <Topbar title="Admin Console" onMenuClick={() => setMobileOpen(true)} />
        </HydrationSafe>
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}
