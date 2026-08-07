"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { User, Mail, Phone, MapPin, Bell, Shield, Save, Camera, Star, CreditCard, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth, getInitials } from "@/lib/auth-context";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import ReflectiveCard from "@/components/ui/ReflectiveCard";

export default function CustomerProfilePage() {
  const router = useRouter();
  const { user, setUser, clearAuth } = useAuth();
  const [name, setName] = useState(user?.name || "Customer");
  const [email, setEmail] = useState(user?.email || "customer@email.com");
  const [phone, setPhone] = useState("+1 555 0001");
  const [address, setAddress] = useState("123 Main Street, Downtown");
  const [notifications, setNotifications] = useState(true);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 1000));
    setUser({ uid: user?.uid || "", name, email });
    localStorage.setItem("orbitdine-customer-profile", JSON.stringify({ name, email, phone, address, notifications }));
    toast.success("Profile updated");
    setSaving(false);
  };

  const handleLogout = () => {
    clearAuth();
    toast.success("Logged out successfully");
    router.push("/login");
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-2xl font-bold">My Profile</h2>
        <p className="text-sm text-muted-foreground mt-1">Manage your account settings</p>
      </div>

      {/* Avatar */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="card-gradient rounded-2xl border border-border p-6"
      >
        <div className="flex items-center gap-6">
          <div className="relative">
            <div className="w-20 h-20 rounded-2xl gradient-accent flex items-center justify-center text-white text-2xl font-bold">
              {name.split(" ").map((n) => n[0]).join("")}
            </div>
            <button className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-card border border-border flex items-center justify-center hover:bg-card-hover transition-colors">
              <Camera className="w-3.5 h-3.5" />
            </button>
          </div>
          <div>
            <h3 className="text-lg font-bold">{name}</h3>
            <p className="text-sm text-muted-foreground">Food Lover since 2024</p>
            <div className="flex items-center gap-1 mt-1">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star key={s} className={cn("w-3.5 h-3.5", s <= 4 ? "text-warning fill-warning" : "text-muted-foreground/30")} />
              ))}
              <span className="text-xs text-muted-foreground ml-1">4.0 avg rating given</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* OrbitDine Card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="card-gradient rounded-2xl border border-border p-6"
      >
        <h3 className="text-sm font-medium text-muted-foreground mb-4">My OrbitDine Card</h3>
        <div className="flex flex-col sm:flex-row items-center gap-8">
          <ReflectiveCard
            name={name || "Customer"}
            role="FOOD LOVER"
            idNumber={(email || "CUSTOMER").toUpperCase()}
            color="#ffffff"
            overlayColor="rgba(255, 122, 0, 0.14)"
          />
          <div className="space-y-3 text-center sm:text-left">
            <p className="text-lg font-bold">{name}</p>
            <p className="text-sm text-muted-foreground">{email}</p>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Your card updates live as you visit restaurants. Tap the camera button to make the card reflect your own camera.
            </p>
          </div>
        </div>
      </motion.div>

      {/* Personal Info */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card-gradient rounded-2xl border border-border p-6"
      >
        <h3 className="text-sm font-medium text-muted-foreground mb-4">Personal Information</h3>
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-muted-foreground/80 mb-2 block uppercase tracking-wider">Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-sm outline-none focus:border-accent transition-all"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground/80 mb-2 block uppercase tracking-wider">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-sm outline-none focus:border-accent transition-all"
                />
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-muted-foreground/80 mb-2 block uppercase tracking-wider">Phone</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-sm outline-none focus:border-accent transition-all"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground/80 mb-2 block uppercase tracking-wider">Address</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-sm outline-none focus:border-accent transition-all"
                />
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Preferences */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="card-gradient rounded-2xl border border-border p-6"
      >
        <h3 className="text-sm font-medium text-muted-foreground mb-4">Preferences</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between py-3 border-b border-border/50">
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Push Notifications</p>
                <p className="text-xs text-muted-foreground">Receive order updates</p>
              </div>
            </div>
            <button
              onClick={() => setNotifications(!notifications)}
              className={cn("w-11 h-6 rounded-full transition-all duration-300 relative", notifications ? "bg-accent" : "bg-muted/40")}
            >
              <div className={cn("w-5 h-5 rounded-full bg-white shadow-md absolute top-0.5 transition-all duration-300", notifications ? "left-5.5" : "left-0.5")} />
            </button>
          </div>
          <div className="flex items-center justify-between py-3">
            <div className="flex items-center gap-3">
              <Shield className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Two-Factor Auth</p>
                <p className="text-xs text-muted-foreground">Extra security layer</p>
              </div>
            </div>
            <button className="px-3 py-1.5 rounded-lg text-xs font-medium text-accent bg-accent-muted hover:bg-accent/20 transition-colors">
              Enable
            </button>
          </div>
        </div>
      </motion.div>

      {/* Saved Payment */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="card-gradient rounded-2xl border border-border p-6"
      >
        <h3 className="text-sm font-medium text-muted-foreground mb-4">Saved Payment</h3>
        <div className="flex items-center gap-4 p-4 rounded-xl bg-white/[0.03] border border-border">
          <div className="w-12 h-8 rounded-lg bg-accent/20 flex items-center justify-center">
            <CreditCard className="w-5 h-5 text-accent" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium">Visa ending in 4242</p>
            <p className="text-xs text-muted-foreground">Expires 12/2026</p>
          </div>
          <button className="text-xs text-accent hover:text-accent-hover transition-colors">Change</button>
        </div>
      </motion.div>

      {/* Actions */}
      <div className="flex items-center justify-between">
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-danger bg-danger-muted hover:bg-danger/20 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl gradient-accent text-white text-sm font-semibold hover:opacity-90 transition-all disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </div>
  );
}
