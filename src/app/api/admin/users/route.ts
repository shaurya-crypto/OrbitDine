import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { verifyAdmin } from "@/lib/verify-admin";

export async function GET(req: NextRequest) {
  const admin = await verifyAdmin(req);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const role = req.nextUrl.searchParams.get("role");
  const search = req.nextUrl.searchParams.get("search") || "";

  let query = supabaseAdmin.from("users").select("*").order("created_at", { ascending: false });
  if (role) query = query.eq("role", role);
  if (search) query = query.ilike("email", `%${search}%`);

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ users: data });
}

export async function PATCH(req: NextRequest) {
  const admin = await verifyAdmin(req);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { firebase_uid, name, role } = await req.json();
  if (!firebase_uid) return NextResponse.json({ error: "firebase_uid required" }, { status: 400 });

  if (role && !["restaurant", "customer"].includes(role)) {
    return NextResponse.json({ error: "Invalid role" }, { status: 400 });
  }

  const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (typeof name === "string") {
    const clean = name.trim();
    if (!clean) return NextResponse.json({ error: "Name cannot be empty" }, { status: 400 });
    if (clean.length > 100) return NextResponse.json({ error: "Name too long" }, { status: 400 });
    updates.name = clean;
  }
  if (role) updates.role = role;

  const { data, error } = await supabaseAdmin
    .from("users")
    .update(updates)
    .eq("firebase_uid", firebase_uid)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ user: data });
}

export async function DELETE(req: NextRequest) {
  const admin = await verifyAdmin(req);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { firebase_uid } = await req.json();
  if (!firebase_uid) return NextResponse.json({ error: "firebase_uid required" }, { status: 400 });
  if (firebase_uid === admin.uid) {
    return NextResponse.json({ error: "You cannot delete your own admin account" }, { status: 400 });
  }

  const { error } = await supabaseAdmin.from("users").delete().eq("firebase_uid", firebase_uid);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
