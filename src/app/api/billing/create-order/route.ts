import { NextRequest, NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb/db";
import Razorpay from "razorpay";
import Subscription from "@/models/Subscription";
import SubscriptionPayment from "@/models/SubscriptionPayment";
import { PLANS, PlanID } from "@/config/plans";
import jwt from "jsonwebtoken";

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const token = authHeader.split(" ")[1];
    const decoded: any = jwt.verify(token, process.env.JWT_SECRET || "default_secret");
    if (!decoded.restaurantId) {
      return NextResponse.json({ error: "No restaurant context" }, { status: 403 });
    }

    const body = await req.json();
    const { planId } = body as { planId: PlanID };

    if (!PLANS[planId]) {
      return NextResponse.json({ error: "Invalid plan selected" }, { status: 400 });
    }

    const planConfig = PLANS[planId];

    if (planConfig.price === 0) {
      return NextResponse.json({ error: "Cannot create order for a free plan" }, { status: 400 });
    }

    await connectToDatabase();

    // 1. Founding Partner Race Condition Protection
    if (planId === "FOUNDING_PARTNER") {
      const currentFPCount = await Subscription.countDocuments({ plan: "FOUNDING_PARTNER" });
      if (currentFPCount >= 10) {
         return NextResponse.json({ error: "Founding Partner spots are sold out." }, { status: 409 });
      }
    }

    // 2. Initialize Razorpay
    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      console.error("Razorpay credentials missing in environment variables");
      return NextResponse.json({ error: "Payment gateway not configured" }, { status: 500 });
    }

    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    // 3. Calculate Final Price
    // (Here we could apply coupons or referral credits)
    let finalPrice = planConfig.price;

    const orderOptions = {
      amount: finalPrice * 100, // paise
      currency: "INR",
      receipt: `rcpt_${decoded.restaurantId}_${Date.now()}`.substring(0, 40),
      notes: {
        restaurantId: decoded.restaurantId.toString(),
        planId: planId
      }
    };

    const order = await razorpay.orders.create(orderOptions);

    // 4. Create local SubscriptionPayment record (status: created)
    const subPayment = await SubscriptionPayment.create({
       restaurantId: decoded.restaurantId,
       razorpayOrderId: order.id,
       amount: finalPrice,
       currency: "INR",
       status: "created",
       planId: planId
    });

    return NextResponse.json({
      success: true,
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      payment_record_id: subPayment._id
    });

  } catch (error: any) {
    console.error("Failed to create billing order:", error);
    return NextResponse.json({ error: error.message || "Failed to create order" }, { status: 500 });
  }
}
