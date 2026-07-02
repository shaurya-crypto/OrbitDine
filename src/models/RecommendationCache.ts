import mongoose, { Schema, Document } from "mongoose";

export interface IRecommendationCache extends Document {
  userId: mongoose.Types.ObjectId;
  restaurantId?: mongoose.Types.ObjectId; // If generated specifically for a restaurant context
  recommendations: {
    itemId: mongoose.Types.ObjectId;
    name: string;
    image: string;
    price: number;
    reason: string;
    confidence: number;
  }[];
  algorithmVersion: string;
  sourceDataHash?: string;
  generatedAt: Date;
  expiresAt: Date;
}

const RecommendationCacheSchema = new Schema<IRecommendationCache>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    restaurantId: { type: Schema.Types.ObjectId, ref: "Restaurant" },
    recommendations: [{
      itemId: { type: Schema.Types.ObjectId, ref: "MenuItem" },
      name: String,
      image: String,
      price: Number,
      reason: String,
      confidence: Number,
    }],
    algorithmVersion: { type: String, default: "v1" },
    sourceDataHash: { type: String },
    generatedAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true }
);

// Compound index
RecommendationCacheSchema.index({ userId: 1, restaurantId: 1 }, { unique: true });

export default mongoose.models.RecommendationCache || mongoose.model<IRecommendationCache>("RecommendationCache", RecommendationCacheSchema);
