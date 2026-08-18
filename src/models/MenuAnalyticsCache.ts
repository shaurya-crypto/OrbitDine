import mongoose, { Schema, Document } from "mongoose";

export interface IMenuAnalyticsCache extends Document {
  restaurantId: mongoose.Types.ObjectId;
  
  topSellingItems: any[];
  worstSellingItems: any[];
  categoryPerformance: any[];
  itemPerformance: any[];
  profitMetrics: any;
  marginMetrics: any;
  ratingMetrics: any;
  trendMetrics: any;

  // Cache Architecture Fields
  version: number;
  schemaVersion: string;
  generatedBy: string;
  generatedAt: Date;
  lastUpdated: Date;

  trending?: any[];
  hiddenGems?: any[];
}

const MenuAnalyticsCacheSchema = new Schema<IMenuAnalyticsCache>(
  {
    restaurantId: { type: Schema.Types.ObjectId, ref: "Restaurant", required: true, unique: true, index: true },

    topSellingItems: [{
      _id: { type: String, required: true },
      totalSold: { type: Number, default: 0 },
      revenue: { type: Number, default: 0 }
    }],
    worstSellingItems: [{
      _id: { type: String, required: true },
      totalSold: { type: Number, default: 0 },
      revenue: { type: Number, default: 0 }
    }],
    categoryPerformance: [{
      category: { type: String, required: true },
      revenue: { type: Number, default: 0 },
      orders: { type: Number, default: 0 }
    }],
    itemPerformance: [{
      _id: { type: String, required: true },
      views: { type: Number, default: 0 },
      addToCart: { type: Number, default: 0 },
      purchased: { type: Number, default: 0 }
    }],
    profitMetrics: {
      totalProfit: { type: Number, default: 0 },
      projectedProfit: { type: Number, default: 0 }
    },
    marginMetrics: {
      averageMargin: { type: Number, default: 0 },
      highestMarginItem: { type: String, default: "None" }
    },
    ratingMetrics: {
      averageItemRating: { type: Number, default: 0 },
      mostLovedItem: { type: String, default: "None" }
    },
    trendMetrics: {
      risingStars: [{ type: String }],
      decliningItems: [{ type: String }]
    },
    trending: [{ type: Schema.Types.Mixed }],
    hiddenGems: [{ type: Schema.Types.Mixed }],

    // Cache Architecture Fields
    version: { type: Number, default: 1 },
    schemaVersion: { type: String, default: "4.2D" },
    generatedBy: { type: String, default: "MenuAnalyticsComposer" },
    generatedAt: { type: Date, default: Date.now },
    lastUpdated: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.models.MenuAnalyticsCache || mongoose.model<IMenuAnalyticsCache>("MenuAnalyticsCache", MenuAnalyticsCacheSchema);
