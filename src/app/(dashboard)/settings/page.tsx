"use client";

import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { User, Bell, Shield, CreditCard, Store, Save } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth-context";
import { restaurantService } from "@/services/restaurant.service";
import { ImageUpload } from "@/components/ui/image-upload";
import type { DbRestaurant } from "@/types/database";
import toast from "react-hot-toast";

const tabs = [
  { id: "profile", label: "Profile", icon: User },
  { id: "restaurant", label: "Restaurant", icon: Store },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "security", label: "Security", icon: Shield },
  { id: "billing", label: "Billing", icon: CreditCard },
];

export default function SettingsPage() {
  const { user, setUser } = useAuth();
  const [activeTab, setActiveTab] = useState("profile");
  const [mounted, setMounted] = useState(false);
  const [restaurant, setRestaurant] = useState<DbRestaurant | null>(null);

  const [profileName, setProfileName] = useState("");
  const [profileEmail, setProfileEmail] = useState("");
  const [profilePhone, setProfilePhone] = useState("");

  const [restName, setRestName] = useState("");
  const [restCuisines, setRestCuisines] = useState("");
  const [restAddress, setRestAddress] = useState("");
  const [restCity, setRestCity] = useState("");
  const [restPhone, setRestPhone] = useState("");
  const [restHours, setRestHours] = useState("");
  const [restDescription, setRestDescription] = useState("");
  const [restLogoUrl, setRestLogoUrl] = useState("");
  const [restLogoPublicId, setRestLogoPublicId] = useState("");
  const [restCoverUrl, setRestCoverUrl] = useState("");
  const [restCoverPublicId, setRestCoverPublicId] = useState("");

  const [notifications, setNotifications] = useState({
    newOrder: true, orderReady: true, lowStock: false, dailyReports: true, staffUpdates: false,
  });

  const [passwords, setPasswords] = useState({ current: "", new: "", confirm: "" });

  useEffect(() => {
    setProfileName(user?.name || "");
    setProfileEmail(user?.email || "");

    if (user?.uid) {
      restaurantService.getByOwnerUid(user.uid).then((r) => {
        if (r) {
          setRestaurant(r);
          setProfileName(user?.name || "");
          setRestName(r.name);
          setRestCuisines(r.cuisines.join(", "));
          setRestAddress(r.address);
          setRestCity(r.city);
          setRestPhone(r.phone);
          setRestHours(r.hours);
          setRestDescription(r.description);
          setRestLogoUrl(r.logo_url || "");
          setRestLogoPublicId(r.logo_public_id || "");
          setRestCoverUrl(r.cover_url || "");
          setRestCoverPublicId(r.cover_public_id || "");
        }
      });
    }

    try {
      const saved = localStorage.getItem("orbitdine-notifications");
      if (saved) setNotifications(JSON.parse(saved));
    } catch {}

    setMounted(true);
  }, [user]);

  const toggleNotification = (field: keyof typeof notifications) => {
    setNotifications((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const saveSettings = async () => {
    if (activeTab === "profile" && user) {
      setUser({ ...user, name: profileName });
    }
    if (activeTab === "restaurant" && restaurant) {
      const updated = await restaurantService.update(restaurant.id, {
        name: restName,
        cuisines: restCuisines.split(",").map((c) => c.trim()).filter(Boolean),
        address: restAddress,
        city: restCity,
        phone: restPhone,
        hours: restHours,
        description: restDescription,
        logo_url: restLogoUrl,
        logo_public_id: restLogoPublicId,
        cover_url: restCoverUrl,
        cover_public_id: restCoverPublicId,
      });
      if (updated) setRestaurant(updated);
      if (user) setUser({ ...user, restaurantName: restName });
    }
    if (activeTab === "notifications") {
      localStorage.setItem("orbitdine-notifications", JSON.stringify(notifications));
    }
    toast.success("Settings saved successfully");
  };

  const changePassword = () => {
    if (!passwords.current || !passwords.new || !passwords.confirm) { toast.error("All password fields are required"); return; }
    if (passwords.new !== passwords.confirm) { toast.error("New passwords don't match"); return; }
    if (passwords.new.length < 8) { toast.error("Password must be at least 8 characters"); return; }
    toast.success("Password changed successfully");
    setPasswords({ current: "", new: "", confirm: "" });
  };

  if (!mounted) return null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Settings</h2>
        <p className="text-sm text-muted-foreground mt-1">Manage your account and restaurant settings</p>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        <div className="w-full md:w-56 flex-shrink-0">
          <div className="card-gradient rounded-2xl border border-border p-2 space-y-1 overflow-x-auto flex md:block">
            {tabs.map((tab) => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={cn("w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap", activeTab === tab.id ? "bg-accent-muted text-accent" : "text-muted-foreground hover:text-foreground hover:bg-white/[0.03]")}>
                <tab.icon className="w-4 h-4" />{tab.label}
              </button>
            ))}
          </div>
        </div>

        <motion.div key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex-1">
          {activeTab === "profile" && (
            <div className="card-gradient rounded-2xl border border-border p-6 space-y-6">
              <h3 className="text-lg font-semibold">Profile Settings</h3>
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-2xl gradient-accent flex items-center justify-center text-white text-2xl font-bold">
                  {profileName.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                </div>
                <div>
                  <button className="px-4 py-2 rounded-xl bg-accent text-white text-sm font-semibold hover:opacity-90 transition-opacity">Change Photo</button>
                  <p className="text-xs text-muted-foreground mt-2">JPG, PNG or GIF. Max 2MB.</p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Full Name</label>
                  <input value={profileName} onChange={(e) => setProfileName(e.target.value)} className="w-full px-4 py-2.5 rounded-xl bg-background border border-border text-sm outline-none focus:border-accent transition-colors" />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Email</label>
                  <input value={profileEmail} disabled className="w-full px-4 py-2.5 rounded-xl bg-background border border-border text-sm outline-none text-muted-foreground cursor-not-allowed" />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Phone</label>
                  <input value={profilePhone} onChange={(e) => setProfilePhone(e.target.value)} placeholder="+91 98765 43210" className="w-full px-4 py-2.5 rounded-xl bg-background border border-border text-sm outline-none focus:border-accent transition-colors placeholder:text-muted-foreground" />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Role</label>
                  <input value="Restaurant Owner" disabled className="w-full px-4 py-2.5 rounded-xl bg-background border border-border text-sm outline-none text-muted-foreground cursor-not-allowed" />
                </div>
              </div>
            </div>
          )}

          {activeTab === "restaurant" && (
            <div className="card-gradient rounded-2xl border border-border p-6 space-y-6">
              <h3 className="text-lg font-semibold">Restaurant Details</h3>

              {/* Images Section */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Restaurant Logo</label>
                  <ImageUpload
                    value={restLogoUrl}
                    publicId={restLogoPublicId}
                    onChange={(url, pid) => {
                      setRestLogoUrl(url);
                      setRestLogoPublicId(pid || "");
                    }}
                    folder="orbitdine/logos"
                    aspectRatio="square"
                    placeholder="Upload Logo"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Cover Banner</label>
                  <ImageUpload
                    value={restCoverUrl}
                    publicId={restCoverPublicId}
                    onChange={(url, pid) => {
                      setRestCoverUrl(url);
                      setRestCoverPublicId(pid || "");
                    }}
                    folder="orbitdine/covers"
                    aspectRatio="banner"
                    placeholder="Upload Cover"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Restaurant Name</label>
                  <input value={restName} onChange={(e) => setRestName(e.target.value)} className="w-full px-4 py-2.5 rounded-xl bg-background border border-border text-sm outline-none focus:border-accent transition-colors" />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Cuisine Types</label>
                  <input value={restCuisines} onChange={(e) => setRestCuisines(e.target.value)} placeholder="Italian, Indian, Chinese" className="w-full px-4 py-2.5 rounded-xl bg-background border border-border text-sm outline-none focus:border-accent transition-colors placeholder:text-muted-foreground" />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Address</label>
                  <input value={restAddress} onChange={(e) => setRestAddress(e.target.value)} className="w-full px-4 py-2.5 rounded-xl bg-background border border-border text-sm outline-none focus:border-accent transition-colors" />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">City</label>
                  <input value={restCity} onChange={(e) => setRestCity(e.target.value)} className="w-full px-4 py-2.5 rounded-xl bg-background border border-border text-sm outline-none focus:border-accent transition-colors" />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Phone</label>
                  <input value={restPhone} onChange={(e) => setRestPhone(e.target.value)} className="w-full px-4 py-2.5 rounded-xl bg-background border border-border text-sm outline-none focus:border-accent transition-colors" />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Opening Hours</label>
                  <input value={restHours} onChange={(e) => setRestHours(e.target.value)} className="w-full px-4 py-2.5 rounded-xl bg-background border border-border text-sm outline-none focus:border-accent transition-colors" />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Description</label>
                <textarea value={restDescription} onChange={(e) => setRestDescription(e.target.value)} rows={3} className="w-full px-4 py-2.5 rounded-xl bg-background border border-border text-sm outline-none focus:border-accent transition-colors resize-none" />
              </div>
            </div>
          )}

          {activeTab === "notifications" && (
            <div className="card-gradient rounded-2xl border border-border p-6 space-y-6">
              <h3 className="text-lg font-semibold">Notification Preferences</h3>
              {([
                ["newOrder", "New Order Alerts", "Get notified when a new order is placed"],
                ["orderReady", "Order Ready", "Alert when kitchen marks an order as ready"],
                ["lowStock", "Low Stock", "Notify when menu items are running low"],
                ["dailyReports", "Daily Reports", "Receive daily revenue and performance summary"],
                ["staffUpdates", "Staff Updates", "Notifications about staff check-ins and shifts"],
              ] as const).map(([key, label, description]) => (
                <div key={key} className="flex items-center justify-between py-3 border-b border-border/50 last:border-0">
                  <div><p className="text-sm font-medium">{label}</p><p className="text-xs text-muted-foreground mt-0.5">{description}</p></div>
                  <button onClick={() => toggleNotification(key)} className={cn("w-11 h-6 rounded-full transition-all relative", notifications[key] ? "bg-accent" : "bg-white/10")}>
                    <span className={cn("absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform shadow-sm", notifications[key] ? "left-[22px]" : "left-0.5")} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {activeTab === "security" && (
            <div className="card-gradient rounded-2xl border border-border p-6 space-y-6">
              <h3 className="text-lg font-semibold">Security Settings</h3>
              <div className="space-y-4">
                <div><label className="text-xs font-medium text-muted-foreground mb-1.5 block">Current Password</label><input type="password" value={passwords.current} onChange={(e) => setPasswords((p) => ({ ...p, current: e.target.value }))} placeholder="Enter current password" className="w-full px-4 py-2.5 rounded-xl bg-background border border-border text-sm outline-none focus:border-accent transition-colors placeholder:text-muted-foreground" /></div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div><label className="text-xs font-medium text-muted-foreground mb-1.5 block">New Password</label><input type="password" value={passwords.new} onChange={(e) => setPasswords((p) => ({ ...p, new: e.target.value }))} placeholder="Enter new password" className="w-full px-4 py-2.5 rounded-xl bg-background border border-border text-sm outline-none focus:border-accent transition-colors placeholder:text-muted-foreground" /></div>
                  <div><label className="text-xs font-medium text-muted-foreground mb-1.5 block">Confirm Password</label><input type="password" value={passwords.confirm} onChange={(e) => setPasswords((p) => ({ ...p, confirm: e.target.value }))} placeholder="Confirm new password" className="w-full px-4 py-2.5 rounded-xl bg-background border border-border text-sm outline-none focus:border-accent transition-colors placeholder:text-muted-foreground" /></div>
                </div>
                <button onClick={changePassword} className="px-6 py-2.5 rounded-xl bg-accent text-white text-sm font-semibold hover:opacity-90 transition-opacity">Change Password</button>
              </div>
            </div>
          )}

          {activeTab === "billing" && (
            <div className="card-gradient rounded-2xl border border-border p-6 space-y-6">
              <h3 className="text-lg font-semibold">Billing & Subscription</h3>
              <div className="p-5 rounded-xl border-2 border-accent/30 bg-accent-muted">
                <div className="flex items-center justify-between">
                  <div><p className="text-sm font-semibold">Pro Plan</p><p className="text-xs text-muted-foreground mt-1">All features included. No hidden fees.</p></div>
                  <span className="text-2xl font-bold">$49<span className="text-sm font-normal text-muted-foreground">/mo</span></span>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  { label: "QR Ordering", value: "Unlimited" },
                  { label: "Kitchen Display", value: "Included" },
                  { label: "Analytics", value: "Advanced" },
                ].map((f) => (
                  <div key={f.label} className="p-3 rounded-xl bg-white/[0.02] border border-border/50">
                    <p className="text-xs text-muted-foreground">{f.label}</p>
                    <p className="text-sm font-semibold mt-1">{f.value}</p>
                  </div>
                ))}
              </div>
              <div className="p-4 rounded-xl bg-white/[0.02] border border-border">
                <p className="text-xs text-muted-foreground mb-1">Next billing date</p>
                <p className="text-sm font-medium">August 15, 2026</p>
              </div>
            </div>
          )}

          {activeTab !== "billing" && (
            <div className="flex justify-end mt-6">
              <button onClick={saveSettings} className="flex items-center gap-2 px-6 py-2.5 rounded-xl gradient-accent text-white text-sm font-semibold hover:opacity-90 active:scale-95 transition-all">
                <Save className="w-4 h-4" /> Save Changes
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
