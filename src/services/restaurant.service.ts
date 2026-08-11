import { supabase } from "@/lib/supabase";
import type { DbRestaurant } from "@/types/database";

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}

export const restaurantService = {
  async getById(id: string): Promise<DbRestaurant | null> {
    const { data, error } = await supabase
      .from("restaurants")
      .select("*")
      .eq("id", id)
      .is("deleted_at", null)
      .single();
    if (error) return null;
    return data;
  },

  async getBySlug(slug: string): Promise<DbRestaurant | null> {
    const { data, error } = await supabase
      .from("restaurants")
      .select("*")
      .eq("slug", slug)
      .is("deleted_at", null)
      .single();
    if (error) return null;
    return data;
  },

  async getByOwnerUid(ownerUid: string): Promise<DbRestaurant | null> {
    const { data, error } = await supabase
      .from("restaurants")
      .select("*")
      .eq("owner_uid", ownerUid)
      .is("deleted_at", null)
      .single();
    if (error) return null;
    return data;
  },

  async getAll(): Promise<DbRestaurant[]> {
    const { data, error } = await supabase
      .from("restaurants")
      .select("*")
      .is("deleted_at", null)
      .order("created_at", { ascending: false });
    if (error) return [];
    return data || [];
  },

  async getAllCities(): Promise<string[]> {
    const { data, error } = await supabase
      .from("restaurants")
      .select("city")
      .is("deleted_at", null);
    if (error) return [];
    const cities = (data || []).map((r: { city: string }) => r.city).filter(Boolean);
    return [...new Set(cities)].sort();
  },

  async getAllCuisines(): Promise<string[]> {
    const { data, error } = await supabase
      .from("restaurants")
      .select("cuisines")
      .is("deleted_at", null);
    if (error) return [];
    const cuisines = (data || []).flatMap((r: { cuisines: string[] }) => r.cuisines || []).filter(Boolean);
    return [...new Set(cuisines)].sort();
  },

  async create(restaurant: {
    owner_uid: string;
    name: string;
    cuisines: string[];
    city: string;
    address: string;
    latitude: number;
    longitude: number;
    phone: string;
    hours: string;
    description?: string;
    state?: string;
    country?: string;
    postal_code?: string;
  }): Promise<DbRestaurant | null> {
    const existing = await this.getByOwnerUid(restaurant.owner_uid);
    if (existing) return existing;

    let slug = generateSlug(restaurant.name);
    const { data: existingSlug } = await supabase
      .from("restaurants")
      .select("id")
      .eq("slug", slug)
      .single();
    if (existingSlug) slug = `${slug}-${Date.now()}`;

    const { data, error } = await supabase
      .from("restaurants")
      .insert({
        owner_uid: restaurant.owner_uid,
        name: restaurant.name,
        slug,
        cuisines: restaurant.cuisines,
        city: restaurant.city,
        state: restaurant.state || "",
        country: restaurant.country || "India",
        postal_code: restaurant.postal_code || "",
        address: restaurant.address,
        latitude: restaurant.latitude,
        longitude: restaurant.longitude,
        phone: restaurant.phone,
        hours: restaurant.hours,
        description: restaurant.description || `Welcome to ${restaurant.name}`,
      })
      .select()
      .single();
    if (error) {
      console.error("Error creating restaurant:", error);
      return null;
    }
    return data;
  },

  async update(
    id: string,
    data: Partial<Omit<DbRestaurant, "id" | "created_at" | "updated_at">>
  ): Promise<DbRestaurant | null> {
    if (data.name && !data.slug) {
      data.slug = generateSlug(data.name);
    }
    const { data: updated, error } = await supabase
      .from("restaurants")
      .update({ ...data, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single();
    if (error) {
      console.error("Error updating restaurant:", error);
      return null;
    }
    return updated;
  },

  async toggleOpen(id: string, isOpen: boolean): Promise<DbRestaurant | null> {
    return this.update(id, { is_open: isOpen });
  },

  async softDelete(id: string): Promise<boolean> {
    const { error } = await supabase
      .from("restaurants")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", id);
    return !error;
  },

  async delete(id: string): Promise<boolean> {
    const restaurant = await this.getById(id);
    if (!restaurant) return false;

    const { mediaService } = await import("./media.service");

    if (restaurant.logo_public_id) {
      await mediaService.deleteImage(restaurant.logo_public_id);
    }
    if (restaurant.cover_public_id) {
      await mediaService.deleteImage(restaurant.cover_public_id);
    }

    const { error } = await supabase.from("restaurants").delete().eq("id", id);
    return !error;
  },
};
