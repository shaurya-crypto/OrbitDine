"use client";

import { StatusBadge } from "@/components/ui/status-badge";
import { ImageUpload } from "@/components/ui/image-upload";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useMemo, useEffect } from "react";
import { Plus, Search, Pencil, Trash2, X, ArrowUpDown, Star } from "lucide-react";
import { formatCurrency, cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth-context";
import { menuService } from "@/services/menu.service";
import { restaurantService } from "@/services/restaurant.service";
import type { DbMenuItem, DbRestaurant } from "@/types/database";
import toast from "react-hot-toast";

const defaultCategories = ["Main Course", "Appetizers", "Beverages", "Desserts", "Sides"];

type SortKey = "name" | "price" | "orders" | "category_name";

export default function MenuPage() {
  const { user } = useAuth();
  const [restaurant, setRestaurant] = useState<DbRestaurant | null>(null);
  const [items, setItems] = useState<DbMenuItem[]>([]);
  const [dbCategories, setDbCategories] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<DbMenuItem | null>(null);
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const [formName, setFormName] = useState("");
  const [formCategory, setFormCategory] = useState("Main Course");
  const [formPrice, setFormPrice] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formImageUrl, setFormImageUrl] = useState("");
  const [formImagePublicId, setFormImagePublicId] = useState("");
  const [formVeg, setFormVeg] = useState(false);
  const [formFeatured, setFormFeatured] = useState(false);

  const categories = ["All", ...dbCategories];

  useEffect(() => {
    if (!user?.uid) return;
    restaurantService.getByOwnerUid(user.uid).then((r) => {
      if (r) {
        setRestaurant(r);
        menuService.getItems(r.id).then(setItems);
        menuService.getCategories(r.id).then((cats) => {
          const names = cats.map((c) => c.name);
          setDbCategories(names.length > 0 ? names : defaultCategories);
        });
      }
    });
  }, [user?.uid]);

  const filtered = useMemo(() => {
    let result = items.filter((item) => {
      const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase()) || item.description?.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = activeCategory === "All" || item.category_name === activeCategory;
      return matchesSearch && matchesCategory;
    });
    result.sort((a, b) => {
      let cmp = 0;
      if (sortKey === "name") cmp = a.name.localeCompare(b.name);
      else if (sortKey === "price") cmp = a.price - b.price;
      else if (sortKey === "orders") cmp = a.orders - b.orders;
      else if (sortKey === "category_name") cmp = a.category_name.localeCompare(b.category_name);
      return sortDir === "asc" ? cmp : -cmp;
    });
    return result;
  }, [items, search, activeCategory, sortKey, sortDir]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("asc"); }
  };

  const openAdd = () => {
    setEditingItem(null);
    setFormName(""); setFormCategory("Main Course"); setFormPrice(""); setFormDescription("");
    setFormImageUrl(""); setFormImagePublicId(""); setFormVeg(false); setFormFeatured(false);
    setShowModal(true);
  };

  const openEdit = (item: DbMenuItem) => {
    setEditingItem(item);
    setFormName(item.name); setFormCategory(item.category_name); setFormPrice(String(item.price));
    setFormDescription(item.description || ""); setFormImageUrl(item.image_url || "");
    setFormImagePublicId(item.image_public_id || ""); setFormVeg(item.veg || false);
    setFormFeatured(item.featured || false);
    setShowModal(true);
  };

  const saveItem = async () => {
    if (!formName.trim() || !formPrice || !restaurant) { toast.error("Name and price are required"); return; }
    const price = parseFloat(formPrice);
    if (isNaN(price) || price <= 0) { toast.error("Enter a valid price"); return; }

    if (editingItem) {
      const updated = await menuService.updateItem(editingItem.id, {
        name: formName, category_name: formCategory, price, description: formDescription,
        image_url: formImageUrl, image_public_id: formImagePublicId, veg: formVeg, featured: formFeatured,
      });
      if (updated) setItems((prev) => prev.map((i) => i.id === editingItem.id ? updated : i));
      toast.success(`${formName} updated`);
    } else {
      const created = await menuService.addItem({
        restaurant_id: restaurant.id, name: formName, category_name: formCategory, price,
        available: true, description: formDescription, image_url: formImageUrl,
        image_public_id: formImagePublicId, veg: formVeg, featured: formFeatured,
      });
      if (created) setItems((prev) => [...prev, created]);
      toast.success(`${formName} added`);
    }
    setShowModal(false);
  };

  const deleteItem = async (item: DbMenuItem) => {
    if (!confirm(`Delete "${item.name}"?`)) return;
    const ok = await menuService.deleteItem(item.id);
    if (ok) setItems((prev) => prev.filter((i) => i.id !== item.id));
    toast.success(`${item.name} deleted`);
  };

  const toggleAvailability = async (item: DbMenuItem) => {
    const updated = await menuService.updateItem(item.id, { available: !item.available });
    if (updated) setItems((prev) => prev.map((i) => i.id === item.id ? updated : i));
  };

  const stats = useMemo(() => ({
    total: items.length,
    available: items.filter((i) => i.available).length,
    unavailable: items.filter((i) => !i.available).length,
    avgPrice: items.length > 0 ? formatCurrency(Math.round(items.reduce((a, b) => a + b.price, 0) / items.length)) : "$0",
  }), [items]);

  if (!restaurant) {
    return (
      <div className="text-center py-20">
        <p className="text-muted-foreground">Loading your restaurant...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold">Menu Management</h2>
          <p className="text-sm text-muted-foreground mt-1">{stats.total} items in {restaurant.name}</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex bg-card border border-border rounded-xl p-1">
            <button onClick={() => setView("grid")} className={cn("px-3 py-1.5 rounded-lg text-xs font-medium transition-all", view === "grid" ? "bg-accent text-white" : "text-muted-foreground")}>Grid</button>
            <button onClick={() => setView("list")} className={cn("px-3 py-1.5 rounded-lg text-xs font-medium transition-all", view === "list" ? "bg-accent text-white" : "text-muted-foreground")}>List</button>
          </div>
          <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2.5 rounded-xl gradient-accent text-white text-sm font-semibold hover:opacity-90 active:scale-95 transition-all">
            <Plus className="w-4 h-4" /> Add Item
          </button>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search menu items..." className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-card border border-border text-sm outline-none focus:border-accent transition-colors placeholder:text-muted-foreground" />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto">
          {categories.map((cat) => (
            <button key={cat} onClick={() => setActiveCategory(cat)} className={cn("px-3 py-2 rounded-xl text-xs font-medium transition-all whitespace-nowrap", activeCategory === cat ? "bg-accent text-white" : "bg-card border border-border text-muted-foreground hover:text-foreground")}>
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[{ label: "Total Items", value: stats.total }, { label: "Available", value: stats.available }, { label: "Unavailable", value: stats.unavailable }, { label: "Avg. Price", value: stats.avgPrice }].map((stat) => (
          <div key={stat.label} className="card-gradient rounded-xl border border-border p-4">
            <p className="text-xs text-muted-foreground">{stat.label}</p>
            <p className="text-xl font-bold mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      {view === "grid" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((item, i) => (
            <motion.div key={item.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: i * 0.03 }} className={cn("group card-gradient rounded-2xl border border-border overflow-hidden hover:border-border-hover transition-all duration-300", !item.available && "opacity-50")}>
              <div className="relative aspect-square bg-white/[0.02]">
                {item.image_url ? (
                  <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-4xl text-muted-foreground/30">🍽️</div>
                )}
                <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => openEdit(item)} className="w-7 h-7 rounded-lg bg-black/50 backdrop-blur-sm flex items-center justify-center hover:bg-black/70 transition-colors text-white"><Pencil className="w-3.5 h-3.5" /></button>
                  <button onClick={() => deleteItem(item)} className="w-7 h-7 rounded-lg bg-red-500/50 backdrop-blur-sm flex items-center justify-center hover:bg-red-500/70 transition-colors text-white"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
                {item.featured && (
                  <div className="absolute top-2 left-2">
                    <span className="px-2 py-0.5 rounded-md bg-accent/90 text-white text-[10px] font-semibold flex items-center gap-1"><Star className="w-2.5 h-2.5 fill-white" /> Featured</span>
                  </div>
                )}
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between mb-1">
                  <h3 className="font-semibold text-sm">{item.name}</h3>
                  {item.veg && <span className="w-3.5 h-3.5 rounded-sm border border-green-500 flex items-center justify-center"><span className="w-1.5 h-1.5 rounded-full bg-green-500" /></span>}
                </div>
                <p className="text-xs text-muted-foreground mb-1 line-clamp-1">{item.description}</p>
                <p className="text-xs text-muted-foreground mb-3">{item.category_name}</p>
                <div className="flex items-center justify-between">
                  <span className="text-lg font-bold text-accent">{formatCurrency(item.price)}</span>
                  <button onClick={() => toggleAvailability(item)} className={cn("px-2.5 py-1 rounded-lg text-xs font-medium transition-all active:scale-95", item.available ? "bg-success-muted text-success" : "bg-danger-muted text-danger")}>
                    {item.available ? "Available" : "Unavailable"}
                  </button>
                </div>
                <p className="text-xs text-muted-foreground mt-2">{item.orders} orders</p>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {view === "list" && (
        <div className="card-gradient rounded-2xl border border-border overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                {([["name", "Item"], ["category_name", "Category"], ["price", "Price"], ["orders", "Orders"]] as const).map(([key, label]) => (
                  <th key={key} onClick={() => toggleSort(key)} className="text-left text-xs font-medium text-muted-foreground p-4 cursor-pointer hover:text-foreground transition-colors">
                    <span className="flex items-center gap-1">{label} <ArrowUpDown className="w-3 h-3" /></span>
                  </th>
                ))}
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Status</th>
                <th className="text-right text-xs font-medium text-muted-foreground p-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id} className="border-b border-border/50 hover:bg-white/[0.02] transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      {item.image_url ? (
                        <img src={item.image_url} alt={item.name} className="w-10 h-10 rounded-lg object-cover" />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-white/[0.04] flex items-center justify-center text-xl">🍽️</div>
                      )}
                      <div>
                        <p className="text-sm font-medium">{item.name}</p>
                        <p className="text-xs text-muted-foreground line-clamp-1">{item.description}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-sm text-muted-foreground">{item.category_name}</td>
                  <td className="p-4 text-sm font-semibold">{formatCurrency(item.price)}</td>
                  <td className="p-4 text-sm text-muted-foreground">{item.orders}</td>
                  <td className="p-4"><StatusBadge status={item.available ? "available" : "unavailable"} /></td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => openEdit(item)} className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors"><Pencil className="w-3.5 h-3.5" /></button>
                      <button onClick={() => deleteItem(item)} className="w-8 h-8 rounded-lg bg-danger-muted flex items-center justify-center hover:bg-danger/20 transition-colors text-danger"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <AnimatePresence>
        {showModal && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 z-50" onClick={() => setShowModal(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md z-50 max-h-[90vh] overflow-y-auto">
              <div className="bg-card border border-border rounded-2xl shadow-2xl p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-bold">{editingItem ? "Edit Item" : "Add New Item"}</h3>
                  <button onClick={() => setShowModal(false)} className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors"><X className="w-4 h-4" /></button>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Item Photo</label>
                    <ImageUpload
                      value={formImageUrl}
                      publicId={formImagePublicId}
                      onChange={(url, pid) => { setFormImageUrl(url); setFormImagePublicId(pid || ""); }}
                      folder="orbitdine/menu"
                      aspectRatio="square"
                      placeholder="Upload food photo"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Name *</label>
                    <input value={formName} onChange={(e) => setFormName(e.target.value)} placeholder="Item name" className="w-full px-4 py-2.5 rounded-xl bg-background border border-border text-sm outline-none focus:border-accent transition-colors" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Category</label>
                      <select value={formCategory} onChange={(e) => setFormCategory(e.target.value)} className="w-full px-4 py-2.5 rounded-xl bg-background border border-border text-sm outline-none focus:border-accent">
                        {dbCategories.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Price *</label>
                      <input type="number" value={formPrice} onChange={(e) => setFormPrice(e.target.value)} placeholder="0.00" min="0" step="0.5" className="w-full px-4 py-2.5 rounded-xl bg-background border border-border text-sm outline-none focus:border-accent" />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Description</label>
                    <input value={formDescription} onChange={(e) => setFormDescription(e.target.value)} placeholder="Short description" className="w-full px-4 py-2.5 rounded-xl bg-background border border-border text-sm outline-none focus:border-accent placeholder:text-muted-foreground" />
                  </div>
                  <div className="flex items-center gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={formVeg} onChange={(e) => setFormVeg(e.target.checked)} className="w-4 h-4 rounded accent-green-500" />
                      <span className="text-sm">Vegetarian</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={formFeatured} onChange={(e) => setFormFeatured(e.target.checked)} className="w-4 h-4 rounded accent-accent" />
                      <span className="text-sm">Featured</span>
                    </label>
                  </div>
                </div>
                <div className="flex gap-3 mt-6">
                  <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 rounded-xl bg-white/5 text-sm font-medium hover:bg-white/10 transition-colors">Cancel</button>
                  <button onClick={saveItem} className="flex-1 py-2.5 rounded-xl gradient-accent text-white text-sm font-semibold hover:opacity-90 transition-opacity">{editingItem ? "Save Changes" : "Add Item"}</button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
