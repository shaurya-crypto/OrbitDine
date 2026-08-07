"use client";

import { CommandPalette } from "@/components/ui/command-palette";
import { useTheme } from "@/lib/theme-context";
import {
  Bell,
  Search,
  LayoutDashboard,
  ChefHat,
  UtensilsCrossed,
  Users,
  UserCircle,
  Settings,
  Sun,
  Moon,
  Menu,
} from "lucide-react";

const commandItems = [
  { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard className="w-4 h-4" />, section: "Pages", href: "/dashboard" },
  { id: "kitchen", label: "Kitchen Display", icon: <ChefHat className="w-4 h-4" />, section: "Pages", href: "/kitchen" },
  { id: "menu", label: "Menu Management", icon: <UtensilsCrossed className="w-4 h-4" />, section: "Pages", href: "/menu" },
  { id: "staff", label: "Staff", icon: <Users className="w-4 h-4" />, section: "Pages", href: "/staff" },
  { id: "customers", label: "Customers", icon: <UserCircle className="w-4 h-4" />, section: "Pages", href: "/customers" },
  { id: "settings", label: "Settings", icon: <Settings className="w-4 h-4" />, section: "Pages", href: "/settings" },
];

export function Topbar({ title, onMenuClick }: { title: string; onMenuClick?: () => void }) {
  const { theme, toggle } = useTheme();

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-16 px-6 border-b border-border bg-background/80 backdrop-blur-xl">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="w-10 h-10 rounded-xl bg-card border border-border flex items-center justify-center hover:border-border-hover transition-colors md:hidden"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5 text-muted-foreground" />
        </button>
        <h1 className="text-lg font-semibold">{title}</h1>
      </div>
      <div className="flex items-center gap-3">
        <CommandPalette items={commandItems} />
        <button
          onClick={toggle}
          className="w-10 h-10 rounded-xl bg-card border border-border flex items-center justify-center hover:border-border-hover transition-colors"
          title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        >
          {theme === "dark" ? <Sun className="w-4 h-4 text-muted-foreground" /> : <Moon className="w-4 h-4 text-muted-foreground" />}
        </button>
        <button className="relative w-10 h-10 rounded-xl bg-card border border-border flex items-center justify-center hover:border-border-hover transition-colors">
          <Bell className="w-4.5 h-4.5 text-muted-foreground" />
          <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-danger rounded-full text-[10px] font-bold text-white flex items-center justify-center">
            3
          </span>
        </button>
      </div>
    </header>
  );
}
