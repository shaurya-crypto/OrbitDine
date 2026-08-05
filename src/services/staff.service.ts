import { supabase } from "@/lib/supabase";
import type { DbStaff } from "@/types/database";

export const staffService = {
  async getStaff(restaurantId: string): Promise<DbStaff[]> {
    const { data, error } = await supabase
      .from("staff")
      .select("*")
      .eq("restaurant_id", restaurantId)
      .order("name");
    if (error) return [];
    return data || [];
  },

  async addStaffMember(member: {
    restaurant_id: string;
    name: string;
    role: string;
    shift: string;
    phone?: string;
    email?: string;
  }): Promise<DbStaff | null> {
    const initials = member.name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
    const { data, error } = await supabase
      .from("staff")
      .insert({
        restaurant_id: member.restaurant_id,
        name: member.name,
        role: member.role,
        shift: member.shift,
        phone: member.phone || "",
        email: member.email || "",
        avatar: initials,
      })
      .select()
      .single();
    if (error) {
      console.error("Error adding staff:", error);
      return null;
    }
    return data;
  },

  async updateStaffMember(
    id: string,
    data: Partial<Omit<DbStaff, "id" | "created_at" | "updated_at">>
  ): Promise<DbStaff | null> {
    const { data: updated, error } = await supabase
      .from("staff")
      .update({ ...data, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single();
    if (error) {
      console.error("Error updating staff:", error);
      return null;
    }
    return updated;
  },

  async deleteStaffMember(id: string): Promise<boolean> {
    const { error } = await supabase.from("staff").delete().eq("id", id);
    return !error;
  },

  async toggleStatus(id: string, currentStatus: string): Promise<DbStaff | null> {
    const next =
      currentStatus === "active"
        ? "break"
        : currentStatus === "break"
        ? "off"
        : "active";
    return this.updateStaffMember(id, { status: next as DbStaff["status"] });
  },
};
