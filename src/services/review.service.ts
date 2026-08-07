import { supabase } from "@/lib/supabase";
import type { DbReview } from "@/types/database";

export const reviewService = {
  async getReviews(restaurantId: string): Promise<DbReview[]> {
    const { data, error } = await supabase
      .from("reviews")
      .select("*")
      .eq("restaurant_id", restaurantId)
      .order("created_at", { ascending: false });
    if (error) return [];
    return data || [];
  },

  async addReview(review: {
    restaurant_id: string;
    customer_uid: string;
    rating: number;
    comment?: string;
  }): Promise<DbReview | null> {
    const { data, error } = await supabase
      .from("reviews")
      .insert({
        restaurant_id: review.restaurant_id,
        customer_uid: review.customer_uid,
        rating: review.rating,
        comment: review.comment || "",
      })
      .select()
      .single();
    if (error) {
      console.error("Error adding review:", error);
      return null;
    }
    return data;
  },
};
