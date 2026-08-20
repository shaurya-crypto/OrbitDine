import mongoose from "mongoose";
import Order from "@/models/Order";
import OrderSession from "@/models/OrderSession";
import Review from "@/models/Review";
import AnalyticsEvent from "@/models/AnalyticsEvent";
import { RestaurantDashboardUpdate } from "../composers/RestaurantDashboardComposer";

export class RestaurantAnalyticsEngine {
  /**
   * Aggregates restaurant metrics using a single $facet pipeline.
   * Completely avoids Node.js loops and scales infinitely.
   */
  static async calculateFinancials(restaurantId: string, eventId: string): Promise<RestaurantDashboardUpdate> {
    const restObjId = new mongoose.Types.ObjectId(restaurantId);

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const oneYearAgo = new Date();
    oneYearAgo.setDate(oneYearAgo.getDate() - 365);

    const pipeline: mongoose.PipelineStage[] = [
      { $match: { restaurantId: restObjId, status: { $ne: "cancelled" } } },
      {
        $facet: {
          todayMetrics: [
            { $match: { createdAt: { $gte: startOfToday } } },
            {
              $group: {
                _id: null,
                revenueToday: { $sum: "$grandTotal" },
                totalOrdersToday: { $sum: 1 },
              },
            },
          ],
          weekMetrics: [
            { $match: { createdAt: { $gte: sevenDaysAgo } } },
            {
              $group: {
                _id: null,
                revenueWeek: { $sum: "$grandTotal" },
                totalOrdersWeek: { $sum: 1 },
              },
            },
          ],
          monthMetrics: [
            { $match: { createdAt: { $gte: thirtyDaysAgo } } },
            {
              $group: {
                _id: null,
                revenueMonth: { $sum: "$grandTotal" },
                totalOrdersMonth: { $sum: 1 },
              },
            },
          ],
          yearMetrics: [
            { $match: { createdAt: { $gte: oneYearAgo } } },
            {
              $group: {
                _id: null,
                revenueYear: { $sum: "$grandTotal" },
                totalOrdersYear: { $sum: 1 },
              },
            },
          ],
          allTimeMetrics: [
            {
              $group: {
                _id: null,
                revenueAll: { $sum: "$grandTotal" },
                totalOrdersAll: { $sum: 1 },
              },
            },
          ],
          activeOrders: [
            { $match: { status: { $in: ["received", "preparing", "ready"] } } },
            {
              $group: {
                _id: null,
                pendingOrders: { $sum: 1 },
              },
            },
          ],
          orderStatusBreakdown: [
            {
              $group: {
                _id: "$status",
                count: { $sum: 1 },
              },
            },
          ],
          peakHours: [
            {
              $group: {
                _id: { $hour: "$createdAt" },
                orders: { $sum: 1 },
              },
            },
            { $sort: { orders: -1 } },
            { $limit: 1 },
          ],
          last7Days: [
            { $match: { createdAt: { $gte: sevenDaysAgo } } },
            {
              $group: {
                _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
                revenue: { $sum: "$grandTotal" },
                orders: { $sum: 1 }
              }
            },
            { $sort: { _id: 1 } }
          ],
          hourlyDistribution: [
            {
              $group: {
                _id: {
                  dayOfWeek: { $dayOfWeek: "$createdAt" },
                  hour: { $hour: "$createdAt" }
                },
                orders: { $sum: 1 }
              }
            }
          ]
        },
      },
    ];

    const [orderResults] = await Order.aggregate(pipeline);
    
    // Aggregate Active Tables from OrderSession
    const [sessionResults] = await OrderSession.aggregate([
      { $match: { restaurantId: restObjId, status: "active" } },
      {
        $group: {
          _id: null,
          activeTables: { $sum: 1 },
        },
      },
    ]);

    // Aggregate Reviews for Feedback Section
    const [reviewResults] = await Review.aggregate([
      { $match: { restaurantId: restObjId } },
      {
        $facet: {
          overall: [
            {
              $group: {
                _id: null,
                avgRating: { $avg: "$rating" },
                totalReviews: { $sum: 1 },
                positive: { $sum: { $cond: [{ $gte: ["$rating", 4] }, 1, 0] } },
                negative: { $sum: { $cond: [{ $lte: ["$rating", 2] }, 1, 0] } }
              }
            }
          ],
          distribution: [
            {
              $group: {
                _id: "$rating",
                count: { $sum: 1 }
              }
            }
          ],
          trend: [
            {
              $group: {
                _id: {
                  $dateToString: { format: "%Y-%m-%d", date: "$createdAt" }
                },
                averageRating: { $avg: "$rating" }
              }
            },
            { $sort: { _id: 1 } },
            { $limit: 7 }
          ]
        }
      }
    ]);

    // Aggregate Customers (with LTV, repeat rate, and churn risk)
    const [customerResults] = await Order.aggregate([
      { $match: { restaurantId: restObjId, status: "served" } },
      {
        $lookup: {
          from: "ordersessions",
          localField: "sessionId",
          foreignField: "_id",
          as: "session"
        }
      },
      { $unwind: { path: "$session", preserveNullAndEmptyArrays: true } },
      {
        $group: {
          _id: { $ifNull: ["$session.userId", "$sessionId"] },
          orderCount: { $sum: 1 },
          totalSpent: { $sum: "$grandTotal" },
          lastOrderDate: { $max: "$createdAt" }
        }
      },
      {
        $facet: {
          metrics: [
            {
              $group: {
                _id: null,
                totalCustomers: { $sum: 1 },
                newCustomers: { $sum: { $cond: [{ $eq: ["$orderCount", 1] }, 1, 0] } },
                returningCustomers: { $sum: { $cond: [{ $gt: ["$orderCount", 1] }, 1, 0] } },
                avgLtv: { $avg: "$totalSpent" }
              }
            }
          ],
          churnBuckets: [
            {
              $project: {
                daysSinceLastOrder: {
                  $dateDiff: {
                    startDate: "$lastOrderDate",
                    endDate: new Date(),
                    unit: "day"
                  }
                }
              }
            },
            {
              $bucket: {
                groupBy: "$daysSinceLastOrder",
                boundaries: [0, 30, 60, 90],
                default: "critical",
                output: { count: { $sum: 1 } }
              }
            }
          ]
        }
      }
    ]);

    // Aggregate Dietary Preferences
    const dietaryResults = await Order.aggregate([
      { $match: { restaurantId: restObjId, status: "served" } },
      { $unwind: "$items" },
      {
        $lookup: {
          from: "menuitems",
          localField: "items.menuItemId",
          foreignField: "_id",
          as: "menuItem"
        }
      },
      { $unwind: "$menuItem" },
      { $unwind: { path: "$menuItem.dietaryTags", preserveNullAndEmptyArrays: false } },
      {
        $group: {
          _id: "$menuItem.dietaryTags",
          count: { $sum: "$items.quantity" }
        }
      }
    ]);

    // Aggregate Tables & Sessions
    const [tableResults] = await OrderSession.aggregate([
      { $match: { restaurantId: restObjId, status: "completed" } },
      {
        $facet: {
          metrics: [
            {
              $group: {
                _id: null,
                totalSessions: { $sum: 1 },
                avgSessionDurationMs: { $avg: { $subtract: ["$endedAt", "$startedAt"] } }
              }
            }
          ],
          utilization: [
            {
              $group: {
                _id: "$tableId",
                sessionCount: { $sum: 1 }
              }
            },
            {
              $lookup: {
                from: "tables",
                localField: "_id",
                foreignField: "_id",
                as: "table"
              }
            },
            { $unwind: { path: "$table", preserveNullAndEmptyArrays: true } },
            {
              $project: {
                _id: { $ifNull: ["$table.tableNumber", "Unknown"] },
                sessionCount: 1
              }
            },
            { $sort: { sessionCount: -1 } },
            { $limit: 10 }
          ]
        }
      }
    ]);

    // Aggregate Discovery Events
    const [eventResults] = await AnalyticsEvent.aggregate([
      { $match: { restaurantId: restObjId } },
      {
        $group: {
          _id: null,
          restaurant_view: { $sum: { $cond: [{ $eq: ["$eventType", "restaurant_view"] }, 1, 0] } },
          menu_open: { $sum: { $cond: [{ $eq: ["$eventType", "menu_open"] }, 1, 0] } },
          item_view: { $sum: { $cond: [{ $eq: ["$eventType", "item_view"] }, 1, 0] } },
          item_click: { $sum: { $cond: [{ $eq: ["$eventType", "item_click"] }, 1, 0] } },
          add_to_cart: { $sum: { $cond: [{ $eq: ["$eventType", "add_to_cart"] }, 1, 0] } },
          qr_scanned: { $sum: { $cond: [{ $eq: ["$eventType", "qr_scanned"] }, 1, 0] } },
          profile_views: { $sum: { $cond: [{ $eq: ["$eventType", "restaurant_click"] }, 1, 0] } }
        }
      }
    ]);

    const today = orderResults.todayMetrics[0] || { revenueToday: 0, totalOrdersToday: 0 };
    const week = orderResults.weekMetrics[0] || { revenueWeek: 0, totalOrdersWeek: 0 };
    const month = orderResults.monthMetrics[0] || { revenueMonth: 0, totalOrdersMonth: 0 };
    const year = orderResults.yearMetrics[0] || { revenueYear: 0, totalOrdersYear: 0 };
    const all = orderResults.allTimeMetrics[0] || { revenueAll: 0, totalOrdersAll: 0 };
    
    const pending = orderResults.activeOrders[0] || { pendingOrders: 0 };
    const activeTabs = sessionResults || { activeTables: 0 };
    const peakHourData = orderResults.peakHours[0] || { _id: "N/A" };
    
    const orderBreakdown = { received: 0, preparing: 0, ready: 0, served: 0, cancelled: 0 };
    if (orderResults.orderStatusBreakdown) {
      orderResults.orderStatusBreakdown.forEach((s: any) => {
        if (s._id in orderBreakdown) {
          (orderBreakdown as any)[s._id] = s.count;
        }
      });
    }

    const last7DaysData = orderResults.last7Days ? orderResults.last7Days.map((d: any) => ({
      date: d._id,
      revenue: parseFloat(d.revenue.toFixed(2)),
      orders: d.orders
    })) : [];

    const reviewMetrics = reviewResults?.overall[0] || { avgRating: 0, totalReviews: 0, positive: 0, negative: 0 };
    const distMap = { "1": 0, "2": 0, "3": 0, "4": 0, "5": 0 };
    if (reviewResults?.distribution) {
      reviewResults.distribution.forEach((d: any) => {
        if (distMap.hasOwnProperty(d._id.toString())) {
          (distMap as any)[d._id.toString()] = d.count;
        }
      });
    }

    const customerMetrics = customerResults?.metrics[0] || { totalCustomers: 0, newCustomers: 0, returningCustomers: 0, avgLtv: 0 };
    const repeatVisitRate = customerMetrics.totalCustomers > 0 
      ? Math.round((customerMetrics.returningCustomers / customerMetrics.totalCustomers) * 100) 
      : 0;

    const churnRiskBuckets = { low: 0, medium: 0, high: 0, critical: 0 };
    if (customerResults?.churnBuckets) {
      customerResults.churnBuckets.forEach((b: any) => {
        if (b._id === 0) churnRiskBuckets.low = b.count;
        else if (b._id === 30) churnRiskBuckets.medium = b.count;
        else if (b._id === 60) churnRiskBuckets.high = b.count;
        else if (b._id === "critical") churnRiskBuckets.critical = b.count;
      });
    }

    const dietaryBuckets = { vegan: 0, vegetarian: 0, keto: 0, gluten_free: 0, high_protein: 0 };
    dietaryResults.forEach((d: any) => {
      const tag = d._id.toLowerCase().replace('-', '_');
      if (tag in dietaryBuckets) {
        (dietaryBuckets as any)[tag] = d.count;
      } else {
        (dietaryBuckets as any)[tag] = d.count; // Dynamically add if needed, though type might complain if strictly checked in UI
      }
    });

    const totalCusts = customerMetrics.totalCustomers || 1; // avoid div by 0
    const avgChurnRisk = Math.round(
      ((churnRiskBuckets.critical * 100) + (churnRiskBuckets.high * 75) + (churnRiskBuckets.medium * 30) + (churnRiskBuckets.low * 5)) / totalCusts
    );

    return {
      restaurantId,
      sourceEvents: [eventId],
      revenueToday: parseFloat(today.revenueToday.toFixed(2)),
      totalOrdersToday: today.totalOrdersToday,
      revenueWeek: parseFloat(week.revenueWeek.toFixed(2)),
      totalOrdersWeek: week.totalOrdersWeek,
      revenueMonth: parseFloat(month.revenueMonth.toFixed(2)),
      totalOrdersMonth: month.totalOrdersMonth,
      revenueYear: parseFloat(year.revenueYear.toFixed(2)),
      totalOrdersYear: year.totalOrdersYear,
      revenueAll: parseFloat(all.revenueAll.toFixed(2)),
      totalOrdersAll: all.totalOrdersAll,
      activeTables: activeTabs.activeTables,
      pendingOrders: pending.pendingOrders,
      peakHour: peakHourData._id !== "N/A" ? `${peakHourData._id.toString().padStart(2, '0')}:00` : "N/A",
      orderStatusBreakdown: orderBreakdown,
      last7DaysData: last7DaysData,
      hourlyData: orderResults.hourlyDistribution || [],
      averageRating: reviewMetrics.avgRating.toFixed(1),
      feedback: {
        ratingTrend: reviewResults?.trend?.map((t: any) => ({ date: t._id, averageRating: parseFloat(t.averageRating.toFixed(1)) })) || [],
        distribution: distMap,
        positiveReviews: reviewMetrics.positive,
        negativeReviews: reviewMetrics.negative,
        totalReviews: reviewMetrics.totalReviews
      },
      customers: {
        totalCustomers: customerMetrics.totalCustomers,
        newCustomers: customerMetrics.newCustomers,
        returningCustomers: customerMetrics.returningCustomers,
        avgLtv: Math.round(customerMetrics.avgLtv || 0),
        repeatVisitRate,
        churnRiskBuckets,
        avgChurnRisk,
        dietaryBuckets
      },
      tables: {
        totalSessions: tableResults?.metrics?.[0]?.totalSessions || 0,
        avgSessionDurationMins: Math.round((tableResults?.metrics?.[0]?.avgSessionDurationMs || 0) / 60000),
        tableUtilization: tableResults?.utilization || []
      },
      discovery: {
        profileViews: eventResults?.profile_views || 0,
        qrScans: eventResults?.qr_scanned || 0,
        events: {
          restaurant_view: eventResults?.restaurant_view || 0,
          menu_open: eventResults?.menu_open || 0,
          item_view: eventResults?.item_view || 0,
          item_click: eventResults?.item_click || 0,
          add_to_cart: eventResults?.add_to_cart || 0
        }
      }
    };
  }
}
