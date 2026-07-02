import mongoose, { Schema, Document } from "mongoose";

export interface IAnalyticsHealth extends Document {
  engine: "Customer" | "Restaurant" | "Forecast" | "Recommendation" | "Menu" | "Loyalty";
  status: "healthy" | "degraded" | "failing";
  lastRun: Date;
  lastError?: string;
  updatedAt: Date;
}

const AnalyticsHealthSchema = new Schema<IAnalyticsHealth>(
  {
    engine: { type: String, required: true, unique: true },
    status: { type: String, enum: ["healthy", "degraded", "failing"], default: "healthy" },
    lastRun: { type: Date, required: true },
    lastError: { type: String },
  },
  { timestamps: { createdAt: false, updatedAt: true } }
);

export default mongoose.models.AnalyticsHealth || mongoose.model<IAnalyticsHealth>("AnalyticsHealth", AnalyticsHealthSchema);
