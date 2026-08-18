import { AIProvider, SentimentAnalysisResult, AIRecommendation, ForecastExplanation } from "./AIProvider";
import Order from "@/models/Order";
import User from "@/models/User";
import mongoose from "mongoose";

export class LocalAIProvider implements AIProvider {

  async analyzeReview(text: string, rating: number): Promise<SentimentAnalysisResult> {
    if (!text) {
      let label: "positive" | "neutral" | "negative" = "neutral";
      if (rating >= 4) label = "positive";
      if (rating <= 2) label = "negative";
      const score = (rating - 3) / 2; 
      return { sentimentScore: score, sentimentLabel: label, keywords: [] };
    }

    const positiveWords = ["excellent", "great", "amazing", "fast", "delicious", "perfect", "friendly", "awesome", "good", "love"];
    const negativeWords = ["slow", "bad", "terrible", "cold", "late", "dirty", "awful", "poor", "worst", "expensive"];

    const tokens = text.toLowerCase().match(/\b(\w+)\b/g) || [];
    let positiveCount = 0;
    let negativeCount = 0;
    const extractedKeywords: string[] = [];

    tokens.forEach(token => {
      if (positiveWords.includes(token)) {
        positiveCount++;
        if (!extractedKeywords.includes(token)) extractedKeywords.push(token);
      }
      if (negativeWords.includes(token)) {
        negativeCount++;
        if (!extractedKeywords.includes(token)) extractedKeywords.push(token);
      }
    });

    const wordScore = (positiveCount - negativeCount) / (tokens.length || 1); 
    const ratingScore = (rating - 3) / 2; 
    
    let finalScore = (wordScore * 0.6) + (ratingScore * 0.4);
    finalScore = Math.max(-1.0, Math.min(1.0, finalScore));

    let label: "positive" | "neutral" | "negative" = "neutral";
    if (finalScore > 0.2) label = "positive";
    else if (finalScore < -0.2) label = "negative";

    return {
      sentimentScore: parseFloat(finalScore.toFixed(2)),
      sentimentLabel: label,
      keywords: extractedKeywords
    };
  }

  async generateRecommendations(restaurantId: string): Promise<AIRecommendation[]> {
    // Return placeholder recommendations as this is fallback
    return [
      {
        severity: "low",
        title: "Menu Optimization Opportunity",
        explanation: "This is a deterministic fallback insight. Analyzing your order history suggests strong pairing potential.",
        recommendedAction: "Create an explicit Meal Deal combining a top-selling main with a high-margin beverage.",
        type: "positive"
      }
    ];
  }

  async explainForecast(restaurantId: string, predictedOrders: number, predictedRevenue: number, recentTrend: string): Promise<ForecastExplanation> {
    console.warn("[LocalAIProvider] Generating deterministic forecast explanation (no real LLM available)");
    return {
      explanation: `We project ${predictedOrders} orders generating $${predictedRevenue}. The recent trend is ${recentTrend}. (Deterministic Fallback Insight)`
    };
  }

  async summarizeRestaurantHealth(restaurantId: string, healthStats: any): Promise<string> {
    console.warn("[LocalAIProvider] Generating deterministic health summary (no real LLM available)");
    return `Your restaurant is currently graded ${healthStats?.overallGrade || "N/A"}. Kitchen operations score is ${healthStats?.kitchenScore || 0}. (Deterministic Fallback Insight)`;
  }
}
