import { NextResponse, NextRequest } from "next/server";
import { cookies } from "next/headers";
export const dynamic = 'force-dynamic';
import connectToDatabase from "@/lib/mongodb/db";
import Order from "@/models/Order";
import OrderSession from "@/models/OrderSession";
import MenuItem from "@/models/MenuItem";
import Review from "@/models/Review";
import AnalyticsEvent from "@/models/AnalyticsEvent";
import User from "@/models/User";
import CustomerCohort from "@/models/CustomerCohort";
import ForecastMetric from "@/models/ForecastMetric";
import { verifyAccessToken } from "@/lib/auth/jwt";
import RestaurantDashboardCache from "@/models/RestaurantDashboardCache";
import { calculateRestaurantHealth } from "@/lib/bi/RestaurantHealthService";
import { MenuIntelligenceService } from "@/lib/bi/MenuIntelligenceService";
import { AIFactory } from "@/lib/ai/AIFactory";
import mongoose from "mongoose";

export async function GET(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const payload = await verifyAccessToken(token);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    
    if (!payload.roles.includes("owner") && !payload.roles.includes("manager")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const restaurantId = searchParams.get("restaurantId");
    const section = searchParams.get("section") || "summary";
    const timeRange = searchParams.get("timeRange") || "today"; // today, week, month, year, all

    if (!restaurantId) return NextResponse.json({ error: "Missing restaurantId" }, { status: 400 });

    await connectToDatabase();

    let restaurantObjId: mongoose.Types.ObjectId;
    try {
      restaurantObjId = new mongoose.Types.ObjectId(restaurantId);
    } catch {
      return NextResponse.json({ error: "Invalid restaurantId" }, { status: 400 });
    }

    // Determine Date Boundaries
    const now = new Date();
    let startDate = new Date();
    let previousStartDate = new Date();
    let previousEndDate = new Date();

    if (timeRange === "today") {
      startDate.setHours(0, 0, 0, 0);
      previousStartDate = new Date(startDate);
      previousStartDate.setDate(previousStartDate.getDate() - 1);
      previousEndDate = new Date(startDate);
    } else if (timeRange === "week") {
      startDate.setDate(now.getDate() - 7);
      startDate.setHours(0, 0, 0, 0);
      previousStartDate = new Date(startDate);
      previousStartDate.setDate(previousStartDate.getDate() - 7);
      previousEndDate = new Date(startDate);
    } else if (timeRange === "month") {
      startDate.setDate(now.getDate() - 30);
      startDate.setHours(0, 0, 0, 0);
      previousStartDate = new Date(startDate);
      previousStartDate.setDate(previousStartDate.getDate() - 30);
      previousEndDate = new Date(startDate);
    } else if (timeRange === "year") {
      startDate.setDate(now.getDate() - 365);
      startDate.setHours(0, 0, 0, 0);
      previousStartDate = new Date(startDate);
      previousStartDate.setDate(previousStartDate.getDate() - 365);
      previousEndDate = new Date(startDate);
    } else if (timeRange === "all") {
      startDate = new Date(0);
      previousStartDate = new Date(0);
      previousEndDate = new Date(0);
    }

    // --- SUMMARY SECTION (For the Main Dashboard) ---
    if (section === "summary") {
      const cache = await RestaurantDashboardCache.findOne({ restaurantId: restaurantObjId }).lean();
      
      if (cache) {
        return NextResponse.json({
          revenueToday: cache.revenueToday,
          totalOrdersToday: cache.totalOrdersToday,
          activeTables: cache.activeTables,
          pendingOrders: cache.pendingOrders,
          averageRating: cache.averageRating,
          topSellingItem: cache.topSellingItem,
          peakHour: cache.peakHour,
          recentReviews: cache.recentReviews,
          hourlyData: cache.hourlyData,
          staffActivity: cache.staffActivity,
          last7DaysData: cache.last7DaysData,
          popularItems: cache.popularItems,
          orderStatusBreakdown: cache.orderStatusBreakdown,
          feedback: cache.feedback
        }, { status: 200 });
      }

      // Fallback if cache is missing
      const todayOrders = await Order.find({
        restaurantId: restaurantObjId,
        createdAt: { $gte: startDate }
      });

      let revenueToday = 0;
      let totalOrdersToday = 0;
      let pendingOrders = 0;

      todayOrders.forEach(order => {
        if (order.status !== "cancelled") {
          revenueToday += order.grandTotal;
          totalOrdersToday++;
          if (["received", "preparing"].includes(order.status)) pendingOrders++;
        }
      });

      const activeTablesCount = await OrderSession.countDocuments({
        restaurantId: restaurantObjId,
        status: "active"
      });

      // Popular item today
      const popularItemTodayAgg = await Order.aggregate([
        { $match: { restaurantId: restaurantObjId, createdAt: { $gte: startDate }, status: { $ne: "cancelled" } } },
        { $unwind: "$items" },
        { $group: { _id: "$items.name", totalSold: { $sum: "$items.quantity" } } },
        { $sort: { totalSold: -1 } },
        { $limit: 1 }
      ]);
      const topSellingItem = popularItemTodayAgg.length > 0 ? popularItemTodayAgg[0]._id : "None";

      // Reviews
      const recentReviews = await Review.find({ restaurantId: restaurantObjId })
        .sort({ createdAt: -1 })
        .limit(5)
        .populate("customerId", "fullName");
      
      const allReviews = await Review.aggregate([
        { $match: { restaurantId: restaurantObjId } },
        { $group: { _id: null, avgRating: { $avg: "$rating" } } }
      ]);
      const averageRating = allReviews.length > 0 ? allReviews[0].avgRating.toFixed(1) : "0.0";

      // Hourly data for sparkline
      const hourlyAggregation = await Order.aggregate([
        { $match: { restaurantId: restaurantObjId, createdAt: { $gte: startDate }, status: { $ne: "cancelled" } } },
        { $group: { _id: { $hour: "$createdAt" }, revenue: { $sum: "$grandTotal" } } },
        { $sort: { _id: 1 } }
      ]);

      const hourlyData = Array.from({ length: 24 }).map((_, i) => ({
        hour: `${i}:00`,
        revenue: hourlyAggregation.find(h => h._id === i)?.revenue || 0
      }));

      // Peak hour today
      const peakHour = hourlyAggregation.length > 0 ? `${hourlyAggregation[0]._id}:00` : "N/A";

      // Staff activity (basic summary for now)
      const onlineStaff = await User.countDocuments({ roles: { $in: ["staff", "kitchen", "manager"] } });

      // ----- NEW FIELDS FOR REVENUE CHARTS -----
      const weekStart = new Date(now);
      weekStart.setDate(weekStart.getDate() - 7);
      weekStart.setHours(0,0,0,0);
      
      const weekAggregation = await Order.aggregate([
        { $match: { restaurantId: restaurantObjId, createdAt: { $gte: weekStart }, status: { $ne: "cancelled" } } },
        { $group: { _id: { $dateToString: { format: "%m-%d", date: "$createdAt" } }, revenue: { $sum: "$grandTotal" } } },
        { $sort: { _id: 1 } }
      ]);
      const last7DaysData = weekAggregation.map(d => ({ date: d._id, revenue: d.revenue }));

      const popItemsAgg = await Order.aggregate([
        { $match: { restaurantId: restaurantObjId, createdAt: { $gte: weekStart }, status: { $ne: "cancelled" } } },
        { $unwind: "$items" },
        { $group: { _id: "$items.name", totalSold: { $sum: "$items.quantity" } } },
        { $sort: { totalSold: -1 } },
        { $limit: 5 }
      ]);
      const popularItems = popItemsAgg;

      const orderStatusBreakdown = { received: 0, preparing: 0, ready: 0, served: 0, cancelled: 0 };
      todayOrders.forEach(o => {
        const s = o.status as keyof typeof orderStatusBreakdown;
        if (orderStatusBreakdown[s] !== undefined) orderStatusBreakdown[s]++;
      });

      const ratingTrendAgg = await Review.aggregate([
        { $match: { restaurantId: restaurantObjId, createdAt: { $gte: weekStart } } },
        { $group: { _id: { $dateToString: { format: "%m-%d", date: "$createdAt" } }, rating: { $avg: "$rating" } } },
        { $sort: { _id: 1 } }
      ]);
      const feedback = { ratingTrend: ratingTrendAgg.map(d => ({ date: d._id, rating: d.rating.toFixed(1) })) };
      // ------------------------------------------

      return NextResponse.json({
        revenueToday,
        totalOrdersToday,
        activeTables: activeTablesCount,
        pendingOrders,
        averageRating,
        topSellingItem,
        peakHour,
        recentReviews,
        hourlyData,
        staffActivity: { online: onlineStaff },
        last7DaysData,
        popularItems,
        orderStatusBreakdown,
        feedback
      }, { status: 200 });
    }


    // --- 1. REVENUE ANALYTICS ---
    if (section === "revenue") {
      const ordersInPeriod = await Order.find({ restaurantId: restaurantObjId, createdAt: { $gte: startDate }, status: { $ne: "cancelled" } });
      const ordersInPrevPeriod = await Order.find({ restaurantId: restaurantObjId, createdAt: { $gte: previousStartDate, $lt: previousEndDate }, status: { $ne: "cancelled" } });

      let revenuePeriod = 0;
      let cogsPeriod = 0;
      
      ordersInPeriod.forEach(o => {
        revenuePeriod += o.grandTotal;
        cogsPeriod += o.cogs || 0; // Fallback to 0 if COGS not defined for legacy orders
      });

      const prevRevenuePeriod = ordersInPrevPeriod.reduce((sum, o) => sum + o.grandTotal, 0);
      const growthPct = prevRevenuePeriod > 0 ? ((revenuePeriod - prevRevenuePeriod) / prevRevenuePeriod) * 100 : (revenuePeriod > 0 ? 100 : 0);

      // Group by day for line/area chart
      const dailyAggregation = await Order.aggregate([
        { $match: { restaurantId: restaurantObjId, createdAt: { $gte: startDate }, status: { $ne: "cancelled" } } },
        { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, revenue: { $sum: "$grandTotal" }, orders: { $sum: 1 } } },
        { $sort: { _id: 1 } }
      ]);

      const chartData = dailyAggregation.map(d => ({
        date: d._id,
        revenue: d.revenue,
        orders: d.orders
      }));

      // Fetch forecast for UI (next 7 days)
      const forecastData = await ForecastMetric.find({ restaurantId: restaurantObjId })
        .sort({ date: 1 })
        .limit(7);

      // We map the future data to append it to the chartData or pass it separately
      const upcomingForecasts = forecastData.map(f => ({
        date: f.date,
        predictedRevenue: f.predictedRevenue,
        predictedOrders: f.predictedOrders,
        confidence: f.confidence
      }));

      return NextResponse.json({
        revenuePeriod,
        cogsPeriod, // Export the real COGS
        prevRevenuePeriod,
        growthPct: growthPct.toFixed(1),
        chartData,
        upcomingForecasts // new!
      }, { status: 200 });
    }

    // --- 2. ORDER ANALYTICS ---
    if (section === "orders") {
      const allOrders = await Order.find({ restaurantId: restaurantObjId, createdAt: { $gte: startDate } });
      const totalOrders = allOrders.length;
      
      const statusBreakdown = { received: 0, preparing: 0, ready: 0, served: 0, cancelled: 0 };
      let validRevenue = 0;
      let validOrdersCount = 0;

      allOrders.forEach(o => {
        const s = o.status as keyof typeof statusBreakdown;
        if (statusBreakdown[s] !== undefined) statusBreakdown[s]++;
        if (s !== "cancelled") {
          validRevenue += o.grandTotal;
          validOrdersCount++;
        }
      });

      const aov = validOrdersCount > 0 ? validRevenue / validOrdersCount : 0;
      const cancellationRate = totalOrders > 0 ? (statusBreakdown.cancelled / totalOrders) * 100 : 0;
      const completionRate = totalOrders > 0 ? (statusBreakdown.served / totalOrders) * 100 : 0;

      return NextResponse.json({
        totalOrders,
        statusBreakdown,
        aov,
        cancellationRate: cancellationRate.toFixed(1),
        completionRate: completionRate.toFixed(1)
      }, { status: 200 });
    }

    // --- 3. MENU INTELLIGENCE ---
    if (section === "menu") {
      const menuIntel = await MenuIntelligenceService.calculatePopularityScores(restaurantId);

      return NextResponse.json({
        topSellers: menuIntel.bestSellers,
        worstSellers: menuIntel.slowMovers,
        hiddenGems: menuIntel.hiddenGems,
        trending: menuIntel.trending
      }, { status: 200 });
    }

    // --- 4. CUSTOMER INTEL ---
    if (section === "customers") {
      const sessions = await OrderSession.aggregate([
        { $match: { restaurantId: restaurantObjId, createdAt: { $gte: startDate } } },
        { $group: { _id: "$userId", count: { $sum: 1 }, totalSpend: { $sum: { $sum: "$cart.itemTotal" } } } }
      ]);

      let registeredVisits = 0;
      let guestVisits = 0;
      let returningCustomers = 0;

      sessions.forEach(s => {
        if (s._id) {
          registeredVisits += s.count;
          if (s.count > 1) returningCustomers++;
        } else {
          guestVisits += s.count;
        }
      });

      // Fetch actual User objects linked to this restaurant (assuming we query by them having orders or saved)
      const allUsers = await User.find({
        $or: [
          { savedRestaurants: restaurantId },
          { followingRestaurants: restaurantId }
        ]
      });

      let totalLtv = 0;
      let totalChurnRisk = 0;
      const segments = { vip: 0, loyal: 0, regular: 0, churn_risk: 0, inactive: 0, new_customer: 0 };
      
      allUsers.forEach(u => {
        totalLtv += u.lifetimeValue || 0;
        totalChurnRisk += u.predictedChurnRisk || 0;
        const seg = u.customerSegment || "new_customer";
        if (segments[seg as keyof typeof segments] !== undefined) {
          segments[seg as keyof typeof segments]++;
        }
      });

      const avgLtv = allUsers.length > 0 ? totalLtv / allUsers.length : 0;
      const avgChurnRisk = allUsers.length > 0 ? totalChurnRisk / allUsers.length : 0;

      // Calculate percentage distribution
      const segmentDistribution = {
        vip: allUsers.length > 0 ? Math.round((segments.vip / allUsers.length) * 100) : 0,
        loyal: allUsers.length > 0 ? Math.round((segments.loyal / allUsers.length) * 100) : 0,
        regular: allUsers.length > 0 ? Math.round((segments.regular / allUsers.length) * 100) : 0,
        at_risk: allUsers.length > 0 ? Math.round(((segments.churn_risk + segments.inactive) / allUsers.length) * 100) : 0,
      };

      // Fetch Cohorts
      const cohorts = await CustomerCohort.find({ restaurantId: restaurantObjId }).sort({ cohortMonth: -1 }).limit(6);

      return NextResponse.json({
        totalCustomers: sessions.length,
        returningCustomers,
        newCustomers: sessions.length - returningCustomers,
        repeatVisitRate: sessions.length > 0 ? ((returningCustomers / sessions.length) * 100).toFixed(1) : 0,
        registeredVisits,
        guestVisits,
        avgLtv,
        avgChurnRisk: Math.round(avgChurnRisk),
        segmentDistribution,
        cohorts
      }, { status: 200 });
    }

    // --- 4.5 AUDIENCE DEEP DIVE ---
    if (section === "audience") {
      // 1. Top Customers
      const topCustomers = await User.find({
        $or: [
          { savedRestaurants: restaurantObjId },
          { followingRestaurants: restaurantObjId },
          { lastOrderDate: { $exists: true } } // Fallback to get some data if arrays are empty
        ]
      })
      .select("fullName email lifetimeValue averageOrderValue visitFrequency predictedChurnRisk customerSegment favoriteItems")
      .sort({ lifetimeValue: -1 })
      .limit(50)
      .lean();

      // 2. Churn Risk Distribution
      let churnRiskBuckets = { low: 0, medium: 0, high: 0, critical: 0 };
      topCustomers.forEach(c => {
        const risk = c.predictedChurnRisk || 0;
        if (risk < 20) churnRiskBuckets.low++;
        else if (risk < 50) churnRiskBuckets.medium++;
        else if (risk < 80) churnRiskBuckets.high++;
        else churnRiskBuckets.critical++;
      });

      // 3. Dietary Preferences (from favorite items)
      const favoriteItemIds = [...new Set(topCustomers.flatMap(c => (c.favoriteItems || []).map(id => id.toString())))];
      const menuItems = await MenuItem.find({ _id: { $in: favoriteItemIds } }).select("tags dietaryTags aiTags veg");
      
      const dietaryBuckets: Record<string, number> = { vegan: 0, vegetarian: 0, keto: 0, high_protein: 0, gluten_free: 0 };
      menuItems.forEach(item => {
         const allTags = [...(item.tags||[]), ...(item.dietaryTags||[]), ...(item.aiTags||[])].map((t: string) => t.toLowerCase());
         if (item.veg) dietaryBuckets.vegetarian++;
         if (allTags.some((t: string) => t.includes("vegan"))) dietaryBuckets.vegan++;
         if (allTags.some((t: string) => t.includes("keto"))) dietaryBuckets.keto++;
         if (allTags.some((t: string) => t.includes("protein"))) dietaryBuckets.high_protein++;
         if (allTags.some((t: string) => t.includes("gluten"))) dietaryBuckets.gluten_free++;
      });

      return NextResponse.json({
        topCustomers,
        churnRiskBuckets,
        dietaryBuckets
      }, { status: 200 });
    }

    // --- 5. REVIEW INTEL ---
    if (section === "feedback") {
      const reviews = await Review.find({ restaurantId: restaurantObjId, createdAt: { $gte: startDate } });
      const count = reviews.length;
      let sum = 0;
      let totalSentiment = 0;
      let sentimentCount = 0;
      const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
      const keywordMap: Record<string, { count: number, type: 'positive' | 'negative' | 'neutral' }> = {};
      
      reviews.forEach(r => {
        sum += r.rating;
        distribution[r.rating as keyof typeof distribution]++;
        
        if (r.sentimentScore !== undefined) {
          totalSentiment += r.sentimentScore;
          sentimentCount++;
        }

        if (r.keywords && Array.isArray(r.keywords)) {
          r.keywords.forEach((kw: string) => {
            if (!keywordMap[kw]) {
              // rough guess on keyword sentiment based on review rating
              keywordMap[kw] = { count: 0, type: r.rating >= 4 ? 'positive' : (r.rating <= 2 ? 'negative' : 'neutral') };
            }
            keywordMap[kw].count++;
          });
        }
      });

      const avgRating = count > 0 ? (sum / count).toFixed(1) : 0;
      const positiveReviews = distribution[4] + distribution[5];
      const negativeReviews = distribution[1] + distribution[2];
      
      // Convert -1.0 -> 1.0 to 0 -> 100
      const rawAvgSentiment = sentimentCount > 0 ? (totalSentiment / sentimentCount) : 0;
      const globalSentimentScore = Math.round((rawAvgSentiment + 1) * 50); 
      
      const keywords = Object.entries(keywordMap)
        .map(([text, data]) => ({ text, ...data }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 15);

      const reviewTrend = await Review.aggregate([
        { $match: { restaurantId: restaurantObjId, createdAt: { $gte: startDate } } },
        { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, avgRating: { $avg: "$rating" }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } }
      ]);

      return NextResponse.json({
        count,
        avgRating,
        distribution,
        positiveReviews,
        negativeReviews,
        globalSentimentScore,
        keywords,
        reviewTrend
      }, { status: 200 });
    }

    // --- 6. DISCOVERY ANALYTICS ---
    if (section === "discovery") {
      const events = await AnalyticsEvent.aggregate([
        { $match: { restaurantId: restaurantObjId, createdAt: { $gte: startDate } } },
        { $group: { _id: "$eventType", count: { $sum: 1 } } }
      ]);

      const eventMap = {
        restaurant_view: 0,
        menu_open: 0,
        item_view: 0,
        item_click: 0,
        add_to_cart: 0
      };

      events.forEach(e => {
        if (eventMap[e._id as keyof typeof eventMap] !== undefined) {
          eventMap[e._id as keyof typeof eventMap] = e.count;
        }
      });

      return NextResponse.json({
        events: eventMap
      }, { status: 200 });
    }

    // --- 7. TABLE ANALYTICS ---
    if (section === "tables") {
      const sessions = await OrderSession.find({ restaurantId: restaurantObjId, createdAt: { $gte: startDate } });
      let totalDurationMs = 0;
      let completedSessions = 0;

      sessions.forEach(s => {
        if (s.endedAt) {
          totalDurationMs += s.endedAt.getTime() - s.startedAt.getTime();
          completedSessions++;
        }
      });

      const avgSessionDurationMins = completedSessions > 0 ? (totalDurationMs / completedSessions) / 60000 : 0;

      // Table utilization
      const utilization = await OrderSession.aggregate([
        { $match: { restaurantId: restaurantObjId, createdAt: { $gte: startDate } } },
        { $group: { _id: "$tableId", sessionCount: { $sum: 1 } } }
      ]);

      return NextResponse.json({
        avgSessionDurationMins: Math.round(avgSessionDurationMins),
        totalSessions: sessions.length,
        tableUtilization: utilization
      }, { status: 200 });
    }

    // --- 8. TIME ANALYTICS ---
    if (section === "time") {
      const hourlyAggregation = await Order.aggregate([
        { $match: { restaurantId: restaurantObjId, createdAt: { $gte: startDate }, status: { $ne: "cancelled" } } },
        { $group: { _id: { dayOfWeek: { $dayOfWeek: "$createdAt" }, hour: { $hour: "$createdAt" } }, orders: { $sum: 1 } } },
      ]);

      const peakHourAgg = await Order.aggregate([
        { $match: { restaurantId: restaurantObjId, createdAt: { $gte: startDate }, status: { $ne: "cancelled" } } },
        { $group: { _id: { $hour: "$createdAt" }, orders: { $sum: 1 } } },
        { $sort: { orders: -1 } },
        { $limit: 1 }
      ]);

      return NextResponse.json({
        heatmap: hourlyAggregation,
        peakHour: peakHourAgg.length > 0 ? `${peakHourAgg[0]._id}:00` : "N/A"
      }, { status: 200 });
    }

    // --- 9. OPS INTEL ---
    if (section === "operational") {
      const orders = await Order.find({ restaurantId: restaurantObjId, createdAt: { $gte: startDate } });
      let prepTimeTotalMs = 0;
      let prepTimeCount = 0;

      let serveTimeTotalMs = 0;
      let serveTimeCount = 0;

      orders.forEach(o => {
        const received = o.statusHistory?.find((h: any) => h.status === "received");
        const ready = o.statusHistory?.find((h: any) => h.status === "ready");
        const served = o.statusHistory?.find((h: any) => h.status === "served");

        if (received && ready) {
          prepTimeTotalMs += ready.timestamp.getTime() - received.timestamp.getTime();
          prepTimeCount++;
        } else if (o.actualPrepTimeMs) {
          // Fallback to explicit field if it exists
          prepTimeTotalMs += o.actualPrepTimeMs;
          prepTimeCount++;
        }
        
        if (ready && served) {
          serveTimeTotalMs += served.timestamp.getTime() - ready.timestamp.getTime();
          serveTimeCount++;
        }
      });

      // Calculate health using our BI service
      const healthResult = await calculateRestaurantHealth(restaurantId);

      return NextResponse.json({
        avgPrepTimeMins: prepTimeCount > 0 ? Math.round((prepTimeTotalMs / prepTimeCount) / 60000) : 0,
        avgServeTimeMins: serveTimeCount > 0 ? Math.round((serveTimeTotalMs / serveTimeCount) / 60000) : 0,
        totalOrdersProcessed: orders.length,
        health: healthResult
      }, { status: 200 });
    }

    // --- 10. AI INSIGHTS ---
    if (section === "ai_insights") {
      const aiProvider = AIFactory.getProvider();
      const recommendations = await aiProvider.generateRecommendations(restaurantId);
      
      return NextResponse.json({
        recommendations
      }, { status: 200 });
    }

    return NextResponse.json({ error: "Invalid section" }, { status: 400 });

  } catch (error) {
    console.error("Analytics Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
