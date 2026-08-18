import mongoose, { Schema, Document } from "mongoose";

export interface IRestaurantDashboardCache extends Document {
  restaurantId: mongoose.Types.ObjectId;
  
  revenueToday: number;
  totalOrdersToday: number;
  revenueWeek: number;
  totalOrdersWeek: number;
  revenueMonth: number;
  totalOrdersMonth: number;
  revenueYear: number;
  totalOrdersYear: number;
  revenueAll: number;
  totalOrdersAll: number;
  activeTables: number;
  pendingOrders: number;
  averageRating: string;
  peakHour: string;
  recentReviews: any[];
  hourlyData: any[];
  staffActivity: any;
  last7DaysData: any[];
  customers: any;
  tables: any;
  discovery: any;
  orderStatusBreakdown: any;
  feedback: any;
  
  lastUpdated: Date;
  
  // Cache Architecture Fields
  version: number;
  schemaVersion: string;
  generatedAt: Date;
  generatedBy: string;
  sourceEvents: string[];
  calculationVersion: string;
}

const RestaurantDashboardCacheSchema = new Schema<IRestaurantDashboardCache>(
  {
    restaurantId: { type: Schema.Types.ObjectId, ref: "Restaurant", index: true, unique: true, required: true },
    
    revenueToday: { type: Number, default: 0 },
    totalOrdersToday: { type: Number, default: 0 },
    revenueWeek: { type: Number, default: 0 },
    totalOrdersWeek: { type: Number, default: 0 },
    revenueMonth: { type: Number, default: 0 },
    totalOrdersMonth: { type: Number, default: 0 },
    revenueYear: { type: Number, default: 0 },
    totalOrdersYear: { type: Number, default: 0 },
    revenueAll: { type: Number, default: 0 },
    totalOrdersAll: { type: Number, default: 0 },
    activeTables: { type: Number, default: 0 },
    pendingOrders: { type: Number, default: 0 },
    averageRating: { type: String, default: "0.0" },
    peakHour: { type: String, default: "N/A" },
    recentReviews: { type: Schema.Types.Mixed, default: [] },
    hourlyData: { type: Schema.Types.Mixed, default: [] },
    staffActivity: { type: Schema.Types.Mixed, default: { online: 0 } },
    last7DaysData: { type: Schema.Types.Mixed, default: [] },
    customers: { type: Schema.Types.Mixed, default: { totalCustomers: 0, newCustomers: 0, returningCustomers: 0 } },
    tables: { type: Schema.Types.Mixed, default: { totalSessions: 0, avgSessionDurationMins: 0 } },
    discovery: { type: Schema.Types.Mixed, default: {} },
    orderStatusBreakdown: { type: Schema.Types.Mixed, default: { received: 0, preparing: 0, ready: 0, served: 0, cancelled: 0 } },
    feedback: { type: Schema.Types.Mixed, default: { ratingTrend: [] } },

    lastUpdated: { type: Date, default: Date.now },
    
    // Cache Architecture Fields
    version: { type: Number, default: 1 },
    schemaVersion: { type: String, default: "1.0" },
    generatedAt: { type: Date, default: Date.now },
    generatedBy: { type: String, default: "DashboardComposer" },
    sourceEvents: [{ type: String }],
    calculationVersion: { type: String, default: "4.2B" },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.RestaurantDashboardCache || mongoose.model<IRestaurantDashboardCache>("RestaurantDashboardCache", RestaurantDashboardCacheSchema);
