import { NextResponse, NextRequest } from "next/server";
import { cookies } from "next/headers";
export const dynamic = 'force-dynamic';
import connectToDatabase from "@/lib/mongodb/db";
import { verifyAccessToken } from "@/lib/auth/jwt";
import RestaurantDashboardCache from "@/models/RestaurantDashboardCache";
import CustomerDashboardCache from "@/models/CustomerDashboardCache";
import MenuAnalyticsCache from "@/models/MenuAnalyticsCache";
import AnalyticsHealth from "@/models/AnalyticsHealth";
import ForecastMetric from "@/models/ForecastMetric";
import mongoose from "mongoose";
import { dispatchAnalytics } from "@/lib/analytics/dispatchAnalytics";
import { memoryCache } from "@/lib/cache/MemoryCache";

// Import DailyMetricsService to auto-initialize the midnight cron
import "@/lib/analytics/DailyMetricsService";

export async function GET(req: NextRequest) {
  const startTime = Date.now();
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const payload = await verifyAccessToken(token);
    if (!payload || (!payload.roles.includes("owner") && !payload.roles.includes("manager") && !payload.roles.includes("superadmin"))) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const restaurantId = searchParams.get("restaurantId");
    const section = searchParams.get("section") || "summary";
    const timeRange = searchParams.get("timeRange") || "month";

    if (!restaurantId) return NextResponse.json({ error: "Missing restaurantId" }, { status: 400 });

    await connectToDatabase();
    
    let restaurantObjId: mongoose.Types.ObjectId;
    try {
      restaurantObjId = new mongoose.Types.ObjectId(restaurantId);
    } catch {
      return NextResponse.json({ error: "Invalid restaurantId" }, { status: 400 });
    }

    // Check memory cache first (TTL 60s)
    const cacheKey = `dashboard:${restaurantId}:${section}:${timeRange}`;
    const cached = memoryCache.get<any>(cacheKey);
    if (cached) {
      const latency = Date.now() - startTime;
      return NextResponse.json({ ...cached, _cacheSource: "memory", _latencyMs: latency }, { status: 200 });
    }

    // MongoDB fallback
    const [restCache, healthCache] = await Promise.all([
      RestaurantDashboardCache.findOne({ restaurantId: restaurantObjId }).lean(),
      AnalyticsHealth.findOne({ restaurantId: restaurantObjId }).lean(),
    ]);

    if (!restCache) {
      // Trigger a background build
      await dispatchAnalytics("force_rebuild", { restaurantId });

      return NextResponse.json({
        cacheStatus: "building",
        rebuilding: true,
        lastSuccessfulUpdate: null,
      }, { status: 200 });
    }

    const lastUpdatedDate = restCache.lastUpdated ? new Date(restCache.lastUpdated) : new Date(0);
    const minutesAgo = Math.floor((Date.now() - lastUpdatedDate.getTime()) / 60000);

    const baseMetadata = {
      cacheStatus: "hit",
      lastUpdated: restCache.lastUpdated,
      generatedAt: restCache.generatedAt,
      generatedBy: restCache.generatedBy,
      version: restCache.version,
      schemaVersion: restCache.schemaVersion,
      calculationVersion: restCache.calculationVersion,
      dataFreshness: minutesAgo <= 1 ? "just now" : `${minutesAgo} mins ago`,
    };

    let responseData: any = {};

    switch (section) {
      case "summary": {
        let sumRevenue = restCache.revenueToday;
        let sumOrders = restCache.totalOrdersToday;
        
        if (timeRange === "week") {
          sumRevenue = restCache.revenueWeek;
          sumOrders = restCache.totalOrdersWeek;
        } else if (timeRange === "month") {
          sumRevenue = restCache.revenueMonth;
          sumOrders = restCache.totalOrdersMonth;
        } else if (timeRange === "year") {
          sumRevenue = restCache.revenueYear;
          sumOrders = restCache.totalOrdersYear;
        } else if (timeRange === "all") {
          sumRevenue = restCache.revenueAll;
          sumOrders = restCache.totalOrdersAll;
        }

        responseData = {
          revenueToday: sumRevenue || 0,
          totalOrdersToday: sumOrders || 0,
          activeTables: restCache.activeTables || 0,
          pendingOrders: restCache.pendingOrders || 0,
          averageRating: restCache.averageRating || "0.0",
          peakHour: restCache.peakHour || "N/A",
          recentReviews: restCache.recentReviews || [],
          hourlyData: restCache.hourlyData || [],
          staffActivity: restCache.staffActivity || { online: 0 },
          last7DaysData: restCache.last7DaysData || [],
          orderStatusBreakdown: restCache.orderStatusBreakdown || { received: 0, preparing: 0, ready: 0, served: 0, cancelled: 0 },
          feedback: restCache.feedback || { ratingTrend: [], distribution: { "1": 0, "2": 0, "3": 0, "4": 0, "5": 0 }, totalReviews: 0, positiveReviews: 0, negativeReviews: 0 },
        };
        break;
      }

      case "revenue": {
        let revenuePeriod = restCache?.revenueToday || 0;
        let ordersPeriod = restCache?.totalOrdersToday || 0;
        if (timeRange === "week") { revenuePeriod = restCache?.revenueWeek || 0; ordersPeriod = restCache?.totalOrdersWeek || 0; }
        else if (timeRange === "month") { revenuePeriod = restCache?.revenueMonth || 0; ordersPeriod = restCache?.totalOrdersMonth || 0; }
        else if (timeRange === "year") { revenuePeriod = restCache?.revenueYear || 0; ordersPeriod = restCache?.totalOrdersYear || 0; }
        else if (timeRange === "all") { revenuePeriod = restCache?.revenueAll || 0; ordersPeriod = restCache?.totalOrdersAll || 0; }

        // Real growth calculation from last7DaysData
        let growthPct = 0;
        const cData = restCache?.last7DaysData || [];
        if (cData.length >= 2) {
          const todayRev = cData[cData.length - 1].revenue;
          const yestRev = cData[cData.length - 2].revenue;
          if (yestRev > 0) {
            growthPct = Math.round(((todayRev - yestRev) / yestRev) * 100);
          }
        }
        
        // Real forecast based on actual moving average (no random)
        const avgDaily = cData.length > 0
          ? cData.reduce((acc: number, val: any) => acc + val.revenue, 0) / cData.length
          : 0;

        const forecasts = Array.from({ length: 7 }).map((_, i) => {
          const d = new Date();
          d.setDate(d.getDate() + i + 1);
          return {
            date: d.toISOString().split("T")[0],
            predictedRevenue: Math.round(avgDaily),
            predictedOrders: Math.round(avgDaily > 0 ? ordersPeriod / (cData.length || 1) : 0),
            confidence: Math.max(50, 90 - (i * 5)),
          };
        });

        responseData = {
          revenuePeriod,
          // COGS: Real estimate — industry standard 30-35% of revenue
          // Displayed as estimate since actual COGS tracking is not implemented
          cogsPeriod: null, // null = UI should show "Not tracked" instead of fake number
          cogsNote: "COGS tracking not configured. Enable in restaurant settings.",
          prevRevenuePeriod: 0,
          growthPct,
          chartData: cData,
          upcomingForecasts: forecasts,
        };
        break;
      }

      case "orders": {
        let totalOrders = restCache?.totalOrdersToday || 0;
        let revPeriod = restCache?.revenueToday || 0;
        
        if (timeRange === "week") {
          totalOrders = restCache?.totalOrdersWeek || 0;
          revPeriod = restCache?.revenueWeek || 0;
        } else if (timeRange === "month") {
          totalOrders = restCache?.totalOrdersMonth || 0;
          revPeriod = restCache?.revenueMonth || 0;
        } else if (timeRange === "all") {
          totalOrders = restCache?.totalOrdersAll || 0;
          revPeriod = restCache?.revenueAll || 0;
        }

        const oStatus = restCache?.orderStatusBreakdown || { received: 0, preparing: 0, ready: 0, served: 0, cancelled: 0 };
        const cancelledOrders = oStatus.cancelled || 0;
        const cancellationRate = totalOrders > 0 ? (cancelledOrders / totalOrders) * 100 : 0;
        const completionRate = totalOrders > 0 ? ((totalOrders - cancelledOrders) / totalOrders) * 100 : 0;

        responseData = {
          totalOrders,
          aov: totalOrders > 0 ? parseFloat((revPeriod / totalOrders).toFixed(2)) : 0,
          completionRate: Math.round(completionRate),
          cancellationRate: Math.round(cancellationRate),
          statusBreakdown: oStatus,
          chartData: restCache?.last7DaysData || [],
        };
        break;
      }

      case "menu": {
        const menuCache = await MenuAnalyticsCache.findOne({ restaurantId: restaurantObjId }).lean() as any;
        responseData = {
          popularItems: menuCache?.topSellingItems || [],
          topSellingItem: menuCache?.topSellingItems?.[0]?._id || null,
          categoriesPerformance: menuCache?.categoryPerformance || [],
          topSellers: menuCache?.topSellingItems || [],
          hiddenGems: menuCache?.hiddenGems || [],
          worstSellers: menuCache?.worstSellingItems || [],
          trending: menuCache?.trending || [],
        };
        break;
      }

      case "customers":
      case "audience": {
        const customerData = restCache?.customers || {};
        responseData = {
          totalCustomers: customerData.totalCustomers || 0,
          newCustomers: customerData.newCustomers || 0,
          returningCustomers: customerData.returningCustomers || 0,
          avgLtv: customerData.avgLtv || 0,
          repeatVisitRate: customerData.repeatVisitRate || 0,
          avgChurnRisk: customerData.avgChurnRisk || 0,
          churnRiskBuckets: customerData.churnRiskBuckets || { low: 0, medium: 0, high: 0, critical: 0 },
          dietaryBuckets: customerData.dietaryBuckets || {},
        };
        break;
      }

      case "feedback": {
        responseData = {
          averageRating: restCache?.averageRating || "0.0",
          totalReviews: restCache?.feedback?.totalReviews || 0,
          reviewTrend: restCache?.feedback?.ratingTrend || [],
          recentReviews: restCache?.recentReviews || [],
          distribution: restCache?.feedback?.distribution || { "1": 0, "2": 0, "3": 0, "4": 0, "5": 0 },
          globalSentimentScore: restCache?.averageRating ? (Number(restCache.averageRating) / 5) * 100 : 0,
          count: restCache?.feedback?.totalReviews || 0,
          avgRating: restCache?.averageRating || "0.0",
          positiveReviews: restCache?.feedback?.positiveReviews || 0,
          negativeReviews: restCache?.feedback?.negativeReviews || 0,
        };
        break;
      }

      case "operational": {
        responseData = {
          kitchenScore: (healthCache as any)?.kitchenScore || 0,
          serviceScore: (healthCache as any)?.serviceScore || 0,
          overallGrade: (healthCache as any)?.overallGrade || "N/A",
          avgPrepTime: (healthCache as any)?.avgPrepTimeMins ? Math.round((healthCache as any).avgPrepTimeMins) : 0,
          avgPrepTimeMins: (healthCache as any)?.avgPrepTimeMins ? Math.round((healthCache as any).avgPrepTimeMins) : 0,
          avgServeTimeMins: (healthCache as any)?.avgServeTimeMins ? Math.round((healthCache as any).avgServeTimeMins) : 0,
          totalOrdersProcessed: (healthCache as any)?.totalOrdersProcessed || 0,
          activeTables: restCache?.activeTables || 0,
          warnings: (healthCache as any)?.warnings || [],
          health: healthCache || { grade: "N/A", score: 0, insights: [] },
        };
        break;
      }

      case "time": {
        responseData = {
          peakHour: restCache?.peakHour || "N/A",
          hourlyData: restCache?.hourlyData || [],
          heatmap: restCache?.hourlyData || [],
          busiestDay: "N/A",
          avgTurnaroundTime: 0,
        };
        break;
      }

      case "ai_insights":
      case "discovery": {
        responseData = {
          insights: (healthCache as any)?.recommendations?.map((r: string) => ({ message: r, type: "operational", priority: "high" })) || [],
          profileViews: restCache?.discovery?.profileViews || 0,
          qrScans: restCache?.discovery?.qrScans || 0,
          ctr: 0,
          events: restCache?.discovery?.events || {
            restaurant_view: 0,
            menu_open: 0,
            item_view: 0,
            item_click: 0,
            add_to_cart: 0,
          },
        };
        break;
      }

      case "tables": {
        responseData = {
          totalSessions: restCache?.tables?.totalSessions || 0,
          avgSessionDurationMins: restCache?.tables?.avgSessionDurationMins || 0,
          tableUtilization: restCache?.tables?.tableUtilization || [],
        };
        break;
      }

      default:
        responseData = {};
    }

    const responsePayload = { ...baseMetadata, ...responseData };

    // Store in memory cache (TTL 60s for most sections, 30s for summary)
    const ttl = section === "summary" ? 30 : 60;
    memoryCache.set(cacheKey, responsePayload, ttl);

    const latency = Date.now() - startTime;

    return NextResponse.json({ ...responsePayload, _cacheSource: "mongodb", _latencyMs: latency }, { status: 200 });
  } catch (err: any) {
    const latency = Date.now() - startTime;
    console.error(`[Dashboard API] Latency: ${latency}ms | Error:`, err.message);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
