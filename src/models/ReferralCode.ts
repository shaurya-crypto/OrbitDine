import mongoose, { Schema, Document, Types } from "mongoose";

export interface IReferralCode extends Document {
  restaurantId: Types.ObjectId; // Owner of the code
  code: string;
  usageCount: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ReferralCodeSchema = new Schema<IReferralCode>(
  {
    restaurantId: { type: Schema.Types.ObjectId, ref: "Restaurant", required: true, unique: true },
    code: { type: String, required: true, unique: true },
    usageCount: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.models.ReferralCode || mongoose.model<IReferralCode>("ReferralCode", ReferralCodeSchema);
