import { supabase } from "@/lib/supabase";
import type { DbMenuItem, DbCategory } from "@/types/database";

export const menuService = {
  async getItems(restaurantId: string): Promise<DbMenuItem[]> {
    const { data, error } = await supabase
      .from("menu_items")
      .select("*")
      .eq("restaurant_id", restaurantId)
      .is("deleted_at", null)
      .order("category_name")
      .order("name");
    if (error) return [];
    return data || [];
  },

  async addItem(item: {
    restaurant_id: string;
    name: string;
    price: number;
    category_name: string;
    description?: string;
    image_url?: string;
    image_public_id?: string;
    veg?: boolean;
    featured?: boolean;
    preparation_time?: number;
    available?: boolean;
  }): Promise<DbMenuItem | null> {
    // Resolve category_id from category_name
    const { data: cat } = await supabase
      .from("categories")
      .select("id")
      .eq("restaurant_id", item.restaurant_id)
      .eq("name", item.category_name)
      .single();

    const { data, error } = await supabase
      .from("menu_items")
      .insert({
        restaurant_id: item.restaurant_id,
        name: item.name,
        price: item.price,
        category_id: cat?.id || null,
        category_name: item.category_name,
        description: item.description || "",
        image_url: item.image_url || "",
        image_public_id: item.image_public_id || "",
        veg: item.veg ?? false,
        featured: item.featured ?? false,
        preparation_time: item.preparation_time ?? 15,
        available: item.available ?? true,
      })
      .select()
      .single();
    if (error) {
      console.error("Error adding menu item:", error);
      return null;
    }
    return data;
  },

  async updateItem(
    id: string,
    data: Partial<Omit<DbMenuItem, "id" | "created_at" | "updated_at">>
  ): Promise<DbMenuItem | null> {
    const { data: updated, error } = await supabase
      .from("menu_items")
      .update({ ...data, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single();
    if (error) {
      console.error("Error updating menu item:", error);
      return null;
    }
    return updated;
  },

  async deleteItem(id: string): Promise<boolean> {
    const { data: item } = await supabase
      .from("menu_items")
      .select("image_public_id")
      .eq("id", id)
      .single();

    if (item?.image_public_id) {
      const { mediaService } = await import("./media.service");
      await mediaService.deleteImage(item.image_public_id);
    }

    // Soft delete
    const { error } = await supabase
      .from("menu_items")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", id);
    return !error;
  },

  async toggleAvailability(id: string, available: boolean): Promise<DbMenuItem | null> {
    return this.updateItem(id, { available });
  },

  async toggleFeatured(id: string, featured: boolean): Promise<DbMenuItem | null> {
    return this.updateItem(id, { featured });
  },

  async getTopSelling(restaurantId: string, limit: number = 5): Promise<DbMenuItem[]> {
    const { data, error } = await supabase
      .from("menu_items")
      .select("*")
      .eq("restaurant_id", restaurantId)
      .is("deleted_at", null)
      .order("orders", { ascending: false })
      .limit(limit);
    if (error) return [];
    return data || [];
  },

  async getCategoryBreakdown(restaurantId: string): Promise<{ name: string; count: number; revenue: number }[]> {
    const { data, error } = await supabase
      .from("menu_items")
      .select("category_name, price, orders")
      .eq("restaurant_id", restaurantId)
      .is("deleted_at", null);
    if (error || !data) return [];

    const breakdown: Record<string, { count: number; revenue: number }> = {};
    for (const item of data) {
      const cat = item.category_name || "Uncategorized";
      if (!breakdown[cat]) breakdown[cat] = { count: 0, revenue: 0 };
      breakdown[cat].count += 1;
      breakdown[cat].revenue += item.price * item.orders;
    }

    return Object.entries(breakdown)
      .map(([name, val]) => ({ name, ...val }))
      .sort((a, b) => b.revenue - a.revenue);
  },

  // ---- Categories ----
  async getCategories(restaurantId: string): Promise<DbCategory[]> {
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .eq("restaurant_id", restaurantId)
      .order("sort_order");
    if (error) return [];
    return data || [];
  },

  async addCategory(category: {
    restaurant_id: string;
    name: string;
    sort_order?: number;
  }): Promise<DbCategory | null> {
    const { data, error } = await supabase
      .from("categories")
      .insert(category)
      .select()
      .single();
    if (error) {
      console.error("Error adding category:", error);
      return null;
    }
    return data;
  },

  async deleteCategory(id: string): Promise<boolean> {
    const { error } = await supabase.from("categories").delete().eq("id", id);
    return !error;
  },
};
