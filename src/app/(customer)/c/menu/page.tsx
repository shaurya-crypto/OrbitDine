"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function CustomerMenuPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/c/home");
  }, [router]);
  return null;
}
