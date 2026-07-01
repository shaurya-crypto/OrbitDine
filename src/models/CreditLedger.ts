import mongoose, { Schema, Document, Types } from "mongoose";

export interface ICreditLedger extends Document {
  restaurantId: Types.ObjectId;
  amount: number; // positive for addition, negative for deduction
  currency: string;
  source: "referral" | "refund" | "promo" | "payment";
  description: string;
  referenceId?: string; // Optional ID for the related entity (e.g. ReferralReward ID, Payment ID)
  createdAt: Date;
  updatedAt: Date;
}

const CreditLedgerSchema = new Schema<ICreditLedger>(
  {
    restaurantId: { type: Schema.Types.ObjectId, ref: "Restaurant", required: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: "INR" },
    source: { type: String, enum: ["referral", "refund", "promo", "payment"], required: true },
    description: { type: String, required: true },
    referenceId: { type: String },
  },
  { timestamps: true }
);

export default mongoose.models.CreditLedger || mongoose.model<ICreditLedger>("CreditLedger", CreditLedgerSchema);
