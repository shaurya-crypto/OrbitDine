import mongoose, { Schema, Document } from "mongoose";

export interface IAnalyticsJob extends Document {
  eventType: string;
  triggerId?: string;
  durationMs: number;
  memoryUsedMb?: number;
  documentsProcessed?: number; // equivalent to documentsRead
  documentsWritten?: number;
  aggregationTimeMs?: number;
  cacheTimeMs?: number;
  databaseTimeMs?: number;
  queueWaitTimeMs?: number;
  networkTimeMs?: number;
  cpuTimeMs?: number;
  
  // LLM Observability
  llmLatencyMs?: number;
  llmTokensUsed?: number;
  llmProvider?: string;
  engineResults?: Record<string, unknown>;
  failureReason?: string;
  
  retryCount: number;
  retryReason?: string;
  workerId?: string;
  correlationId?: string;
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
    documentsProcessed: { type: Number }, // equivalent to documentsRead
    documentsWritten: { type: Number },
    aggregationTimeMs: { type: Number },
    cacheTimeMs: { type: Number },
    databaseTimeMs: { type: Number },
    queueWaitTimeMs: { type: Number },
    networkTimeMs: { type: Number },
    cpuTimeMs: { type: Number },
    
    // LLM Observability
    llmLatencyMs: { type: Number },
    llmTokensUsed: { type: Number },
    llmProvider: { type: String },
    engineResults: { type: Schema.Types.Mixed },
    failureReason: { type: String },
    
    retryCount: { type: Number, default: 0 },
    retryReason: { type: String },
    workerId: { type: String },
    correlationId: { type: String, index: true }, // Added index for fast lookups
    status: { type: String, enum: ["pending", "processing", "completed", "failed"], default: "pending" },
    error: { type: String },
  },
  { timestamps: true }
);

export default mongoose.models.AnalyticsJob || mongoose.model<IAnalyticsJob>("AnalyticsJob", AnalyticsJobSchema);
