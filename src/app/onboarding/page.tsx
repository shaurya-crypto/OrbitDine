"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Orbit, Store, MapPin, Phone, Clock, ArrowRight, Loader2, Utensils, Check, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth-context";
import { restaurantService } from "@/services/restaurant.service";
import { staffService } from "@/services/staff.service";
import { menuService } from "@/services/menu.service";
import { LocationFetcher } from "@/components/ui/location-fetcher";
import ReflectiveCard from "@/components/ui/ReflectiveCard";
import toast from "react-hot-toast";

const cuisines = [
  "Italian", "Indian", "Chinese", "Japanese", "Mexican", "Thai",
  "American", "Mediterranean", "Korean", "French", "Vietnamese", "Continental",
  "Seafood", "BBQ", "Vegan", "Bakery", "Cafe", "Desserts",
];

const SEED_MENU = [
  { name: "Grilled Salmon", category_name: "Main Course", price: 25, image: "🐟", description: "Fresh Atlantic salmon with herbs" },
  { name: "Truffle Pasta", category_name: "Main Course", price: 25, image: "🍝", description: "Handmade pasta with black truffle" },
  { name: "Caesar Salad", category_name: "Appetizers", price: 13, image: "🥗", description: "Classic Caesar with parmesan crisps" },
  { name: "Wagyu Burger", category_name: "Main Course", price: 30, image: "🍔", description: "Premium wagyu beef patty" },
  { name: "Margherita Pizza", category_name: "Main Course", price: 20, image: "🍕", description: "Wood-fired with fresh mozzarella" },
  { name: "Tom Yum Soup", category_name: "Appetizers", price: 15, image: "🍜", description: "Thai spicy and sour soup" },
  { name: "Tiramisu", category_name: "Desserts", price: 15, image: "🍰", description: "Classic Italian coffee dessert" },
  { name: "Mojito", category_name: "Beverages", price: 15, image: "🍹", description: "Fresh mint and lime cocktail" },
  { name: "Espresso", category_name: "Beverages", price: 5, image: "☕", description: "Double shot espresso" },
  { name: "Garlic Bread", category_name: "Sides", price: 8, image: "🍞", description: "Toasted with garlic butter" },
  { name: "Creme Brulee", category_name: "Desserts", price: 12, image: "🍮", description: "Vanilla custard with caramelized sugar" },
  { name: "Fresh Lemonade", category_name: "Beverages", price: 7, image: "🍋", description: "House-made with fresh lemons" },
];

const SEED_STAFF = [
  { name: "Alex Rivera", role: "Head Chef", shift: "10AM - 6PM", phone: "+1 234 567 8901", email: "alex@restaurant.com" },
  { name: "Maria Santos", role: "Sous Chef", shift: "10AM - 6PM", phone: "+1 234 567 8902", email: "maria@restaurant.com" },
  { name: "Sarah Chen", role: "Server", shift: "11AM - 7PM", phone: "+1 234 567 8904", email: "sarah@restaurant.com" },
];

