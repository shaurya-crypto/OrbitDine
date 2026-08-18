import { NextResponse, NextRequest } from "next/server";
import connectToDatabase from "@/lib/mongodb/db";
import User from "@/models/User";
import Restaurant from "@/models/Restaurant";
import MenuItem from "@/models/MenuItem";
import { verifyAccessToken } from "@/lib/auth/jwt";
import { processSecurityPipeline } from "@/lib/security/pipeline";
import CustomerDashboardCache from "@/models/CustomerDashboardCache";
import RecommendationCache from "@/models/RecommendationCache";

export async function GET(req: NextRequest) {
  try {
    const pipeline = await processSecurityPipeline(req, {
      requireCsrf: false, // Not needed for GET
      rateLimit: { key: "customer_dashboard", limit: 60, windowMs: 60000 },
    });
    if (!pipeline.success) return pipeline.response;

    const token = req.cookies.get("accessToken")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    
    const decoded = await verifyAccessToken(token);
    if (!decoded || !decoded.userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectToDatabase();

    const user = await User.findById(decoded.userId)
      .populate("savedRestaurants", "name bannerImage cuisine type")
      .populate("favoriteItems", "name price image");

    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    // ═══ FAST DASHBOARD READ (NO AGGREGATIONS) ═══
    const cache = await CustomerDashboardCache.findOne({ userId: user._id }).lean();
    const recommendationDoc = await RecommendationCache.findOne({ userId: user._id }).lean();
    
    const recommendations = recommendationDoc ? recommendationDoc.recommendations : [];

    const tierThresholds = { bronze: 500, silver: 2000, gold: 5000, platinum: Infinity };
    const currentTier = user.rewardTier || "bronze";
    const currentPoints = user.loyaltyPoints || 0;
    const nextThreshold = tierThresholds[currentTier as keyof typeof tierThresholds] || 500;
    const loyaltyProgress = nextThreshold !== Infinity
      ? Math.min(100, Math.round((currentPoints / nextThreshold) * 100))
      : 100;

    // ═══ ACHIEVEMENT DEFINITIONS ═══
    const allAchievements = [
      { id: "first_order", label: "First Order 🎉", description: "Place your first order", threshold: "1 order" },
      { id: "ten_orders", label: "10 Orders 🔥", description: "Place 10 orders", threshold: "10 orders" },
      { id: "fifty_orders", label: "50 Orders 💎", description: "Place 50 orders", threshold: "50 orders" },
      { id: "food_explorer", label: "Food Explorer 🌍", description: "Visit 5 different restaurants", threshold: "5 restaurants" },
      { id: "loyal_customer", label: "Loyal Customer ❤️", description: "Place 20 orders", threshold: "20 orders" },
      { id: "big_spender", label: "Big Spender 💰", description: "Spend ₹10,000+", threshold: "₹10,000" },
      { id: "weekend_foodie", label: "Weekend Foodie 🍕", description: "Order mostly on weekends", threshold: ">50% weekend" },
      { id: "early_bird", label: "Early Bird 🌅", description: "Your favorite time is before noon", threshold: "Before 12 PM" },
      { id: "night_owl", label: "Night Owl 🦉", description: "Your favorite time is after 9 PM", threshold: "After 9 PM" },
      { id: "vip", label: "VIP Customer 👑", description: "30+ orders and ₹15,000+ spent", threshold: "30 orders, ₹15K" },
    ];

    const achievements = allAchievements.map(a => ({
      ...a,
      unlocked: (user.achievements || []).includes(a.id),
    }));

    return NextResponse.json({
      success: true,
      data: {
        profile: {
          fullName: user.fullName,
          email: user.email,
          phoneNumber: user.phoneNumber || "",
          profileImage: user.profileImage || "",
          totalSpent: cache?.totalSpent || user.totalSpent || 0,
          totalOrders: cache?.totalOrders || user.totalOrders || 0,
          averageOrderValue: cache?.averageOrderValue || user.averageOrderValue || 0,
          lastOrderDate: user.lastOrderDate || null,
          visitFrequency: user.visitFrequency || 0,
          loyaltyPoints: currentPoints,
          rewardTier: currentTier,
          customerSegment: cache?.customerSegment || user.customerSegment || "new_customer",
          lifetimeValue: cache?.lifetimeValue || user.lifetimeValue || 0,
          restaurantsVisited: user.achievements?.includes('food_explorer') ? '5+' : '1+',
          locationEnabled: user.locationEnabled || false,
          defaultCity: user.defaultCity || "",
        },
        recentOrders: cache?.recentOrders || [],
        savedRestaurants: user.savedRestaurants || [],
        favoriteItems: user.favoriteItems || [],
        recentReviews: cache?.recentReviews || [],
        monthlySpendingChart: cache?.monthlySpendingChart || [],
        favoriteHoursChart: cache?.favoriteHoursChart || [],
        favoriteRestaurant: cache?.preferredRestaurant || null,
        favoriteItem: cache?.favoriteItem || null,
        loyaltyProgress: {
          currentPoints,
          currentTier,
          nextThreshold: nextThreshold !== Infinity ? nextThreshold : null,
          progressPercent: loyaltyProgress,
        },
        achievements,
        recommendations,
      }
    });

  } catch (error) {
    console.error("Dashboard data error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
