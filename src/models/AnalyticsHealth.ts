import mongoose, { Schema, Document } from "mongoose";

export interface IAnalyticsHealth extends Document {
  restaurantId: mongoose.Types.ObjectId;
  overallGrade: string;
  kitchenScore: number;
  serviceScore: number;
  customerScore: number;
  financialScore: number;
  growthScore: number;
  operationalScore: number;
  warnings: string[];
  recommendations: string[];
  avgPrepTimeMins: number;
  avgServeTimeMins: number;
  totalOrdersProcessed: number;

  // Cache Architecture Fields
  version: number;
  schemaVersion: string;
  generatedAt: Date;
  generatedBy: string;
  lastUpdated: Date;
  calculationVersion: string;
  expiresAt?: Date;
}

const AnalyticsHealthSchema = new Schema<IAnalyticsHealth>(
  {
    restaurantId: { type: Schema.Types.ObjectId, ref: "Restaurant", required: true, unique: true, index: true },
    overallGrade: { type: String, default: "N/A" },
    kitchenScore: { type: Number, default: 0 },
    serviceScore: { type: Number, default: 0 },
    customerScore: { type: Number, default: 0 },
    financialScore: { type: Number, default: 0 },
    growthScore: { type: Number, default: 0 },
    operationalScore: { type: Number, default: 0 },
    warnings: [{ type: String }],
    recommendations: [{ type: String }],
    avgPrepTimeMins: { type: Number, default: 0 },
    avgServeTimeMins: { type: Number, default: 0 },
    totalOrdersProcessed: { type: Number, default: 0 },

    // Cache Architecture Fields
    version: { type: Number, default: 1 },
    schemaVersion: { type: String, default: "4.2D" },
    generatedAt: { type: Date, default: Date.now },
    generatedBy: { type: String, default: "HealthComposer" },
    lastUpdated: { type: Date, default: Date.now },
    calculationVersion: { type: String, default: "4.2D" },
    expiresAt: { type: Date },
  },
  { timestamps: true }
);

export default mongoose.models.AnalyticsHealth || mongoose.model<IAnalyticsHealth>("AnalyticsHealth", AnalyticsHealthSchema);
