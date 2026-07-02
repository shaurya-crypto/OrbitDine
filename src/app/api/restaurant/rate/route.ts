import { NextResponse, NextRequest } from "next/server";
import { withIdempotency } from "@/lib/idempotency";
import connectToDatabase from "@/lib/mongodb/db";
import Restaurant from "@/models/Restaurant";
import ReviewModel from "@/models/Review";
import { verifyAccessToken } from "@/lib/auth/jwt";
import { AIFactory } from "@/lib/ai/AIFactory";
import { dispatchAnalytics } from "@/lib/analytics/dispatchAnalytics";

export async function POST(req: NextRequest) {
  return withIdempotency(req, async () => {
    try {
    await connectToDatabase();
    
    const body = await req.json();
    let { restaurantId, sessionId, customerId, orderId, rating, foodRating, serviceRating, ambienceRating, feedback } = body;
    
    // Automatically infer customerId if logged in
    if (!customerId) {
      const token = req.cookies.get("accessToken")?.value;
      if (token) {
        const decoded = await verifyAccessToken(token);
        if (decoded?.userId) {
          customerId = decoded.userId;
        }
      }
    }
    
    if (!restaurantId || typeof rating !== "number") {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    
    if (rating < 1 || rating > 5) {
      return NextResponse.json({ error: "Rating must be between 1 and 5" }, { status: 400 });
    }
    
    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) {
      return NextResponse.json({ error: "Restaurant not found" }, { status: 404 });
    }
    
    // Calculate new rating
    const currentRating = restaurant.rating || 0;
    const currentCount = restaurant.reviewCount || 0;
    
    const newCount = currentCount + 1;
    const newRating = ((currentRating * currentCount) + rating) / newCount;
    
    restaurant.rating = Number(newRating.toFixed(1));
    restaurant.reviewCount = newCount;
    
    await restaurant.save();
    
    // Save the detailed review text
    const newReview = await ReviewModel.create({
      restaurantId,
      sessionId,
      customerId,
      orderId,
      rating,
      foodRating,
      serviceRating,
      ambienceRating,
      feedback: feedback ? feedback.trim() : "",
    });
    
    // Asynchronously perform Sentiment Analysis so we don't block the request
    if (feedback) {
      setTimeout(async () => {
        try {
          const aiProvider = AIFactory.getProvider();
          const sentiment = await aiProvider.analyzeReview(feedback, rating);
          
          await ReviewModel.findByIdAndUpdate(newReview._id, {
            sentimentScore: sentiment.sentimentScore,
            sentimentLabel: sentiment.sentimentLabel,
            keywords: sentiment.keywords,
            analyzedAt: new Date()
          });
        } catch (e) {
          console.error("Sentiment analysis failed:", e);
        }
      }, 0);
    }
    
    // Dispatch Analytics
    dispatchAnalytics("review_submitted", {
      restaurantId,
      userId: customerId,
      rating,
    }).catch(err => console.error("Analytics Error", err));
    
    return NextResponse.json({ message: "Rating submitted successfully" }, { status: 200 });
    } catch (error) {
      console.error("Rate Restaurant API Error:", error);
      return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
  });
}
