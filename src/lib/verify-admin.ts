import { NextRequest, NextResponse } from "next/server";

const ADMIN_EMAILS = (process.env.NEXT_PUBLIC_ADMIN_EMAILS || "")
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

const sj = (v: string) => { let x = v; while (x.length > 0 && x.charCodeAt(0) === 0xFEFF) x = x.slice(1); return x.trim(); };

export interface VerifiedAdmin {
  uid: string;
  email: string;
}

export async function verifyAdmin(req: NextRequest): Promise<VerifiedAdmin | null> {
  const authHeader = req.headers.get("authorization") || "";
  const idToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
  if (!idToken) return null;

  try {
    const apiKey = sj(process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? "");
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!res.ok) return null;

    const data = await res.json();
    const account = data?.users?.[0];
    if (!account) return null;

    const email = (account.email || "").toLowerCase();
    if (!ADMIN_EMAILS.includes(email)) return null;

    return { uid: account.localId, email };
  } catch {
    return null;
  }
}
