import { NextRequest, NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb/db";
import crypto from "crypto";
import mongoose from "mongoose";
import SubscriptionPayment from "@/models/SubscriptionPayment";
import Subscription from "@/models/Subscription";
import Invoice from "@/models/Invoice";
import AnalyticsEvent from "@/models/AnalyticsEvent";
import { PLANS, PlanID } from "@/config/plans";
import { dispatchAnalytics } from "@/lib/analytics/dispatchAnalytics";

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("x-razorpay-signature");

    if (!signature) {
      return NextResponse.json({ error: "No signature" }, { status: 400 });
    }

    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!webhookSecret) {
      console.error("RAZORPAY_WEBHOOK_SECRET is missing");
      return NextResponse.json({ error: "Server misconfiguration" }, { status: 500 });
    }

    // Verify webhook signature
    const expectedSignature = crypto
      .createHmac("sha256", webhookSecret)
      .update(rawBody)
      .digest("hex");

    if (expectedSignature !== signature) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }

    const event = JSON.parse(rawBody);
    await connectToDatabase();

    // ═══ PAYMENT CAPTURED ═══
    if (event.event === "payment.captured") {
      const paymentEntity = event.payload.payment.entity;
      const orderId = paymentEntity.order_id;
      const paymentId = paymentEntity.id;
      
      const notes = paymentEntity.notes;
      const restaurantId = notes?.restaurantId;
      const planId = notes?.planId as PlanID;

      // ATOMIC IDEMPOTENT CHECK: Only transition if status is NOT already "captured"
      // If this returns null, the payment was already processed — no race condition possible
      const paymentRecord = await SubscriptionPayment.findOneAndUpdate(
        { razorpayOrderId: orderId, status: { $ne: "captured" } },
        { 
          $set: { 
            status: "captured", 
            razorpayPaymentId: paymentId,
            capturedAt: new Date()
          } 
        },
        { new: true }
      );

      if (!paymentRecord) {
        // Either not found or already captured — idempotent return
        return NextResponse.json({ success: true, message: "Already processed or not found" });
      }

      const planConfig = PLANS[planId];
      if (!planConfig) {
        return NextResponse.json({ error: "Invalid plan in notes" }, { status: 400 });
      }

      // TRANSACTION: Subscription update + Invoice creation must be atomic
      const dbSession = await mongoose.startSession();
      try {
        dbSession.startTransaction();

        let subscription = await Subscription.findOne({ restaurantId }).session(dbSession);
        
        if (!subscription) {
          subscription = new Subscription({
            restaurantId,
            plan: planId,
            status: "ACTIVE",
            billingCycle: planConfig.billingCycle,
            startedAt: new Date(),
            expiresAt: new Date(Date.now() + planConfig.durationDays * 24 * 60 * 60 * 1000),
            isFoundingPartner: planId === "FOUNDING_PARTNER",
          });
        } else {
          subscription.plan = planId;
          subscription.status = "ACTIVE";
          subscription.billingCycle = planConfig.billingCycle;
          
          const now = new Date();
          const baseDate = (subscription.expiresAt && subscription.expiresAt > now) ? subscription.expiresAt : now;
          subscription.expiresAt = new Date(baseDate.getTime() + planConfig.durationDays * 24 * 60 * 60 * 1000);
          
          if (planId === "FOUNDING_PARTNER") {
            subscription.isFoundingPartner = true;
          }
        }

        await subscription.save({ session: dbSession });

        // Link payment to subscription
        paymentRecord.subscriptionId = subscription._id;
        await paymentRecord.save({ session: dbSession });

        // Generate Invoice atomically
        const invoiceNum = `INV-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        await Invoice.create([{
          restaurantId,
          subscriptionPaymentId: paymentRecord._id,
          invoiceNumber: invoiceNum,
          amount: paymentRecord.amount,
          currency: paymentRecord.currency,
          status: "paid",
          billingPeriodStart: new Date(),
          billingPeriodEnd: subscription.expiresAt,
        }], { session: dbSession });

        await dbSession.commitTransaction();

        // Track analytics event (fire-and-forget, outside transaction)
        AnalyticsEvent.create({
          restaurantId: new mongoose.Types.ObjectId(restaurantId),
          eventType: "payment_success" as any,
          metadata: { planId, amount: paymentRecord.amount, paymentId }
        }).catch(() => {});

        // Dispatch application analytics event for owner payment captured
        await dispatchAnalytics("payment_captured", {
          restaurantId
        });

      } catch (txError) {
        await dbSession.abortTransaction();
        throw txError;
      } finally {
        dbSession.endSession();
      }

      return NextResponse.json({ success: true, message: "Payment processed and subscription updated" });
    }

    // ═══ PAYMENT FAILED ═══
    if (event.event === "payment.failed") {
      const paymentEntity = event.payload.payment.entity;
      const orderId = paymentEntity.order_id;
      
      await SubscriptionPayment.updateOne(
        { razorpayOrderId: orderId },
        { status: "failed", errorMessage: paymentEntity.error_description }
      );

      // Track failure event
      AnalyticsEvent.create({
        eventType: "payment_failed" as any,
        metadata: { orderId, error: paymentEntity.error_description }
      }).catch(() => {});

      return NextResponse.json({ success: true, message: "Payment failure logged" });
    }

    // Default return for unhandled events
    return NextResponse.json({ success: true });

  } catch (error: any) {
    console.error("Webhook processing failed:", error);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
