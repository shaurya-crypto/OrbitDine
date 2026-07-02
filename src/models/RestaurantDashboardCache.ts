import mongoose, { Schema, Document } from "mongoose";

export interface IRestaurantDashboardCache extends Document {
  restaurantId: mongoose.Types.ObjectId;
  
  revenueToday: number;
  totalOrdersToday: number;
  activeTables: number;
  pendingOrders: number;
  averageRating: string;
  topSellingItem: string;
  peakHour: string;
  recentReviews: any[];
  hourlyData: { hour: string; revenue: number }[];
  staffActivity: { online: number };
  last7DaysData: { date: string; revenue: number }[];
  popularItems: any[];
  orderStatusBreakdown: { received: number; preparing: number; ready: number; served: number; cancelled: number };
  feedback: { ratingTrend: { date: string; rating: string }[] };
  
  lastUpdated: Date;
}

const RestaurantDashboardCacheSchema = new Schema<IRestaurantDashboardCache>(
  {
    restaurantId: { type: Schema.Types.ObjectId, ref: "Restaurant", index: true, unique: true, required: true },
    
    revenueToday: { type: Number, default: 0 },
    totalOrdersToday: { type: Number, default: 0 },
    activeTables: { type: Number, default: 0 },
    pendingOrders: { type: Number, default: 0 },
    averageRating: { type: String, default: "0.0" },
    topSellingItem: { type: String, default: "None" },
    peakHour: { type: String, default: "N/A" },
    recentReviews: { type: Schema.Types.Mixed, default: [] },
    hourlyData: { type: Schema.Types.Mixed, default: [] },
    staffActivity: { type: Schema.Types.Mixed, default: { online: 0 } },
    last7DaysData: { type: Schema.Types.Mixed, default: [] },
    popularItems: { type: Schema.Types.Mixed, default: [] },
    orderStatusBreakdown: { type: Schema.Types.Mixed, default: { received: 0, preparing: 0, ready: 0, served: 0, cancelled: 0 } },
    feedback: { type: Schema.Types.Mixed, default: { ratingTrend: [] } },

    lastUpdated: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.RestaurantDashboardCache || mongoose.model<IRestaurantDashboardCache>("RestaurantDashboardCache", RestaurantDashboardCacheSchema);
