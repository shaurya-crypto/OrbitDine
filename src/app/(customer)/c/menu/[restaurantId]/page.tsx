"use client";

import { motion } from "framer-motion";
import { useState, useMemo, useEffect } from "react";
import { Search, ShoppingCart, ArrowLeft, Star, MapPin, Clock, Plus, Minus } from "lucide-react";
import { formatCurrency, cn } from "@/lib/utils";
import { restaurantService } from "@/services/restaurant.service";
import { menuService } from "@/services/menu.service";
import { orderService } from "@/services/order.service";
import { useAuth } from "@/lib/auth-context";
import type { DbRestaurant, DbMenuItem } from "@/types/database";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";

export default function CustomerRestaurantMenuPage() {
  const params = useParams();
  const router = useRouter();
  const restaurantId = params.restaurantId as string;
  const { user } = useAuth();

  const [restaurant, setRestaurant] = useState<DbRestaurant | null>(null);
  const [items, setItems] = useState<DbMenuItem[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [cart, setCart] = useState<{ item: DbMenuItem; qty: number }[]>([]);
  const [mounted, setMounted] = useState(false);
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Try slug first, then fall back to ID
    restaurantService.getBySlug(restaurantId).then((r) => {
      if (r) {
        setRestaurant(r);
        menuService.getItems(r.id).then((all) => setItems(all.filter((i) => i.available)));
      } else {
        restaurantService.getById(restaurantId).then((r2) => {
          if (r2) {
            setRestaurant(r2);
            menuService.getItems(r2.id).then((all) => setItems(all.filter((i) => i.available)));
          }
        });
      }
    });
  }, [restaurantId]);

  const categories = useMemo(() => {
    const cats = [...new Set(items.map((i) => i.category_name))];
    return ["All", ...cats];
  }, [items]);

  const filtered = useMemo(() => {
    return items
      .filter((i) => (category === "All" ? true : i.category_name === category))
      .filter((i) => i.name.toLowerCase().includes(search.toLowerCase()));
  }, [search, category, items]);

  const addToCart = (item: DbMenuItem) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.item.id === item.id);
      if (existing) {
        return prev.map((c) => (c.item.id === item.id ? { ...c, qty: c.qty + 1 } : c));
      }
      return [...prev, { item, qty: 1 }];
    });
    toast.success(`${item.name} added to cart`);
  };

  const updateQty = (itemId: string, delta: number) => {
    setCart((prev) => {
      const updated = prev
        .map((c) => (c.item.id === itemId ? { ...c, qty: c.qty + delta } : c))
        .filter((c) => c.qty > 0);
      return updated;
    });
  };

  const cartTotal = cart.reduce((a, c) => a + c.item.price * c.qty, 0);
  const cartCount = cart.reduce((a, c) => a + c.qty, 0);
  const getItemQty = (itemId: string) => cart.find((c) => c.item.id === itemId)?.qty || 0;

  const placeOrder = async () => {
    if (!user?.uid || cart.length === 0) {
      toast.error("Please log in to place an order");
      return;
    }
    setPlacing(true);
    try {
      const order = await orderService.placeOrder({
        restaurant_id: restaurantId,
        customer_uid: user.uid,
        customer_name: user.name,
        total: cartTotal,
        items: cart.map((c) => ({
          name: c.item.name,
          qty: c.qty,
          price: c.item.price,
          menu_item_id: c.item.id,
        })),
      });
      if (order) {
        toast.success(`Order placed at ${restaurant?.name}!`);
        setCart([]);
        router.push("/c/orders");
      } else {
        toast.error("Failed to place order. Try again.");
      }
    } catch {
      toast.error("Something went wrong.");
    } finally {
      setPlacing(false);
    }
  };

  if (!mounted) return null;

  if (!restaurant) {
    return (
      <div className="text-center py-20">
        <h3 className="text-lg font-semibold mb-2">Restaurant not found</h3>
        <p className="text-sm text-muted-foreground mb-4">This restaurant may have been removed.</p>
        <Link href="/c/home" className="text-sm text-accent hover:text-accent-hover transition-colors">Browse restaurants</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Link href="/c/home" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4">
          <ArrowLeft className="w-4 h-4" /> All Restaurants
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-start gap-4"
        >
          {restaurant.logo_url ? (
            <img src={restaurant.logo_url} alt={restaurant.name} className="w-16 h-16 rounded-2xl object-cover flex-shrink-0" />
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-accent-muted flex items-center justify-center text-3xl flex-shrink-0">
              🍽️
            </div>
          )}
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold">{restaurant.name}</h2>
              <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-warning/10 text-warning text-[10px] font-bold">
                <Star className="w-3 h-3 fill-warning" /> {restaurant.rating}
              </div>
            </div>
            <p className="text-sm text-muted-foreground mt-0.5">{restaurant.cuisines.join(", ")} • {restaurant.description}</p>
            <div className="flex items-center gap-4 mt-2">
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <MapPin className="w-3 h-3" /> {restaurant.city} • {restaurant.address}
              </span>
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Clock className="w-3 h-3" /> {restaurant.hours}
              </span>
            </div>
          </div>
        </motion.div>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search dishes..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-card border border-border text-sm outline-none focus:border-accent transition-colors placeholder:text-muted-foreground"
        />
      </div>

      <div className="flex gap-2 flex-wrap">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={cn(
              "px-4 py-2 rounded-xl text-xs font-medium transition-all",
              category === cat ? "bg-accent text-white" : "bg-card border border-border text-muted-foreground hover:text-foreground"
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-muted-foreground text-sm">No dishes found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((item, i) => {
            const qty = getItemQty(item.id);
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="card-gradient rounded-2xl border border-border p-4 hover:border-border-hover transition-all group"
              >
                <div className="w-full aspect-square rounded-xl overflow-hidden bg-white/[0.03] mb-4 group-hover:scale-105 transition-transform">
                  {item.image_url ? (
                    <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-5xl text-muted-foreground/30">🍽️</div>
                  )}
                </div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <h3 className="text-sm font-semibold">{item.name}</h3>
                    <p className="text-xs text-muted-foreground">{item.category_name}</p>
                  </div>
                  <span className="text-lg font-bold whitespace-nowrap">{formatCurrency(item.price)}</span>
                </div>
                <p className="text-xs text-muted-foreground mb-4 line-clamp-2">{item.description}</p>

                {qty === 0 ? (
                  <button
                    onClick={() => addToCart(item)}
                    className="w-full py-2.5 rounded-xl bg-accent/10 text-accent text-xs font-semibold hover:bg-accent hover:text-white transition-all"
                  >
                    Add to Cart
                  </button>
                ) : (
                  <div className="flex items-center justify-center gap-3 py-1.5 rounded-xl bg-accent/10">
                    <button onClick={() => updateQty(item.id, -1)} className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center text-white">
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-sm font-bold text-accent">{qty}</span>
                    <button onClick={() => updateQty(item.id, 1)} className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center text-white">
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      )}

      {cartCount > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50"
        >
          <div className="flex items-center gap-4 px-6 py-4 rounded-2xl bg-card border border-border shadow-2xl backdrop-blur-sm">
            <div>
              <p className="text-sm font-semibold">{cartCount} items</p>
              <p className="text-xs text-muted-foreground">{formatCurrency(cartTotal)}</p>
            </div>
            <button
              onClick={placeOrder}
              disabled={placing}
              className="px-5 py-2.5 rounded-xl gradient-accent text-white text-sm font-semibold hover:opacity-90 transition-all disabled:opacity-50"
            >
              {placing ? "Placing..." : "Place Order"}
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
