"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { onAuthStateChanged, User as FirebaseUser } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { userService } from "@/services/user.service";

export type Role = "restaurant" | "customer" | "admin" | null;

export type User = {
  uid: string;
  name: string;
  email: string;
  restaurantName?: string;
  restaurantId?: string;
};

type AuthContextType = {
  role: Role;
  user: User | null;
  loaded: boolean;
  setRole: (role: Role) => void;
  setUser: (user: User) => void;
  clearAuth: () => void;
};

const AuthContext = createContext<AuthContextType>({
  role: null,
  user: null,
  loaded: false,
  setRole: () => {},
  setUser: () => {},
  clearAuth: () => {},
});

const ADMIN_EMAILS = (process.env.NEXT_PUBLIC_ADMIN_EMAILS || "")
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [role, setRoleState] = useState<Role>(null);
  const [user, setUserState] = useState<User | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const storedRole = localStorage.getItem("orbitdine-role") as Role;
    if (storedRole) setRoleState(storedRole);

    const unsub = onAuthStateChanged(auth, async (fbUser: FirebaseUser | null) => {
      if (fbUser) {
        const isAdmin = ADMIN_EMAILS.includes(fbUser.email?.toLowerCase() || "");
        const dbUser = await userService.getByFirebaseUid(fbUser.uid);
        if (dbUser) {
          if (isAdmin && dbUser.role !== "admin") {
            await userService.update(fbUser.uid, { role: "admin" });
          }
          setUserState({
            uid: fbUser.uid,
            name: dbUser.name,
            email: dbUser.email,
          });
        } else {
          setUserState({
            uid: fbUser.uid,
            name: fbUser.displayName || "",
            email: fbUser.email || "",
          });
        }
        const role: Role = isAdmin
          ? "admin"
          : storedRole === "admin" || dbUser?.role === "admin"
          ? "restaurant"
          : storedRole || (dbUser?.role as Role) || "restaurant";
        setRoleState(role);
      } else {
        setUserState(null);
        setRoleState(null);
      }
      setLoaded(true);
    });

    return () => unsub();
  }, []);

  const setRole = (r: Role) => {
    setRoleState(r);
    if (r) localStorage.setItem("orbitdine-role", r);
    else localStorage.removeItem("orbitdine-role");
  };

  const setUser = (u: User) => {
    setUserState(u);
  };

  const clearAuth = () => {
    setRoleState(null);
    setUserState(null);
    localStorage.removeItem("orbitdine-role");
    localStorage.removeItem("orbitdine-theme");
  };

  if (!loaded) return null;

  return (
    <AuthContext.Provider value={{ role, user, loaded, setRole, setUser, clearAuth }}>
      {children}
    </AuthContext.Provider>
  );
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function isAdminEmail(email: string): boolean {
  return ADMIN_EMAILS.includes(email.toLowerCase());
}

export const useAuth = () => useContext(AuthContext);
