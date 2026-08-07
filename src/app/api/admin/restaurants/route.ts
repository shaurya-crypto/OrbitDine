import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { verifyAdmin } from "@/lib/verify-admin";

export async function GET(req: NextRequest) {
  const admin = await verifyAdmin(req);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const search = req.nextUrl.searchParams.get("search") || "";

  let query = supabaseAdmin
    .from("restaurants")
    .select("*")
    .order("created_at", { ascending: false });
  if (search) query = query.ilike("name", `%${search}%`);

  const { data: restaurants, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const uids = [...new Set((restaurants ?? []).map((r) => r.owner_uid))];
  let owners: Record<string, { name: string; email: string }> = {};
  if (uids.length > 0) {
    const { data: users } = await supabaseAdmin
      .from("users")
      .select("firebase_uid, name, email")
      .in("firebase_uid", uids);
    for (const u of users ?? []) owners[u.firebase_uid] = { name: u.name, email: u.email };
  }

  return NextResponse.json({ restaurants: (restaurants ?? []).map((r) => ({ ...r, owner: owners[r.owner_uid] || null })) });
}

const editableFields = [
  "name",
  "description",
  "cuisines",
  "city",
  "state",
  "country",
  "postal_code",
  "address",
  "phone",
  "hours",
  "verified",
  "is_open",
] as const;

const textFields: readonly string[] = [
  "description",
  "city",
  "state",
  "country",
  "postal_code",
  "address",
  "phone",
  "hours",
];

export async function PATCH(req: NextRequest) {
  const admin = await verifyAdmin(req);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { id, ...rest } = body;
  if (!id) return NextResponse.json({ error: "Restaurant id required" }, { status: 400 });

  const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
  for (const field of editableFields) {
    if (!(field in rest)) continue;
    const v = rest[field];
    if (field === "name") {
      if (typeof v !== "string" || !v.trim()) {
        return NextResponse.json({ error: "Restaurant name required" }, { status: 400 });
      }
      if (v.trim().length > 100) {
        return NextResponse.json({ error: "Restaurant name too long" }, { status: 400 });
      }
      updates.name = v.trim();
    } else if (field === "verified" || field === "is_open") {
      if (typeof v !== "boolean") {
        return NextResponse.json({ error: `${field} must be a boolean` }, { status: 400 });
      }
      updates[field] = v;
    } else if (field === "cuisines") {
      if (!Array.isArray(v) || v.some((c) => typeof c !== "string")) {
        return NextResponse.json({ error: "cuisines must be an array of strings" }, { status: 400 });
      }
      updates[field] = v;
    } else if (textFields.includes(field)) {
      if (typeof v !== "string") {
        return NextResponse.json({ error: `${field} must be a string` }, { status: 400 });
      }
      if (v.length > 500) {
        return NextResponse.json({ error: `${field} too long` }, { status: 400 });
      }
      updates[field] = v;
    }
  }
  if (typeof updates.name === "string" && updates.name.trim()) {
    updates.slug = updates.name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .trim();
  }

  const { data, error } = await supabaseAdmin
    .from("restaurants")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ restaurant: data });
}

const childTables = [
  "order_items",
  "order_status_history",
  "orders",
  "menu_items",
  "categories",
  "staff",
  "reviews",
  "restaurant_media",
  "notifications",
] as const;

export async function DELETE(req: NextRequest) {
  const admin = await verifyAdmin(req);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await req.json();
  if (!id) return NextResponse.json({ error: "Restaurant id required" }, { status: 400 });

  const { data: restaurant, error: fetchError } = await supabaseAdmin
    .from("restaurants")
    .select("id, owner_uid")
    .eq("id", id)
    .single();
  if (fetchError) return NextResponse.json({ error: "Restaurant not found" }, { status: 404 });

  for (const table of childTables) {
    if (table === "order_items" || table === "order_status_history") {
      const { data: orders } = await supabaseAdmin
        .from("orders")
        .select("id")
        .eq("restaurant_id", id);
      const orderIds = (orders ?? []).map((o) => o.id);
      if (orderIds.length > 0) {
        const { error } = await supabaseAdmin.from(table).delete().in("order_id", orderIds);
        if (error) console.error(`[admin] failed to clean ${table}:`, error.message);
      }
    } else {
      const { error } = await supabaseAdmin.from(table).delete().eq("restaurant_id", id);
      if (error) console.error(`[admin] failed to clean ${table}:`, error.message);
    }
  }

  const { error } = await supabaseAdmin.from("restaurants").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ success: true });
}
