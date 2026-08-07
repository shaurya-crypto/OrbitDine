import { supabase } from "@/lib/supabase";
import type { DbUser } from "@/types/database";

export const userService = {
  async getByFirebaseUid(firebaseUid: string): Promise<DbUser | null> {
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .eq("firebase_uid", firebaseUid)
      .single();
    if (error) return null;
    return data;
  },

  async create(user: {
    firebase_uid: string;
    email: string;
    name: string;
    role?: string;
  }): Promise<DbUser | null> {
    const existing = await this.getByFirebaseUid(user.firebase_uid);
    if (existing) return existing;

    const { data, error } = await supabase
      .from("users")
      .insert({
        firebase_uid: user.firebase_uid,
        email: user.email,
        name: user.name,
        role: user.role || "customer",
      })
      .select()
      .single();
    if (error) {
      console.error("Error creating user:", error);
      return null;
    }
    return data;
  },

  async update(
    firebaseUid: string,
    data: Partial<Pick<DbUser, "name" | "phone" | "role">>
  ): Promise<DbUser | null> {
    const { data: updated, error } = await supabase
      .from("users")
      .update({ ...data, updated_at: new Date().toISOString() })
      .eq("firebase_uid", firebaseUid)
      .select()
      .single();
    if (error) {
      console.error("Error updating user:", error);
      return null;
    }
    return updated;
  },
};
