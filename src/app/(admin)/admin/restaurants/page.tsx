"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Store, MapPin, BadgeCheck, Loader2, Pencil, Trash2, X, Phone, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { adminApi } from "@/lib/admin-api";
import toast from "react-hot-toast";

interface Restaurant {
  id: string;
  name: string;
  owner_uid: string;
  city: string;
  cuisines: string[];
  verified: boolean;
  is_open: boolean;
  phone: string;
  hours: string;
  address: string;
  description: string;
  created_at: string;
  owner: { name: string; email: string } | null;
}

export default function AdminRestaurantsPage() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Restaurant | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    adminApi
      .getRestaurants()
      .then((d) => setRestaurants(d.restaurants))
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const filtered = useMemo(
    () =>
      restaurants.filter(
        (r) =>
          r.name.toLowerCase().includes(search.toLowerCase()) ||
          r.city.toLowerCase().includes(search.toLowerCase())
      ),
    [restaurants, search]
  );

  const saveEdit = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      await adminApi.updateRestaurant({
        id: editing.id,
        name: editing.name,
        description: editing.description,
        cuisines: editing.cuisines,
        city: editing.city,
        phone: editing.phone,
        hours: editing.hours,
        address: editing.address,
        verified: editing.verified,
        is_open: editing.is_open,
      });
      toast.success("Restaurant updated");
      setEditing(null);
      load();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (r: Restaurant) => {
    if (!confirm(`Delete "${r.name}" permanently? All its menu, staff, orders and data will be removed.`)) return;
    setDeleting(r.id);
    try {
      await adminApi.deleteRestaurant(r.id);
      toast.success("Restaurant deleted");
      load();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">All Restaurants</h2>
        <p className="text-sm text-muted-foreground mt-1">{restaurants.length} restaurants — edit or delete any</p>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search restaurants..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-card border border-border text-sm outline-none focus:border-accent transition-colors placeholder:text-muted-foreground"
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-32">
          <Loader2 className="w-6 h-6 animate-spin text-accent" />
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid md:grid-cols-2 xl:grid-cols-3 gap-4"
        >
          {filtered.map((r, i) => (
            <motion.div
              key={r.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="card-gradient rounded-2xl border border-border p-5 hover:border-border-hover transition-all duration-300"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl gradient-accent flex items-center justify-center text-white">
                    <Store className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-semibold flex items-center gap-1.5">
                      {r.name}
                      {r.verified && <BadgeCheck className="w-4 h-4 text-accent" />}
                    </p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> {r.city || "—"}
                    </p>
                  </div>
                </div>
                <span
                  className={cn(
                    "px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider",
                    r.is_open ? "bg-success-muted text-success" : "bg-danger-muted text-danger"
                  )}
                >
                  {r.is_open ? "Open" : "Closed"}
                </span>
              </div>

              <p className="text-xs text-muted-foreground mb-4">{r.cuisines?.join(", ") || "No cuisines"}</p>

              <div className="space-y-1 mb-4">
                <p className="text-xs text-muted-foreground flex items-center gap-1.5 truncate">
                  <Phone className="w-3 h-3 flex-shrink-0" /> {r.phone || "—"}
                </p>
                <p className="text-xs text-muted-foreground flex items-center gap-1.5 truncate">
                  <Clock className="w-3 h-3 flex-shrink-0" /> {r.hours || "—"}
                </p>
              </div>

              <div className="border-t border-border pt-3">
                <p className="text-xs text-muted-foreground">Owner</p>
                <p className="text-sm font-medium">{r.owner?.name || "—"}</p>
                <p className="text-xs text-muted-foreground truncate">{r.owner?.email || "—"}</p>
              </div>

              <div className="flex items-center justify-between mt-4 pt-3 border-t border-border/50">
                <p className="text-[11px] text-muted-foreground/70">
                  Joined {new Date(r.created_at).toLocaleDateString()}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setEditing(r)}
                    className="p-2 rounded-lg bg-card border border-border text-muted-foreground hover:text-accent hover:border-accent/40 transition-colors"
                    title="Edit restaurant"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(r)}
                    disabled={deleting === r.id}
                    className="p-2 rounded-lg bg-card border border-border text-muted-foreground hover:text-danger hover:border-danger/40 transition-colors disabled:opacity-50"
                    title="Delete restaurant"
                  >
                    {deleting === r.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
          {filtered.length === 0 && (
            <div className="col-span-full p-12 text-center text-sm text-muted-foreground">No restaurants found</div>
          )}
        </motion.div>
      )}

      <AnimatePresence>
        {editing && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-50"
              onClick={() => setEditing(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg z-50 max-h-[90vh] overflow-y-auto"
            >
              <div className="bg-card border border-border rounded-2xl shadow-2xl p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-bold">Edit Restaurant</h3>
                  <button onClick={() => setEditing(null)} className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-medium text-muted-foreground/80 mb-2 block uppercase tracking-wider">Name</label>
                    <input
                      value={editing.name}
                      onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-sm outline-none focus:border-accent transition-all"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-medium text-muted-foreground/80 mb-2 block uppercase tracking-wider">Description</label>
                    <textarea
                      value={editing.description || ""}
                      onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                      rows={2}
                      className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-sm outline-none focus:border-accent transition-all resize-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-medium text-muted-foreground/80 mb-2 block uppercase tracking-wider">City</label>
                      <input
                        value={editing.city || ""}
                        onChange={(e) => setEditing({ ...editing, city: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-sm outline-none focus:border-accent transition-all"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted-foreground/80 mb-2 block uppercase tracking-wider">Phone</label>
                      <input
                        value={editing.phone || ""}
                        onChange={(e) => setEditing({ ...editing, phone: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-sm outline-none focus:border-accent transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-medium text-muted-foreground/80 mb-2 block uppercase tracking-wider">Hours</label>
                    <input
                      value={editing.hours || ""}
                      onChange={(e) => setEditing({ ...editing, hours: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-sm outline-none focus:border-accent transition-all"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-medium text-muted-foreground/80 mb-2 block uppercase tracking-wider">Address</label>
                    <input
                      value={editing.address || ""}
                      onChange={(e) => setEditing({ ...editing, address: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-sm outline-none focus:border-accent transition-all"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-medium text-muted-foreground/80 mb-2 block uppercase tracking-wider">Cuisines (comma separated)</label>
                    <input
                      value={editing.cuisines?.join(", ") || ""}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          cuisines: e.target.value.split(",").map((c) => c.trim()).filter(Boolean),
                        })
                      }
                      className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-sm outline-none focus:border-accent transition-all"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      onClick={() => setEditing({ ...editing, verified: !editing.verified })}
                      className={cn(
                        "px-3 py-2.5 rounded-xl text-xs font-medium border transition-all",
                        editing.verified
                          ? "border-accent/40 bg-accent/10 text-accent"
                          : "border-white/[0.06] bg-white/[0.02] text-muted-foreground"
                      )}
                    >
                      {editing.verified ? "✓ Verified" : "Not Verified"}
                    </button>
                    <button
                      onClick={() => setEditing({ ...editing, is_open: !editing.is_open })}
                      className={cn(
                        "px-3 py-2.5 rounded-xl text-xs font-medium border transition-all",
                        editing.is_open
                          ? "border-success/40 bg-success-muted text-success"
                          : "border-white/[0.06] bg-white/[0.02] text-muted-foreground"
                      )}
                    >
                      {editing.is_open ? "Open Now" : "Closed"}
                    </button>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      onClick={() => setEditing(null)}
                      className="flex-1 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={saveEdit}
                      disabled={saving}
                      className="flex-[2] py-3 rounded-xl gradient-accent text-white text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Pencil className="w-4 h-4" />}
                      Save Changes
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
