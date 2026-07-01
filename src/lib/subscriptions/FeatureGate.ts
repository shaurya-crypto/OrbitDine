import { PLANS, PlanID } from "@/config/plans";
import Subscription from "@/models/Subscription";

export class FeatureGate {
  /**
   * Retrieves the current active plan for a given restaurant.
   * If the subscription is expired or cancelled, it defaults to FREE_TRIAL but with limits.
   * Or we can return null to signify no access. The user requirement says "If expired, dashboard remains accessible, creation blocked."
   */
  static async getActivePlan(restaurantId: string): Promise<PlanID> {
    const sub = await Subscription.findOne({ restaurantId });
    if (!sub) return "FREE_TRIAL";

    // Check if Trial is expired or Active is past due
    const now = new Date();
    if (sub.status === "EXPIRED" || sub.status === "CANCELLED" || sub.status === "PAST_DUE") {
      // Return a base plan for expired state, or still return their plan but mark it inactive.
      // For FeatureGate, if they are expired, maybe they lose premium features.
      return "FREE_TRIAL"; 
    }

    if (sub.status === "TRIAL" && sub.trialEndsAt && now > sub.trialEndsAt) {
       // Trial expired
       return "FREE_TRIAL";
    }

    return sub.plan as PlanID;
  }

  static async canUse(restaurantId: string, feature: keyof typeof PLANS["ENTERPRISE"]["features"]): Promise<boolean> {
    const planId = await this.getActivePlan(restaurantId);
    const planConfig = PLANS[planId];
    return planConfig.features[feature] === true;
  }

  // Pre-bound convenience methods for common checks
  static async canUseAnalytics(restaurantId: string) { return this.canUse(restaurantId, "basicAnalytics"); }
  static async canUseAdvancedAnalytics(restaurantId: string) { return this.canUse(restaurantId, "advancedAnalytics"); }
  static async canUseMultiOutlet(restaurantId: string) { return this.canUse(restaurantId, "multiOutlet"); }
  static async canUsePrioritySupport(restaurantId: string) { return this.canUse(restaurantId, "prioritySupport"); }
  static async canUseBusinessReports(restaurantId: string) { return this.canUse(restaurantId, "businessInsights"); }
  static async canUseAIForecasting(restaurantId: string) { return this.canUse(restaurantId, "advancedAnalytics"); } // using advancedAnalytics as proxy
}
