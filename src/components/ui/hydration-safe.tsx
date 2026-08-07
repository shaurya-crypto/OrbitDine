"use client";

import { useState, useEffect, ReactNode } from "react";

export function HydrationSafe({ children, fallback }: { children: ReactNode; fallback?: ReactNode }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return fallback ?? null;
  return <>{children}</>;
}
