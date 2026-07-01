import mongoose, { Schema, Document, Types } from "mongoose";

export interface IInvoice extends Document {
  restaurantId: Types.ObjectId;
  subscriptionPaymentId: Types.ObjectId;
  invoiceNumber: string;
  amount: number;
  currency: string;
  status: "paid" | "open" | "void";
  billingPeriodStart: Date;
  billingPeriodEnd: Date;
  pdfUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const InvoiceSchema = new Schema<IInvoice>(
  {
    restaurantId: { type: Schema.Types.ObjectId, ref: "Restaurant", required: true },
    subscriptionPaymentId: { type: Schema.Types.ObjectId, ref: "SubscriptionPayment", required: true },
    invoiceNumber: { type: String, required: true, unique: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: "INR" },
    status: { type: String, enum: ["paid", "open", "void"], default: "paid" },
    billingPeriodStart: { type: Date, required: true },
    billingPeriodEnd: { type: Date, required: true },
    pdfUrl: { type: String }
  },
  { timestamps: true }
);

export default mongoose.models.Invoice || mongoose.model<IInvoice>("Invoice", InvoiceSchema);
