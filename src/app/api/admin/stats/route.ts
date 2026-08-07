import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { verifyAdmin } from "@/lib/verify-admin";

export async function GET(req: NextRequest) {
  const admin = await verifyAdmin(req);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [usersRes, restaurantsRes, ordersRes] = await Promise.all([
    supabaseAdmin.from("users").select("role"),
    supabaseAdmin.from("restaurants").select("id", { count: "exact" }),
    supabaseAdmin.from("orders").select("total"),
  ]);

  const users = usersRes.data ?? [];
  const customers = users.filter((u) => u.role === "customer").length;
  const restaurantOwners = users.filter((u) => u.role === "restaurant").length;
  const admins = users.filter((u) => u.role === "admin").length;
  const restaurants = restaurantsRes.count ?? 0;
  const orders = ordersRes.data ?? [];
  const revenue = orders.reduce((a, o) => a + (o.total || 0), 0);

  return NextResponse.json({
    stats: {
      totalUsers: users.length,
      customers,
      restaurantOwners,
      admins,
      restaurants,
      orders: orders.length,
      revenue,
    },
  });
}
