import mongoose, { Schema, Document } from "mongoose";

export interface IAnalyticsAudit extends Document {
  event: string;
  startedAt: Date;
  finishedAt: Date;
  durationMs: number;
  changedCollections: string[];
  oldValues: any;
  newValues: any;
  createdAt: Date;
}

const AnalyticsAuditSchema = new Schema<IAnalyticsAudit>(
  {
    event: { type: String, required: true },
    startedAt: { type: Date, required: true },
    finishedAt: { type: Date, required: true },
    durationMs: { type: Number, required: true },
    changedCollections: [{ type: String }],
    oldValues: { type: Schema.Types.Mixed },
    newValues: { type: Schema.Types.Mixed },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export default mongoose.models.AnalyticsAudit || mongoose.model<IAnalyticsAudit>("AnalyticsAudit", AnalyticsAuditSchema);
