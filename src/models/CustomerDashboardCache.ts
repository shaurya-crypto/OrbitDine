import mongoose, { Schema, Document } from "mongoose";

export interface ICustomerDashboardCache extends Document {
  userId: mongoose.Types.ObjectId;
  
  totalSpent: number;
  totalOrders: number;
  averageOrderValue: number;
  lifetimeValue: number;
  
  preferredRestaurant?: {
    id: mongoose.Types.ObjectId;
    name: string;
    image: string;
    visits: number;
  };
  favoriteItem?: {
    name: string;
    count: number;
  };
  monthlySpendingChart: { month: string; amount: number }[];
  favoriteHoursChart: { hour: string; orders: number }[];
  
  customerSegment: string;
  churnRisk: number;
  lastUpdated: Date;
}

const CustomerDashboardCacheSchema = new Schema<ICustomerDashboardCache>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", index: true, unique: true, required: true },
    
    totalSpent: { type: Number, default: 0 },
    totalOrders: { type: Number, default: 0 },
    averageOrderValue: { type: Number, default: 0 },
    lifetimeValue: { type: Number, default: 0 },
    
    preferredRestaurant: {
      id: { type: Schema.Types.ObjectId, ref: "Restaurant" },
      name: String,
      image: String,
      visits: Number,
    },
    favoriteItem: {
      name: String,
      count: Number,
    },
    monthlySpendingChart: [{ month: String, amount: Number }],
    favoriteHoursChart: [{ hour: String, orders: Number }],
    
    customerSegment: { type: String, default: "new_customer" },
    churnRisk: { type: Number, default: 0 },
    lastUpdated: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.CustomerDashboardCache || mongoose.model<ICustomerDashboardCache>("CustomerDashboardCache", CustomerDashboardCacheSchema);
