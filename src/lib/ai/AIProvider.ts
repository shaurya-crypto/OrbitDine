export interface AIRecommendation {
  severity: "high" | "medium" | "low";
  title: string;
  explanation: string;
  recommendedAction: string;
  type?: "positive" | "negative" | "neutral";
}

export interface SentimentAnalysisResult {
  sentimentScore: number; // -1.0 to +1.0
  sentimentLabel: "positive" | "neutral" | "negative";
  keywords: string[];
}

export interface ForecastExplanation {
  explanation: string;
}

export interface AIProvider {
  analyzeReview(text: string, rating: number): Promise<SentimentAnalysisResult>;
  generateRecommendations(restaurantId: string): Promise<AIRecommendation[]>;
  explainForecast(restaurantId: string, predictedOrders: number, predictedRevenue: number, recentTrend: string): Promise<ForecastExplanation>;
  summarizeRestaurantHealth(restaurantId: string, healthStats: any): Promise<string>;
}