export default function OnboardingPage() {
  const router = useRouter();
  const { user, setUser } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const [name, setName] = useState(user?.restaurantName || "");
  const [ownerName, setOwnerName] = useState(user?.name || "");
  const [selectedCuisines, setSelectedCuisines] = useState<string[]>([]);
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [latitude, setLatitude] = useState(0);
  const [longitude, setLongitude] = useState(0);
  const [phone, setPhone] = useState("");
  const [hours, setHours] = useState("10:00 AM - 10:00 PM");
  const [description, setDescription] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleMapConfirm = (data: { address: string; city: string; latitude: number; longitude: number }) => {
    if (data.address) setAddress(data.address);
    if (data.city) setCity(data.city);
    setLatitude(data.latitude);
    setLongitude(data.longitude);
    setErrors((p) => ({ ...p, address: "", city: "" }));
  };

  const toggleCuisine = (c: string) => {
    setSelectedCuisines((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]
    );
    setErrors((p) => ({ ...p, cuisines: "" }));
  };

  const validateStep1 = () => {
    const e: Record<string, string> = {};
    if (!ownerName.trim()) e.ownerName = "Your name is required";
    if (!name.trim()) e.name = "Restaurant name is required";
    if (selectedCuisines.length === 0) e.cuisines = "Select at least one cuisine type";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const validateStep2 = () => {
    const e: Record<string, string> = {};
    if (!address.trim()) e.address = "Address is required";
    if (!city.trim()) e.city = "City is required";
    if (!phone.trim()) e.phone = "Phone number is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleComplete = async () => {
    if (!user?.uid) return;
    setLoading(true);

    try {
      const restaurant = await restaurantService.create({
        owner_uid: user.uid,
        name,
        cuisines: selectedCuisines,
        city,
        address,
        latitude,
        longitude,
        phone,
        hours,
        description: description || `Welcome to ${name} — ${selectedCuisines.join(", ")} cuisine`,
      });

      if (restaurant) {
        await Promise.all([
          ...SEED_MENU.map((item) => menuService.addItem({ restaurant_id: restaurant.id, ...item })),
          ...SEED_STAFF.map((s) => staffService.addStaffMember({ restaurant_id: restaurant.id, ...s })),
        ]);
        setUser({ ...user, name: ownerName, restaurantName: name, restaurantId: restaurant.id });
      }

      toast.success(`${name} is ready! Let's manage your restaurant.`);
      router.push("/dashboard");
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (field: string) =>
    cn(
      "w-full px-4 py-3 rounded-xl bg-white/[0.04] border text-sm outline-none transition-all duration-300 placeholder:text-muted-foreground/60",
      "focus:border-accent focus:bg-white/[0.06] focus:ring-2 focus:ring-accent/10",
      errors[field] ? "border-danger" : "border-white/10"
    );

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-12 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-accent/5 via-transparent to-transparent pointer-events-none" />
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-accent/5 rounded-full blur-[120px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative w-full max-w-lg"
      >
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-2xl gradient-accent flex items-center justify-center">
            <Orbit className="w-6 h-6 text-white" />
          </div>
        </div>

        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-3">
            <span className="px-2.5 py-1 rounded-full bg-accent/10 text-accent text-[10px] font-bold uppercase tracking-wider">
              Step {step} of 2
            </span>
          </div>
          <h1 className="text-3xl font-bold mb-2">
            {step === 1 ? "Set up your restaurant" : "Location & contact"}
          </h1>
          <p className="text-muted-foreground text-sm">
            {step === 1
              ? "Tell us about your restaurant so customers can find you"
              : "Pin your restaurant on the map and add contact details"}
          </p>
        </div>

        <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] backdrop-blur-sm p-8">
          {step === 1 && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-5"
            >
              <div>
                <label className="text-xs font-medium text-muted-foreground/80 mb-2 block uppercase tracking-wider">Your Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input value={ownerName} onChange={(e) => setOwnerName(e.target.value)} placeholder="John Doe" className={cn(inputClass("ownerName"), "pl-10")} />
                </div>
                {errors.ownerName && <p className="text-[11px] text-danger mt-1.5">{errors.ownerName}</p>}
              </div>

              <div>
                <label className="text-xs font-medium text-muted-foreground/80 mb-2 block uppercase tracking-wider">Restaurant Name</label>
                <div className="relative">
                  <Store className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input value={name} onChange={(e) => { setName(e.target.value); setErrors((p) => ({ ...p, name: "" })); }} placeholder="The Golden Fork" className={cn(inputClass("name"), "pl-10")} />
                </div>
                {errors.name && <p className="text-[11px] text-danger mt-1.5">{errors.name}</p>}
              </div>

              <div>
                <label className="text-xs font-medium text-muted-foreground/80 mb-2 block uppercase tracking-wider">
                  Cuisine Types <span className="text-muted-foreground/50 normal-case">(select one or more)</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {cuisines.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => toggleCuisine(c)}
                      className={cn(
                        "px-3 py-2 rounded-xl text-xs font-medium border transition-all duration-200",
                        selectedCuisines.includes(c)
                          ? "border-accent/40 bg-accent/10 text-accent"
                          : "border-white/[0.06] bg-white/[0.02] text-muted-foreground hover:border-white/15"
                      )}
                    >
                      {selectedCuisines.includes(c) && <Check className="w-3 h-3 inline mr-1" />}
                      {c}
                    </button>
                  ))}
                </div>
                {selectedCuisines.length > 0 && (
                  <p className="text-[11px] text-accent mt-2">{selectedCuisines.length} selected</p>
                )}
                {errors.cuisines && <p className="text-[11px] text-danger mt-1.5">{errors.cuisines}</p>}
              </div>

              <div>
                <label className="text-xs font-medium text-muted-foreground/80 mb-2 block uppercase tracking-wider">Short Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="A brief tagline about your restaurant..."
                  rows={2}
                  className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-sm outline-none transition-all duration-300 placeholder:text-muted-foreground/60 focus:border-accent focus:bg-white/[0.06] focus:ring-2 focus:ring-accent/10 resize-none"
                />
              </div>

              <button
                onClick={() => { if (validateStep1()) setStep(2); }}
                className="w-full py-3.5 rounded-xl gradient-accent text-white text-sm font-semibold hover:shadow-lg hover:shadow-accent/20 transition-all duration-300 flex items-center justify-center gap-2 active:scale-[0.98]"
              >
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-5"
            >
              <div>
                <label className="text-xs font-medium text-muted-foreground/80 mb-2 block uppercase tracking-wider">Restaurant Location</label>
                <LocationFetcher onConfirm={handleMapConfirm} />
              </div>

              <div className="relative flex items-center justify-center">
                <div className="w-full border-t border-white/10" />
                <span className="px-3 text-xs text-muted-foreground/60 bg-white/[0.02]">or edit details</span>
                <div className="w-full border-t border-white/10" />
              </div>

              <div>
                <label className="text-xs font-medium text-muted-foreground/80 mb-2 block uppercase tracking-wider">Street Address</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    value={address}
                    onChange={(e) => { setAddress(e.target.value); setErrors((p) => ({ ...p, address: "" })); }}
                    placeholder="123 Main Street"
                    className={cn(inputClass("address"), "pl-10")}
                  />
                </div>
                {errors.address && <p className="text-[11px] text-danger mt-1.5">{errors.address}</p>}
              </div>

              <div>
                <label className="text-xs font-medium text-muted-foreground/80 mb-2 block uppercase tracking-wider">City</label>
                <input value={city} onChange={(e) => { setCity(e.target.value); setErrors((p) => ({ ...p, city: "" })); }} placeholder="Mumbai" className={inputClass("city")} />
                {errors.city && <p className="text-[11px] text-danger mt-1.5">{errors.city}</p>}
              </div>

              <div>
                <label className="text-xs font-medium text-muted-foreground/80 mb-2 block uppercase tracking-wider">Phone Number</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input value={phone} onChange={(e) => { setPhone(e.target.value); setErrors((p) => ({ ...p, phone: "" })); }} placeholder="+91 98765 43210" className={cn(inputClass("phone"), "pl-10")} />
                </div>
                {errors.phone && <p className="text-[11px] text-danger mt-1.5">{errors.phone}</p>}
              </div>

              <div>
                <label className="text-xs font-medium text-muted-foreground/80 mb-2 block uppercase tracking-wider">Opening Hours</label>
                <div className="relative">
                  <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input value={hours} onChange={(e) => setHours(e.target.value)} placeholder="10:00 AM - 10:00 PM" className={cn(inputClass("hours"), "pl-10")} />
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setStep(1)}
                  className="flex-1 py-3.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm font-semibold text-muted-foreground hover:text-foreground hover:border-white/15 transition-all duration-300 active:scale-[0.98]"
                >
                  Back
                </button>
                <button
                  onClick={handleComplete}
                  disabled={loading}
                  className="flex-[2] py-3.5 rounded-xl gradient-accent text-white text-sm font-semibold hover:shadow-lg hover:shadow-accent/20 transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50 active:scale-[0.98]"
                >
                  {loading ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> Setting up...</>
                  ) : (
                    <><Utensils className="w-4 h-4" /> Launch Restaurant</>
                  )}
                </button>
              </div>
            </motion.div>
          )}
        </div>

        <div className="mt-8 rounded-2xl border border-white/[0.06] bg-white/[0.02] backdrop-blur-sm p-8 flex flex-col items-center">
          <h3 className="text-sm font-semibold mb-1">Your Membership Card Preview</h3>
          <p className="text-xs text-muted-foreground/60 mb-6">Updates live as you type your name</p>
          <ReflectiveCard
            name={ownerName || "Your Name"}
            role={name || "Your Restaurant"}
            idNumber="ORBIT-2026-0001"
            color="#ffffff"
            overlayColor="rgba(255, 122, 0, 0.14)"
          />
        </div>

        <p className="text-center mt-6 text-sm text-muted-foreground/60">
          You can always change these details later in Settings
        </p>
      </motion.div>
    </div>
  );
}
