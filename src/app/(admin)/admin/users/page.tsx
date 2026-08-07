"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Pencil,
  Trash2,
  Loader2,
  Shield,
  Store,
  User,
  X,
  Mail,
  Phone,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { adminApi } from "@/lib/admin-api";
import toast from "react-hot-toast";

interface DbUser {
  id: string;
  firebase_uid: string;
  email: string;
  name: string;
  role: "restaurant" | "customer" | "admin";
  phone: string | null;
  created_at: string;
}

const roleMeta = {
  admin: { label: "Admin", icon: Shield, active: "bg-warning-muted text-warning" },
  restaurant: { label: "Restaurant", icon: Store, active: "bg-accent-muted text-accent" },
  customer: { label: "Customer", icon: User, active: "bg-info-muted text-info" },
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<DbUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [editing, setEditing] = useState<DbUser | null>(null);
  const [editName, setEditName] = useState("");
  const [editRole, setEditRole] = useState<DbUser["role"]>("customer");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    adminApi
      .getUsers()
      .then((d) => setUsers(d.users))
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const filtered = useMemo(
    () =>
      users.filter((u) => {
        if (roleFilter !== "all" && u.role !== roleFilter) return false;
        const q = search.toLowerCase();
        return (
          u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
        );
      }),
    [users, search, roleFilter]
  );

  const openEdit = (u: DbUser) => {
    setEditing(u);
    setEditName(u.name);
    setEditRole(u.role === "admin" ? "restaurant" : u.role);
  };

  const saveEdit = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      await adminApi.updateUser({ firebase_uid: editing.firebase_uid, name: editName, role: editRole });
      toast.success("User updated");
      setEditing(null);
      load();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (u: DbUser) => {
    if (!confirm(`Delete account for ${u.name || u.email}? This removes them from the platform.`)) return;
    setDeleting(u.firebase_uid);
    try {
      await adminApi.deleteUser(u.firebase_uid);
      toast.success("Account deleted");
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
        <h2 className="text-2xl font-bold">All Users</h2>
        <p className="text-sm text-muted-foreground mt-1">
          {users.length} accounts — edit roles or delete any account
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex-1 relative min-w-[220px] max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-card border border-border text-sm outline-none focus:border-accent transition-colors placeholder:text-muted-foreground"
          />
        </div>
        <div className="flex gap-2">
          {(["all", "admin", "restaurant", "customer"] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={cn(
                "px-3 py-2 rounded-xl text-xs font-medium capitalize transition-all",
                roleFilter === r
                  ? "bg-accent text-white"
                  : "bg-card border border-border text-muted-foreground hover:text-foreground"
              )}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-32">
          <Loader2 className="w-6 h-6 animate-spin text-accent" />
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card-gradient rounded-2xl border border-border overflow-x-auto"
        >
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left text-xs font-medium text-muted-foreground p-4">User</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Email</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Role</th>
                <th className="text-left text-xs font-medium text-muted-foreground p-4">Joined</th>
                <th className="text-right text-xs font-medium text-muted-foreground p-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u, i) => {
                const meta = roleMeta[u.role] || roleMeta.customer;
                return (
                  <motion.tr
                    key={u.firebase_uid}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.02 }}
                    className="border-b border-border/50 hover:bg-white/[0.02] transition-colors"
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-accent-muted flex items-center justify-center text-accent text-xs font-bold">
                          {u.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase() || "?"}
                        </div>
                        <p className="text-sm font-medium">{u.name || "—"}</p>
                      </div>
                    </td>
                    <td className="p-4 text-sm text-muted-foreground">{u.email}</td>
                    <td className="p-4">
                      <span className={cn("px-2.5 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1 w-fit", meta.active)}>
                        <meta.icon className="w-3 h-3" /> {meta.label}
                      </span>
                    </td>
                    <td className="p-4 text-sm text-muted-foreground">{new Date(u.created_at).toLocaleDateString()}</td>
                    <td className="p-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEdit(u)}
                          className="p-2 rounded-lg bg-card border border-border text-muted-foreground hover:text-accent hover:border-accent/40 transition-colors"
                          title="Edit user"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(u)}
                          disabled={deleting === u.firebase_uid}
                          className="p-2 rounded-lg bg-card border border-border text-muted-foreground hover:text-danger hover:border-danger/40 transition-colors disabled:opacity-50"
                          title="Delete user"
                        >
                          {deleting === u.firebase_uid ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Trash2 className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-12 text-center text-sm text-muted-foreground">
                    No users found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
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
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md max-h-[90vh] overflow-y-auto z-50"
            >
              <div className="bg-card border border-border rounded-2xl shadow-2xl p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-bold">Edit User</h3>
                  <button onClick={() => setEditing(null)} className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-medium text-muted-foreground/80 mb-2 block uppercase tracking-wider">Name</label>
                    <input
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-sm outline-none focus:border-accent transition-all"
                      placeholder="User name"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-medium text-muted-foreground/80 mb-2 block uppercase tracking-wider">Email</label>
                    <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-white/[0.02] border border-white/5 text-sm text-muted-foreground">
                      <Mail className="w-4 h-4" /> {editing.email}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-medium text-muted-foreground/80 mb-2 block uppercase tracking-wider">Role</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {(["customer", "restaurant"] as const).map((r) => (
                        <button
                          key={r}
                          onClick={() => setEditRole(r)}
                          className={cn(
                            "px-3 py-2.5 rounded-xl text-xs font-medium capitalize border transition-all",
                            editRole === r
                              ? "border-accent/40 bg-accent/10 text-accent"
                              : "border-white/[0.06] bg-white/[0.02] text-muted-foreground hover:border-white/15"
                          )}
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1 text-xs text-muted-foreground/70">
                    <Phone className="w-3.5 h-3.5" /> Joined {new Date(editing.created_at).toLocaleDateString()}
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
