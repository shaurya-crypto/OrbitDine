import connectToDatabase from "@/lib/mongodb/db";
import Restaurant from "@/models/Restaurant";
import Subscription from "@/models/Subscription";
import { PLANS } from "@/config/plans";

export async function POST(req: Request) {
  try {
    await connectToDatabase();

    // Find all restaurants without a subscription
    const restaurants = await Restaurant.find().lean();
    
    let migratedCount = 0;
    
    for (const rest of restaurants) {
      const existingSub = await Subscription.findOne({ restaurantId: rest._id });
      if (!existingSub) {
        // Grant a free trial starting today
        await Subscription.create({
          restaurantId: rest._id,
          plan: "FREE_TRIAL",
          status: "TRIAL",
          billingCycle: "none",
          startedAt: new Date(),
          expiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days
          trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
          isFoundingPartner: false,
          autoRenew: false
        });
        migratedCount++;
      }
    }

    return new Response(JSON.stringify({ success: true, migratedCount }), { status: 200, headers: { "Content-Type": "application/json" } });
  } catch (error: any) {
    console.error("Migration failed:", error);
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
}
