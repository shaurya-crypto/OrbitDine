"use client";

import { auth } from "@/lib/firebase";

async function adminFetch(path: string, init?: RequestInit) {
  let token = "";
  try {
    token = (await auth.currentUser?.getIdToken()) || "";
  } catch {
    token = "";
  }
  const res = await fetch(path, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

export const adminApi = {
  stats: () => adminFetch("/api/admin/stats"),
  getRestaurants: (search?: string) => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    const qs = params.toString();
    return adminFetch(`/api/admin/restaurants${qs ? `?${qs}` : ""}`);
  },
  updateRestaurant: (payload: { id: string; [k: string]: unknown }) =>
    adminFetch("/api/admin/restaurants", { method: "PATCH", body: JSON.stringify(payload) }),
  deleteRestaurant: (id: string) =>
    adminFetch("/api/admin/restaurants", { method: "DELETE", body: JSON.stringify({ id }) }),
  getOrders: (restaurantId?: string, status?: string) => {
    const params = new URLSearchParams();
    if (restaurantId) params.set("restaurant_id", restaurantId);
    if (status) params.set("status", status);
    const qs = params.toString();
    return adminFetch(`/api/admin/orders${qs ? `?${qs}` : ""}`);
  },
  updateOrder: (payload: { id: string; status?: string; payment_status?: string }) =>
    adminFetch("/api/admin/orders", { method: "PATCH", body: JSON.stringify(payload) }),
  getUsers: (role?: string, search?: string) => {
    const params = new URLSearchParams();
    if (role) params.set("role", role);
    if (search) params.set("search", search);
    const qs = params.toString();
    return adminFetch(`/api/admin/users${qs ? `?${qs}` : ""}`);
  },
  updateUser: (payload: { firebase_uid: string; name?: string; role?: string }) =>
    adminFetch("/api/admin/users", { method: "PATCH", body: JSON.stringify(payload) }),
  deleteUser: (firebase_uid: string) =>
    adminFetch("/api/admin/users", { method: "DELETE", body: JSON.stringify({ firebase_uid }) }),
};
