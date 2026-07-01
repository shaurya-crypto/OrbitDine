import mongoose, { Schema, Document, Types } from "mongoose";

export interface ISubscriptionPayment extends Document {
  restaurantId: Types.ObjectId;
  subscriptionId?: Types.ObjectId;
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  amount: number;
  currency: string;
  status: "created" | "captured" | "failed" | "refunded";
  planId: string;
  appliedCoupon?: Types.ObjectId;
  appliedCredits?: number;
  errorMessage?: string;
  createdAt: Date;
  updatedAt: Date;
}

const SubscriptionPaymentSchema = new Schema<ISubscriptionPayment>(
  {
    restaurantId: { type: Schema.Types.ObjectId, ref: "Restaurant", required: true },
    subscriptionId: { type: Schema.Types.ObjectId, ref: "Subscription" },
    razorpayOrderId: { type: String, required: true, unique: true },
    razorpayPaymentId: { type: String },
    razorpaySignature: { type: String },
    amount: { type: Number, required: true },
    currency: { type: String, default: "INR" },
    status: { type: String, enum: ["created", "captured", "failed", "refunded"], default: "created" },
    planId: { type: String, required: true },
    appliedCoupon: { type: Schema.Types.ObjectId, ref: "Coupon" },
    appliedCredits: { type: Number, default: 0 },
    errorMessage: { type: String }
  },
  { timestamps: true }
);

export default mongoose.models.SubscriptionPayment || mongoose.model<ISubscriptionPayment>("SubscriptionPayment", SubscriptionPaymentSchema);
