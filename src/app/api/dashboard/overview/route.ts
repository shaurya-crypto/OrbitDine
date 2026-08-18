import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import dbConnect from "@/lib/mongodb/db";
import RestaurantDashboardCache from "@/models/RestaurantDashboardCache";
import AnalyticsHealth from "@/models/AnalyticsHealth";
import OrderModel from "@/models/Order";

export async function GET(req: NextRequest) {
  try {
    await dbConnect();
    const restaurantId = req.nextUrl.searchParams.get("restaurantId");

    if (!restaurantId || !mongoose.Types.ObjectId.isValid(restaurantId)) {
      return NextResponse.json({ success: false, message: "Invalid restaurant ID" }, { status: 400 });
    }

    const restId = new mongoose.Types.ObjectId(restaurantId);

    // Read analytics entirely from cache
    const [cache, healthCache] = await Promise.all([
      RestaurantDashboardCache.findOne({ restaurantId: restId }).lean(),
      AnalyticsHealth.findOne({ restaurantId: restId }).lean() as any,
    ]);
    
    // Live queues for operations
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);
    
    const [ordersInQueue, readyOrders] = await Promise.all([
      OrderModel.countDocuments({ restaurantId: restId, status: { $in: ["received", "preparing"] }, createdAt: { $gte: todayStart, $lte: todayEnd } }),
      OrderModel.countDocuments({ restaurantId: restId, status: "ready", createdAt: { $gte: todayStart, $lte: todayEnd } })
    ]);

    const topSellingItems = (cache?.popularItems || []).slice(0, 5).map((item: any) => ({
      name: item.name,
      quantity: item.orders,
      revenue: item.revenue || 0
    }));

    return NextResponse.json({
      success: true,
      data: {
        revenueToday: cache?.revenueToday || 0,
        ordersToday: cache?.totalOrdersToday || 0,
        activeTables: cache?.activeTables || 0,
        avgOrderValue: cache?.totalOrdersToday ? (cache.revenueToday / cache.totalOrdersToday) : 0,
        avgTicketTime: healthCache?.avgPrepTimeMins ? Math.round(healthCache.avgPrepTimeMins) : 0,
        billsPending: cache?.pendingOrders || 0,
        ordersInQueue,
        readyOrders,
        topSellingItems,
        peakHours: cache?.hourlyData || []
      },
    }, { status: 200 });
  } catch (error: any) {
    console.error("Get Overview Error:", error);
    return NextResponse.json({ success: false, message: "Failed to retrieve overview stats", error: error.message }, { status: 500 });
  }
}
