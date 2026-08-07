import { supabase } from "@/lib/supabase";
import type { DbNotification } from "@/types/database";

export const notificationService = {
  async getNotifications(userId: string): Promise<DbNotification[]> {
    const { data, error } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    if (error) return [];
    return data || [];
  },

  async getForRestaurant(restaurantId: string): Promise<DbNotification[]> {
    const { data, error } = await supabase
      .from("notifications")
      .select("*")
      .eq("restaurant_id", restaurantId)
      .order("created_at", { ascending: false });
    if (error) return [];
    return data || [];
  },

  async markAsRead(id: string): Promise<boolean> {
    const { error } = await supabase
      .from("notifications")
      .update({ read: true })
      .eq("id", id);
    return !error;
  },

  async create(notification: {
    user_id?: string;
    restaurant_id?: string;
    title: string;
    message?: string;
    type?: DbNotification["type"];
  }): Promise<DbNotification | null> {
    const { data, error } = await supabase
      .from("notifications")
      .insert(notification)
      .select()
      .single();
    if (error) {
      console.error("Error creating notification:", error);
      return null;
    }
    return data;
  },
};
