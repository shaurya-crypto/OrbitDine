"use client";

import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, ShoppingBag, Clock, UserCircle } from "lucide-react";
import Dock, { type DockItemData } from "@/components/ui/Dock";

const baseItems = [
  { label: "Restaurants", href: "/c/home", Icon: LayoutDashboard },
  { label: "My Orders", href: "/c/orders", Icon: ShoppingBag },
  { label: "Order History", href: "/c/history", Icon: Clock },
  { label: "Profile", href: "/c/profile", Icon: UserCircle },
];

export function CustomerDock() {
  const router = useRouter();
  const pathname = usePathname();

  const items: DockItemData[] = baseItems.map(({ label, href, Icon }) => ({
    label,
    icon: <Icon />,
    onClick: () => router.push(href),
    className: pathname === href ? "dock-item--active" : undefined,
  }));

  return (
    <div className="fixed bottom-0 left-0 md:left-[260px] right-0 z-50 flex justify-center pointer-events-none">
      <div className="pointer-events-auto">
        <Dock items={items} magnification={64} baseItemSize={46} panelHeight={60} />
      </div>
    </div>
  );
}
