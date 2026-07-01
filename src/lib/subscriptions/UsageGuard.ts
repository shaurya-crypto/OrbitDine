import { PLANS, PlanID, PlanLimit } from "@/config/plans";
import Subscription from "@/models/Subscription";
import Restaurant from "@/models/Restaurant";
import User from "@/models/User";
import MenuItem from "@/models/MenuItem";
import Table from "@/models/Table";

export class UsageGuard {
  static async getLimits(restaurantId: string): Promise<PlanLimit> {
    const sub = await Subscription.findOne({ restaurantId });
    if (!sub) return PLANS["FREE_TRIAL"].limits;

    const now = new Date();
    // If expired, fall back to free trial limits (so they can't add anything new if they are over free limits)
    if (sub.status === "EXPIRED" || sub.status === "CANCELLED" || sub.status === "PAST_DUE") {
      return PLANS["FREE_TRIAL"].limits;
    }
    if (sub.status === "TRIAL" && sub.trialEndsAt && now > sub.trialEndsAt) {
      return PLANS["FREE_TRIAL"].limits;
    }

    return PLANS[sub.plan as PlanID].limits;
  }

  static async getUsage(restaurantId: string, ownerId: string) {
    const [menus, staff, tables, locations, managers] = await Promise.all([
      MenuItem.countDocuments({ restaurantId, deletedAt: null }),
      User.countDocuments({ restaurantId, role: { $in: ["staff", "kitchen"] } }),
      Table.countDocuments({ restaurantId }),
      Restaurant.countDocuments({ ownerId }),
      User.countDocuments({ restaurantId, role: "manager" })
    ]);

    return { menus, staff, tables, locations, managers };
  }

  static async checkCanAddMenu(restaurantId: string): Promise<{ allowed: boolean; limit: number; current: number }> {
    const limits = await this.getLimits(restaurantId);
    const current = await MenuItem.countDocuments({ restaurantId, deletedAt: null });
    return { allowed: current < limits.maxMenus, limit: limits.maxMenus, current };
  }

  static async checkCanAddStaff(restaurantId: string): Promise<{ allowed: boolean; limit: number; current: number }> {
    const limits = await this.getLimits(restaurantId);
    const current = await User.countDocuments({ restaurantId, role: { $in: ["staff", "kitchen"] } });
    return { allowed: current < limits.maxStaff, limit: limits.maxStaff, current };
  }

  static async checkCanAddTable(restaurantId: string): Promise<{ allowed: boolean; limit: number; current: number }> {
    const limits = await this.getLimits(restaurantId);
    const current = await Table.countDocuments({ restaurantId });
    return { allowed: current < limits.maxTables, limit: limits.maxTables, current };
  }

  static async checkCanAddLocation(ownerId: string): Promise<{ allowed: boolean; limit: number; current: number }> {
    // Locations are scoped to owner, not just one restaurant. We check the primary subscription.
    // For simplicity, we get the first restaurant owned by this owner.
    const firstRest = await Restaurant.findOne({ ownerId });
    if (!firstRest) return { allowed: true, limit: 1, current: 0 }; // They have 0, they can definitely add 1.

    const limits = await this.getLimits(firstRest._id.toString());
    const current = await Restaurant.countDocuments({ ownerId });
    return { allowed: current < limits.maxLocations, limit: limits.maxLocations, current };
  }
}
