"use client";

import { motion } from "framer-motion";
import { useState, useEffect, useMemo } from "react";
import { Search, Star, ArrowRight, MapPin, Clock, Utensils, MapPinned, X } from "lucide-react";
import { formatCurrency, cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth-context";
import { restaurantService } from "@/services/restaurant.service";
import type { DbRestaurant } from "@/types/database";
import Link from "next/link";

const popularCities = [
  { name: "Delhi", emoji: "🕌" },
  { name: "Mumbai", emoji: "🌊" },
  { name: "Bangalore", emoji: "🌿" },
  { name: "Hyderabad", emoji: "🏰" },
  { name: "Pune", emoji: "⛰️" },
  { name: "Chennai", emoji: "🛕" },
  { name: "Kolkata", emoji: "🌉" },
  { name: "Ahmedabad", emoji: "🏙️" },
  { name: "Jaipur", emoji: "🏰" },
  { name: "Chandigarh", emoji: "🌳" },
];

export default function CustomerHomePage() {
  const [greeting, setGreeting] = useState("");
  const [mounted, setMounted] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  const [selectedCuisine, setSelectedCuisine] = useState<string | null>(null);
  const [restaurants, setRestaurants] = useState<DbRestaurant[]>([]);
  const [allCities, setAllCities] = useState<string[]>([]);
  const [allCuisines, setAllCuisines] = useState<string[]>([]);
  const { user } = useAuth();

  const firstName = user?.name?.split(" ")[0] || "Customer";

  useEffect(() => {
    setMounted(true);
    restaurantService.getAll().then(setRestaurants);
    restaurantService.getAllCities().then(setAllCities);
    restaurantService.getAllCuisines().then(setAllCuisines);
    const h = new Date().getHours();
    if (h < 12) setGreeting("Good morning");
    else if (h < 17) setGreeting("Good afternoon");
    else setGreeting("Good evening");
  }, []);

  const filtered = useMemo(() => {
    return restaurants
      .filter((r) => {
        const matchesSearch =
          r.name.toLowerCase().includes(search.toLowerCase()) ||
          r.cuisines.some((c) => c.toLowerCase().includes(search.toLowerCase())) ||
          r.city.toLowerCase().includes(search.toLowerCase());
        const matchesCity = !selectedCity || r.city.toLowerCase() === selectedCity.toLowerCase();
        const matchesCuisine = !selectedCuisine || r.cuisines.some((c) => c.toLowerCase() === selectedCuisine.toLowerCase());
        return matchesSearch && matchesCity && matchesCuisine;
      });
  }, [search, selectedCity, selectedCuisine, restaurants]);

  const displayCities = useMemo(() => {
    const merged = new Set([...popularCities.map((c) => c.name), ...allCities]);
    return [...merged].sort();
  }, [allCities]);

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl gradient-accent p-8 text-white"
      >
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-white blur-[60px]" />
          <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full bg-white blur-[50px]" />
        </div>
        <div className="relative z-10">
          <p className="text-white/80 text-sm mb-2">{mounted ? greeting : "Hello"}, {firstName}!</p>
          <h1 className="text-3xl font-bold mb-2">Discover Restaurants Near You</h1>
          <p className="text-white/80 text-sm mb-6 max-w-md">
            Find the best restaurants in your city. Browse menus, read reviews, and order your favorite dishes.
          </p>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="relative max-w-xl"
      >
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search restaurants, cuisines..."
          className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-card border border-border text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-all placeholder:text-muted-foreground/60"
        />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="space-y-3"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold flex items-center gap-2">
            <MapPinned className="w-4 h-4 text-accent" />
            Select Your City
          </h3>
          {selectedCity && (
            <button
              onClick={() => setSelectedCity(null)}
              className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="w-3 h-3" /> Clear
            </button>
          )}
        </div>

        <div className="flex gap-2 flex-wrap">
          {displayCities.map((city) => {
            const isRegistered = allCities.includes(city);
            const popular = popularCities.find((c) => c.name === city);
            return (
              <button
                key={city}
                onClick={() => setSelectedCity(selectedCity === city ? null : city)}
                disabled={!isRegistered}
                className={cn(
                  "flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium border transition-all duration-200",
                  selectedCity === city
                    ? "border-accent/40 bg-accent/10 text-accent"
                    : isRegistered
                    ? "border-white/[0.06] bg-white/[0.02] text-muted-foreground hover:border-white/15 hover:text-foreground cursor-pointer"
                    : "border-white/[0.03] bg-white/[0.01] text-muted-foreground/40 cursor-not-allowed"
                )}
              >
                {popular?.emoji && <span className="text-sm">{popular.emoji}</span>}
                {city}
                {!isRegistered && <span className="text-[9px] opacity-50">(coming)</span>}
              </button>
            );
          })}
        </div>
      </motion.div>

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">
            {selectedCity ? `Restaurants in ${selectedCity}` : "All Restaurants"}
          </h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            {filtered.length} restaurant{filtered.length !== 1 ? "s" : ""} found
          </p>
        </div>
      </div>

      {filtered.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-20"
        >
          <div className="w-16 h-16 rounded-2xl bg-accent-muted flex items-center justify-center mx-auto mb-4">
            <Utensils className="w-8 h-8 text-accent" />
          </div>
          <h3 className="text-lg font-semibold mb-2">
            {restaurants.length === 0
              ? "No restaurants yet"
              : selectedCity
              ? `No restaurants in ${selectedCity} yet`
              : "No restaurants found"}
          </h3>
          <p className="text-sm text-muted-foreground max-w-sm mx-auto">
            {restaurants.length === 0
              ? "Restaurants will appear here once they join OrbitDine. Check back soon!"
              : selectedCity
              ? "Try selecting a different city or clear the filter."
              : "Try a different search term."}
          </p>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((restaurant, i) => (
            <motion.div
              key={restaurant.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.08 }}
            >
              <Link
                href={`/c/menu/${restaurant.slug || restaurant.id}`}
                className="block card-gradient rounded-2xl border border-border overflow-hidden hover:border-border-hover hover:shadow-lg hover:shadow-accent/5 transition-all duration-300 group"
              >
                <div className="h-40 relative overflow-hidden">
                  {restaurant.cover_url ? (
                    <img src={restaurant.cover_url} alt={restaurant.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-accent/20 via-accent/5 to-transparent flex items-center justify-center">
                      {restaurant.logo_url ? (
                        <img src={restaurant.logo_url} alt={restaurant.name} className="w-16 h-16 rounded-2xl object-cover" />
                      ) : (
                        <Utensils className="w-10 h-10 text-accent/40" />
                      )}
                    </div>
                  )}
                  <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/30 backdrop-blur-sm text-white text-[10px] font-bold flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {restaurant.city}
                  </div>
                  <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/30 backdrop-blur-sm text-white text-[10px] font-bold">
                    {restaurant.cuisines.join(", ")}
                  </div>
                </div>

                <div className="p-5">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="text-base font-bold group-hover:text-accent transition-colors">{restaurant.name}</h3>
                      <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{restaurant.description}</p>
                    </div>
                    <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-warning/10 text-warning text-[10px] font-bold flex-shrink-0">
                      <Star className="w-3 h-3 fill-warning" />
                      {restaurant.rating}
                    </div>
                  </div>

                  <div className="flex items-center gap-4 mt-3 pt-3 border-t border-border/50">
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="w-3 h-3" />
                      <span className="truncate max-w-[120px]">{restaurant.address}</span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      {restaurant.hours}
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-4">
                    <span className="text-xs text-muted-foreground">{restaurant.total_orders} orders</span>
                    <span className="text-xs font-semibold text-accent flex items-center gap-1 group-hover:gap-2 transition-all">
                      View Menu <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
