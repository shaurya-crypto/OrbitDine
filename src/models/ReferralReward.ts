import mongoose, { Schema, Document, Types } from "mongoose";

export interface IReferralReward extends Document {
  referrerRestaurantId: Types.ObjectId; // Who referred
  referredRestaurantId: Types.ObjectId; // Who joined
  referralCodeId: Types.ObjectId;
  planPurchased: string; // The plan the referred user bought
  rewardType: "free_months" | "credit" | "discount";
  rewardValue: number; // e.g., 1 (month), 250 (credits)
  status: "pending" | "applied" | "void";
  createdAt: Date;
  updatedAt: Date;
}

const ReferralRewardSchema = new Schema<IReferralReward>(
  {
    referrerRestaurantId: { type: Schema.Types.ObjectId, ref: "Restaurant", required: true },
    referredRestaurantId: { type: Schema.Types.ObjectId, ref: "Restaurant", required: true },
    referralCodeId: { type: Schema.Types.ObjectId, ref: "ReferralCode", required: true },
    planPurchased: { type: String, required: true },
    rewardType: { type: String, enum: ["free_months", "credit", "discount"], required: true },
    rewardValue: { type: Number, required: true },
    status: { type: String, enum: ["pending", "applied", "void"], default: "pending" },
  },
  { timestamps: true }
);

export default mongoose.models.ReferralReward || mongoose.model<IReferralReward>("ReferralReward", ReferralRewardSchema);
