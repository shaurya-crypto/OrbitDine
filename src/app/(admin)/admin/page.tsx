"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Users as UsersIcon,
  Store,
  UserCircle,
  DollarSign,
  ShoppingCart,
  Shield,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/utils";
import { adminApi } from "@/lib/admin-api";
import toast from "react-hot-toast";

interface Stats {
  totalUsers: number;
  customers: number;
  restaurantOwners: number;
  admins: number;
  restaurants: number;
  orders: number;
  revenue: number;
}

export default function AdminOverviewPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi
      .stats()
      .then((d) => setStats(d.stats))
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  }, []);

  const cards = stats
    ? [
        { label: "Total Users", value: String(stats.totalUsers), icon: UsersIcon, color: "info" },
        { label: "Restaurants", value: String(stats.restaurants), icon: Store, color: "accent" },
        { label: "Restaurant Owners", value: String(stats.restaurantOwners), icon: Store, color: "accent" },
        { label: "Customers", value: String(stats.customers), icon: UserCircle, color: "success" },
        { label: "Admins", value: String(stats.admins), icon: Shield, color: "warning" },
        { label: "Total Orders", value: String(stats.orders), icon: ShoppingCart, color: "info" },
        { label: "Revenue", value: formatCurrency(stats.revenue), icon: DollarSign, color: "success" },
      ]
    : [];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="w-6 h-6 animate-spin text-accent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">System Overview</h2>
        <p className="text-sm text-muted-foreground mt-1">Master admin view across the entire OrbitDine platform</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
        {cards.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            className="card-gradient rounded-2xl border border-border p-5 flex items-center gap-4"
          >
            <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center", `bg-${stat.color}-muted`)}>
              <stat.icon className={cn("w-6 h-6", `text-${stat.color}`)} />
            </div>
            <div>
              <p className="text-2xl font-bold">{stat.value}</p>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="card-gradient rounded-2xl border border-border p-6"
      >
        <h3 className="text-lg font-bold mb-2">Manage the system</h3>
        <p className="text-sm text-muted-foreground mb-6">
          View and manage every account on the platform. Edit any user&apos;s details or delete accounts from the sections below.
        </p>
        <div className="grid md:grid-cols-3 gap-4">
          {[
            { href: "/admin/restaurants", label: "Manage Restaurants", desc: "All restaurant listings with owner info" },
            { href: "/admin/customers", label: "Manage Customers", desc: "All customer accounts on the platform" },
            { href: "/admin/users", label: "Manage All Users", desc: "Edit roles, names & delete any account" },
          ].map((c) => (
            <a
              key={c.href}
              href={c.href}
              className="group p-5 rounded-xl border border-border bg-white/[0.02] hover:border-accent/40 hover:bg-accent/5 transition-all duration-300"
            >
              <p className="font-semibold mb-1 group-hover:text-accent transition-colors">{c.label}</p>
              <p className="text-xs text-muted-foreground">{c.desc}</p>
            </a>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
