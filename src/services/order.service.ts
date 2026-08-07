import { supabase } from "@/lib/supabase";
import type { DbOrder, DbOrderItem, DbOrderStatusHistory } from "@/types/database";

export type OrderWithItems = DbOrder & { items: DbOrderItem[] };

export const orderService = {
  async getOrders(restaurantId: string): Promise<DbOrder[]> {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .eq("restaurant_id", restaurantId)
      .order("created_at", { ascending: false });
    if (error) return [];
    return data || [];
  },

  async getOrderItems(orderId: string): Promise<DbOrderItem[]> {
    const { data, error } = await supabase
      .from("order_items")
      .select("*")
      .eq("order_id", orderId);
    if (error) return [];
    return data || [];
  },

  async getOrdersWithItems(restaurantId: string): Promise<OrderWithItems[]> {
    const { data: orders, error } = await supabase
      .from("orders")
      .select("*, order_items(*)")
      .eq("restaurant_id", restaurantId)
      .order("created_at", { ascending: false });
    if (error || !orders) return [];
    return orders as unknown as OrderWithItems[];
  },

  async placeOrder(order: {
    restaurant_id: string;
    customer_uid?: string;
    customer_name?: string;
    table_number?: string;
    total: number;
    subtotal?: number;
    tax?: number;
    delivery_fee?: number;
    discount?: number;
    notes?: string;
    items: { name: string; qty: number; price: number; notes?: string; menu_item_id?: string }[];
  }): Promise<DbOrder | null> {
    const subtotal = order.subtotal ?? order.total;
    const tax = order.tax ?? 0;
    const deliveryFee = order.delivery_fee ?? 0;
    const discount = order.discount ?? 0;

    const { data: newOrder, error: orderError } = await supabase
      .from("orders")
      .insert({
        restaurant_id: order.restaurant_id,
        customer_uid: order.customer_uid || null,
        customer_name: order.customer_name || "Guest",
        table_number: order.table_number || "",
        total: order.total,
        subtotal,
        tax,
        delivery_fee: deliveryFee,
        discount,
        notes: order.notes || "",
      })
      .select()
      .single();
    if (orderError || !newOrder) {
      console.error("Error placing order:", orderError);
      return null;
    }

    const orderItems = order.items.map((item) => ({
      order_id: newOrder.id,
      menu_item_id: item.menu_item_id || null,
      name: item.name,
      qty: item.qty,
      price: item.price,
      notes: item.notes || "",
    }));

    const { error: itemsError } = await supabase.from("order_items").insert(orderItems);
    if (itemsError) {
      console.error("Error adding order items:", itemsError);
    }

    // Record initial status in history
    await supabase.from("order_status_history").insert({
      order_id: newOrder.id,
      status: "new",
      changed_by: order.customer_uid || null,
      notes: "Order placed",
    });

    // Increment order count on menu items
    for (const item of order.items) {
      if (item.menu_item_id) {
        try {
          await supabase.rpc("increment_orders" as never, { item_id: item.menu_item_id } as never);
        } catch {
          const { data } = await supabase
            .from("menu_items")
            .select("orders")
            .eq("id", item.menu_item_id!)
            .single();
          if (data) {
            await supabase
              .from("menu_items")
              .update({ orders: data.orders + item.qty })
              .eq("id", item.menu_item_id!);
          }
        }
      }
    }

    // Increment total_orders on restaurant
    const { data: restData } = await supabase
      .from("restaurants")
      .select("total_orders")
      .eq("id", order.restaurant_id)
      .single();
    if (restData) {
      await supabase
        .from("restaurants")
        .update({ total_orders: restData.total_orders + 1 })
        .eq("id", order.restaurant_id);
    }

    return newOrder;
  },

  async updateOrderStatus(
    orderId: string,
    status: DbOrder["status"],
    changedBy?: string,
    notes?: string
  ): Promise<DbOrder | null> {
    const { data, error } = await supabase
      .from("orders")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", orderId)
      .select()
      .single();
    if (error) {
      console.error("Error updating order status:", error);
      return null;
    }

    // Record status change in history
    await supabase.from("order_status_history").insert({
      order_id: orderId,
      status,
      changed_by: changedBy || null,
      notes: notes || "",
    });

    return data;
  },

  async getStatusHistory(orderId: string): Promise<DbOrderStatusHistory[]> {
    const { data, error } = await supabase
      .from("order_status_history")
      .select("*")
      .eq("order_id", orderId)
      .order("created_at", { ascending: true });
    if (error) return [];
    return data || [];
  },

  async getCustomerOrders(customerUid: string): Promise<OrderWithItems[]> {
    const { data: orders, error } = await supabase
      .from("orders")
      .select("*, order_items(*)")
      .eq("customer_uid", customerUid)
      .order("created_at", { ascending: false });
    if (error || !orders) return [];
    return orders as unknown as OrderWithItems[];
  },

  async getTodayStats(restaurantId: string): Promise<{
    totalRevenue: number;
    totalOrders: number;
    avgOrderValue: number;
    pendingOrders: number;
  }> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayIso = today.toISOString();

    const [revenueResult, countResult, pendingResult] = await Promise.all([
      supabase
        .from("orders")
        .select("total")
        .eq("restaurant_id", restaurantId)
        .gte("created_at", todayIso)
        .neq("status", "cancelled"),
      supabase
        .from("orders")
        .select("id", { count: "exact", head: true })
        .eq("restaurant_id", restaurantId)
        .gte("created_at", todayIso)
        .neq("status", "cancelled"),
      supabase
        .from("orders")
        .select("id", { count: "exact", head: true })
        .eq("restaurant_id", restaurantId)
        .eq("status", "new"),
    ]);

    const totalRevenue = (revenueResult.data || []).reduce((sum, o) => sum + (o.total || 0), 0);
    const totalOrders = countResult.count || 0;
    const pendingOrders = pendingResult.count || 0;
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    return { totalRevenue, totalOrders, avgOrderValue, pendingOrders };
  },

  async getRevenueByPeriod(
    restaurantId: string,
    days: number = 7
  ): Promise<{ name: string; revenue: number; orders: number }[]> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    const startIso = startDate.toISOString();

    const { data, error } = await supabase
      .from("orders")
      .select("total, created_at")
      .eq("restaurant_id", restaurantId)
      .gte("created_at", startIso)
      .neq("status", "cancelled")
      .order("created_at");

    if (error || !data) return [];

    const grouped: Record<string, { revenue: number; orders: number }> = {};
    for (const order of data) {
      const date = new Date(order.created_at);
      const key = days <= 1
        ? `${date.getHours()}:00`
        : date.toLocaleDateString("en-US", { weekday: "short" });
      if (!grouped[key]) grouped[key] = { revenue: 0, orders: 0 };
      grouped[key].revenue += order.total || 0;
      grouped[key].orders += 1;
    }

    return Object.entries(grouped).map(([name, val]) => ({ name, ...val }));
  },

  async getRecentOrders(restaurantId: string, limit: number = 10): Promise<OrderWithItems[]> {
    const { data: orders, error } = await supabase
      .from("orders")
      .select("*, order_items(*)")
      .eq("restaurant_id", restaurantId)
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error || !orders) return [];
    return orders as unknown as OrderWithItems[];
  },

  // Realtime: subscribe to order changes for a restaurant
  subscribeToOrders(
    restaurantId: string,
    callback: (order: DbOrder) => void
  ): () => void {
    const channel = supabase
      .channel(`orders:${restaurantId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "orders",
          filter: `restaurant_id=eq.${restaurantId}`,
        },
        (payload) => {
          callback(payload.new as DbOrder);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  },
};
