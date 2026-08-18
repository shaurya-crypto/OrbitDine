"use client";

import { StatusBadge } from "@/components/ui/status-badge";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useMemo, useEffect } from "react";
import { Plus, Search, Star, TrendingUp, Clock, Pencil, Trash2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth-context";
import { staffService } from "@/services/staff.service";
import { restaurantService } from "@/services/restaurant.service";
import type { DbStaff, DbRestaurant } from "@/types/database";
import toast from "react-hot-toast";

const roles = ["All", "Head Chef", "Sous Chef", "Line Cook", "Server", "Bartender", "Hostess"];
const shifts = ["10AM - 6PM", "11AM - 7PM", "12PM - 8PM", "2PM - 10PM", "4PM - 12AM"];

export default function StaffPage() {
  const { user } = useAuth();
  const [restaurant, setRestaurant] = useState<DbRestaurant | null>(null);
  const [staff, setStaff] = useState<DbStaff[]>([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editingStaff, setEditingStaff] = useState<DbStaff | null>(null);

  const [formName, setFormName] = useState("");
  const [formRole, setFormRole] = useState("Server");
  const [formShift, setFormShift] = useState(shifts[0]);
  const [formPhone, setFormPhone] = useState("");
  const [formEmail, setFormEmail] = useState("");

  useEffect(() => {
    if (!user?.uid) return;
    restaurantService.getByOwnerUid(user.uid).then((r) => {
      if (r) {
        setRestaurant(r);
        staffService.getStaff(r.id).then(setStaff);
      }
    });
  }, [user?.uid]);

  const filtered = useMemo(() => {
    return staff.filter((s) => {
      const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) || s.role.toLowerCase().includes(search.toLowerCase());
      const matchRole = roleFilter === "All" || s.role === roleFilter;
      return matchSearch && matchRole;
    });
  }, [staff, search, roleFilter]);

  const activeCount = staff.filter((s) => s.status === "active").length;
  const totalOrders = staff.reduce((a, b) => a + b.orders_handled, 0);
  const avgRating = staff.length > 0 ? (staff.reduce((a, b) => a + b.rating, 0) / staff.length).toFixed(1) : "0.0";

  const openAdd = () => {
    setEditingStaff(null);
    setFormName(""); setFormRole("Server"); setFormShift(shifts[0]); setFormPhone(""); setFormEmail("");
    setShowModal(true);
  };

  const openEdit = (s: DbStaff) => {
    setEditingStaff(s);
    setFormName(s.name); setFormRole(s.role); setFormShift(s.shift); setFormPhone(s.phone || ""); setFormEmail(s.email || "");
    setShowModal(true);
  };

  const saveStaff = async () => {
    if (!formName.trim() || !restaurant) { toast.error("Name is required"); return; }
    if (editingStaff) {
      const updated = await staffService.updateStaffMember(editingStaff.id, {
        name: formName, role: formRole, shift: formShift, phone: formPhone, email: formEmail,
      });
      if (updated) setStaff((prev) => prev.map((s) => s.id === editingStaff.id ? updated : s));
      toast.success(`${formName} updated`);
    } else {
      const created = await staffService.addStaffMember({
        restaurant_id: restaurant.id,
        name: formName, role: formRole, shift: formShift, phone: formPhone, email: formEmail,
      });
      if (created) setStaff((prev) => [...prev, created]);
      toast.success(`${formName} added`);
    }
    setShowModal(false);
  };

  const deleteStaffMember = async (s: DbStaff) => {
    if (!confirm(`Remove "${s.name}" from staff?`)) return;
    const ok = await staffService.deleteStaffMember(s.id);
    if (ok) setStaff((prev) => prev.filter((m) => m.id !== s.id));
    toast.success(`${s.name} removed`);
  };

  const toggleStatus = async (s: DbStaff) => {
    const updated = await staffService.toggleStatus(s.id, s.status);
    if (updated) setStaff((prev) => prev.map((st) => st.id === s.id ? updated : st));
  };

  if (!restaurant) {
    return (
      <div className="text-center py-20">
        <p className="text-muted-foreground">Loading your restaurant...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Staff Management</h2>
          <p className="text-sm text-muted-foreground mt-1">{staff.length} team members</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2.5 rounded-xl gradient-accent text-white text-sm font-semibold hover:opacity-90 active:scale-95 transition-all">
          <Plus className="w-4 h-4" /> Add Staff
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card-gradient rounded-2xl border border-border p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-success-muted flex items-center justify-center"><Clock className="w-6 h-6 text-success" /></div>
          <div><p className="text-3xl font-bold">{activeCount}/{staff.length}</p><p className="text-sm text-muted-foreground">Staff On Duty</p></div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card-gradient rounded-2xl border border-border p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-accent-muted flex items-center justify-center"><TrendingUp className="w-6 h-6 text-accent" /></div>
          <div><p className="text-3xl font-bold">{totalOrders}</p><p className="text-sm text-muted-foreground">Orders Handled</p></div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card-gradient rounded-2xl border border-border p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-warning-muted flex items-center justify-center"><Star className="w-6 h-6 text-warning" /></div>
          <div><p className="text-3xl font-bold">{avgRating}</p><p className="text-sm text-muted-foreground">Avg. Rating</p></div>
        </motion.div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search staff..." className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-card border border-border text-sm outline-none focus:border-accent transition-colors placeholder:text-muted-foreground" />
        </div>
        <div className="flex gap-2 overflow-x-auto">
          {roles.map((role) => (
            <button key={role} onClick={() => setRoleFilter(role)} className={cn("px-3 py-2 rounded-xl text-xs font-medium transition-all whitespace-nowrap", roleFilter === role ? "bg-accent text-white" : "bg-card border border-border text-muted-foreground hover:text-foreground")}>
              {role}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.map((member, i) => (
          <motion.div key={member.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: i * 0.05 }} className="card-gradient rounded-2xl border border-border p-5 hover:border-border-hover transition-all duration-300 group">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full gradient-accent flex items-center justify-center text-white font-bold text-sm">{member.avatar}</div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold truncate">{member.name}</h3>
                <p className="text-xs text-muted-foreground">{member.role}</p>
              </div>
              <button onClick={() => toggleStatus(member)} className="cursor-pointer">
                <StatusBadge status={member.status} />
              </button>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-sm"><span className="text-muted-foreground">Shift</span><span className="font-medium">{member.shift}</span></div>
              <div className="flex items-center justify-between text-sm"><span className="text-muted-foreground">Orders</span><span className="font-medium">{member.orders_handled}</span></div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Rating</span>
                <div className="flex items-center gap-1"><Star className="w-3.5 h-3.5 text-warning fill-warning" /><span className="font-medium">{member.rating}</span></div>
              </div>
            </div>

            <div className="mt-3">
              <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                <motion.div initial={{ width: 0 }} animate={{ width: `${Math.min((member.orders_handled / 50) * 100, 100)}%` }} transition={{ duration: 0.8, delay: i * 0.1 }} className="h-full rounded-full bg-gradient-to-r from-accent to-accent-hover" />
              </div>
            </div>

            <div className="flex gap-2 mt-3 opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={() => openEdit(member)} className="flex-1 py-1.5 rounded-lg bg-white/5 text-xs font-medium hover:bg-white/10 transition-colors flex items-center justify-center gap-1"><Pencil className="w-3 h-3" /> Edit</button>
              <button onClick={() => deleteStaffMember(member)} className="py-1.5 px-3 rounded-lg bg-danger-muted text-danger text-xs font-medium hover:bg-danger/20 transition-colors"><Trash2 className="w-3 h-3" /></button>
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {showModal && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 z-50" onClick={() => setShowModal(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md max-h-[90vh] overflow-y-auto z-50">
              <div className="bg-card border border-border rounded-2xl shadow-2xl p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-bold">{editingStaff ? "Edit Staff" : "Add Staff"}</h3>
                  <button onClick={() => setShowModal(false)} className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors"><X className="w-4 h-4" /></button>
                </div>
                <div className="space-y-4">
                  <div><label className="text-xs font-medium text-muted-foreground mb-1.5 block">Full Name *</label><input value={formName} onChange={(e) => setFormName(e.target.value)} placeholder="Enter name" className="w-full px-4 py-2.5 rounded-xl bg-background border border-border text-sm outline-none focus:border-accent transition-colors" /></div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div><label className="text-xs font-medium text-muted-foreground mb-1.5 block">Role</label><select value={formRole} onChange={(e) => setFormRole(e.target.value)} className="w-full px-4 py-2.5 rounded-xl bg-background border border-border text-sm outline-none focus:border-accent">{roles.filter((r) => r !== "All").map((r) => <option key={r} value={r}>{r}</option>)}</select></div>
                    <div><label className="text-xs font-medium text-muted-foreground mb-1.5 block">Shift</label><select value={formShift} onChange={(e) => setFormShift(e.target.value)} className="w-full px-4 py-2.5 rounded-xl bg-background border border-border text-sm outline-none focus:border-accent">{shifts.map((s) => <option key={s} value={s}>{s}</option>)}</select></div>
                  </div>
                  <div><label className="text-xs font-medium text-muted-foreground mb-1.5 block">Phone</label><input value={formPhone} onChange={(e) => setFormPhone(e.target.value)} placeholder="+1 234 567 8900" className="w-full px-4 py-2.5 rounded-xl bg-background border border-border text-sm outline-none focus:border-accent placeholder:text-muted-foreground" /></div>
                  <div><label className="text-xs font-medium text-muted-foreground mb-1.5 block">Email</label><input type="email" value={formEmail} onChange={(e) => setFormEmail(e.target.value)} placeholder="name@restaurant.com" className="w-full px-4 py-2.5 rounded-xl bg-background border border-border text-sm outline-none focus:border-accent placeholder:text-muted-foreground" /></div>
                </div>
                <div className="flex gap-3 mt-6">
                  <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 rounded-xl bg-white/5 text-sm font-medium hover:bg-white/10 transition-colors">Cancel</button>
                  <button onClick={saveStaff} className="flex-1 py-2.5 rounded-xl gradient-accent text-white text-sm font-semibold hover:opacity-90 transition-opacity">{editingStaff ? "Save Changes" : "Add Staff"}</button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
