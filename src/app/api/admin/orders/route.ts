import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { verifyAdmin } from "@/lib/verify-admin";

export async function GET(req: NextRequest) {
  const admin = await verifyAdmin(req);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const restaurantId = req.nextUrl.searchParams.get("restaurant_id") || null;
  const status = req.nextUrl.searchParams.get("status") || null;

  let query = supabaseAdmin
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });
  if (restaurantId) query = query.eq("restaurant_id", restaurantId);
  if (status) query = query.eq("status", status);

  const { data: orders, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const restaurantIds = [...new Set((orders ?? []).map((o) => o.restaurant_id))];
  let names: Record<string, string> = {};
  if (restaurantIds.length > 0) {
    const { data: restaurants } = await supabaseAdmin
      .from("restaurants")
      .select("id, name")
      .in("id", restaurantIds);
    for (const r of restaurants ?? []) names[r.id] = r.name;
  }

  const orderIds = (orders ?? []).map((o) => o.id);
  let itemsByOrder: Record<string, unknown[]> = {};
  if (orderIds.length > 0) {
    const { data: items } = await supabaseAdmin
      .from("order_items")
      .select("*")
      .in("order_id", orderIds);
    for (const it of items ?? []) {
      if (!itemsByOrder[it.order_id]) itemsByOrder[it.order_id] = [];
      itemsByOrder[it.order_id].push(it);
    }
  }

  return NextResponse.json({
    orders: (orders ?? []).map((o) => ({
      ...o,
      restaurant_name: names[o.restaurant_id] || "Unknown",
      items: itemsByOrder[o.id] || [],
    })),
  });
}

const orderStatuses = [
  "new",
  "accepted",
  "preparing",
  "ready",
  "out_for_delivery",
  "delivered",
  "cancelled",
] as const;

const paymentStatuses = ["pending", "paid", "failed", "refunded"] as const;

export async function PATCH(req: NextRequest) {
  const admin = await verifyAdmin(req);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id, status, payment_status } = await req.json();
  if (!id) return NextResponse.json({ error: "Order id required" }, { status: 400 });

  const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (status) {
    if (!(orderStatuses as readonly string[]).includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }
    updates.status = status;
  }
  if (payment_status) {
    if (!(paymentStatuses as readonly string[]).includes(payment_status)) {
      return NextResponse.json({ error: "Invalid payment status" }, { status: 400 });
    }
    updates.payment_status = payment_status;
  }

  const { data, error } = await supabaseAdmin
    .from("orders")
    .update(updates)
    .eq("id", id)
    .select()
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  if (status) {
    await supabaseAdmin.from("order_status_history").insert({
      order_id: id,
      status,
      changed_by: admin.uid,
      notes: "Changed by master admin",
    });
  }

  return NextResponse.json({ order: data });
}
