import mongoose, { Schema, Document } from "mongoose";

export interface IAdminPlatformCache extends Document {
  cacheKey: string; // "platform_kpis"
  
  totalRevenue: number;
  totalRestaurants: number;
  totalUsers: number;
  totalOrders: number;
  
  planDistribution: { name: string; count: number; mrr: number }[];
  growthData: { name: string; users: number; restaurants: number }[];
  
  // Cache Architecture Fields
  version: number;
  schemaVersion: string;
  generatedAt: Date;
  generatedBy: string;
  lastUpdated: Date;
  calculationVersion: string;
}

const AdminPlatformCacheSchema = new Schema<IAdminPlatformCache>(
  {
    cacheKey: { type: String, required: true, unique: true, default: "platform_kpis" },
    
    totalRevenue: { type: Number, default: 0 },
    totalRestaurants: { type: Number, default: 0 },
    totalUsers: { type: Number, default: 0 },
    totalOrders: { type: Number, default: 0 },
    
    planDistribution: [{ name: String, count: Number, mrr: Number }],
    growthData: [{ name: String, users: Number, restaurants: Number }],
    
    version: { type: Number, default: 1 },
    schemaVersion: { type: String, default: "1.0" },
    generatedAt: { type: Date, default: Date.now },
    generatedBy: { type: String, default: "AdminDashboardComposer" },
    lastUpdated: { type: Date, default: Date.now },
    calculationVersion: { type: String, default: "4.2D" },
  },
  { timestamps: true }
);

export default mongoose.models.AdminPlatformCache || mongoose.model<IAdminPlatformCache>("AdminPlatformCache", AdminPlatformCacheSchema);
