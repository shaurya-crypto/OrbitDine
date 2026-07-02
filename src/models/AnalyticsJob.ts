import mongoose, { Schema, Document } from "mongoose";

export interface IAnalyticsJob extends Document {
  eventType: string;
  triggerId?: string;
  durationMs: number;
  memoryUsedMb?: number;
  documentsProcessed?: number;
  aggregationTimeMs?: number;
  retryCount: number;
  status: "pending" | "processing" | "completed" | "failed";
  error?: string;
  createdAt: Date;
  updatedAt: Date;
}

const AnalyticsJobSchema = new Schema<IAnalyticsJob>(
  {
    eventType: { type: String, required: true },
    triggerId: { type: String }, // e.g., orderId, userId
    durationMs: { type: Number, default: 0 },
    memoryUsedMb: { type: Number },
    documentsProcessed: { type: Number },
    aggregationTimeMs: { type: Number },
    retryCount: { type: Number, default: 0 },
    status: { type: String, enum: ["pending", "processing", "completed", "failed"], default: "pending" },
    error: { type: String },
  },
  { timestamps: true }
);

export default mongoose.models.AnalyticsJob || mongoose.model<IAnalyticsJob>("AnalyticsJob", AnalyticsJobSchema);
