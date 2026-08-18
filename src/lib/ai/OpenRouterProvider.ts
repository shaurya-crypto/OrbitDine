import { AIProvider, AIRecommendation, SentimentAnalysisResult, ForecastExplanation } from "./AIProvider";
import AIInsightCache from "@/models/AIInsightCache";
import mongoose from "mongoose";
import crypto from "crypto";

export class OpenRouterProvider implements AIProvider {
  private apiKey: string;
  private model: string;

  constructor(apiKey: string, model: string = "deepseek/deepseek-chat") {
    this.apiKey = apiKey;
    this.model = model;
  }

  private async callOpenRouter(prompt: string, systemPrompt: string, temperature = 0.2, maxTokens = 1000): Promise<string> {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: this.model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: prompt }
        ],
        temperature,
        max_tokens: maxTokens,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenRouter API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.choices[0].message.content;
  }

  private getCacheHash(prompt: string): string {
    return crypto.createHash("sha256").update(prompt).digest("hex");
  }

  async explainForecast(restaurantId: string, predictedOrders: number, predictedRevenue: number, recentTrend: string): Promise<ForecastExplanation> {
    const prompt = `Restaurant ${restaurantId} forecast: ${predictedOrders} orders, $${predictedRevenue} revenue. Recent trend: ${recentTrend}. Explain this forecast in 1-2 sentences for the owner.`;
    const cacheKey = `forecast_${this.getCacheHash(prompt)}`;

    const existing = await AIInsightCache.findOne({ cacheKey });
    if (existing && existing.expiresAt > new Date()) {
      return { explanation: existing.content };
    }

    const content = await this.callOpenRouter(
      prompt,
      "You are a helpful restaurant business advisor. Provide brief, encouraging, and clear explanations of financial forecasts.",
      0.2,
      200
    );

    await AIInsightCache.create({
      cacheKey,
      restaurantId: new mongoose.Types.ObjectId(restaurantId),
      insightType: "forecast_explanation",
      content,
      generatedAt: new Date(),
      expiresAt: new Date(Date.now() + 24 * 3600 * 1000), // 24 hours
      provider: "openrouter",
      modelName: this.model,
      promptVersion: "v1.0",
      triggerReason: "forecast_refresh",
    });

    return { explanation: content };
  }

  async analyzeReview(text: string, rating: number): Promise<SentimentAnalysisResult> {
    if (!text) {
      return { sentimentScore: (rating - 3) / 2, sentimentLabel: rating >= 4 ? "positive" : rating <= 2 ? "negative" : "neutral", keywords: [] };
    }
    
    // We shouldn't call LLMs for every single review unless it's a deep analysis. 
    // Fall back to heuristic for single review stream to save costs, per user instruction (minimize AI calls).
    return { sentimentScore: (rating - 3) / 2, sentimentLabel: rating >= 4 ? "positive" : rating <= 2 ? "negative" : "neutral", keywords: ["LLM_deferred"] };
  }

  async generateRecommendations(restaurantId: string): Promise<AIRecommendation[]> {
    // This would be called on a weekly basis, not per-order.
    return [
      {
        severity: "medium",
        title: "LLM Suggestion Placeholder",
        explanation: "Since deterministic recommendations are handled by the MongoDB engine, this is for natural language marketing advice.",
        recommendedAction: "Review marketing strategies.",
        type: "positive"
      }
    ];
  }

  async summarizeRestaurantHealth(restaurantId: string, healthStats: any): Promise<string> {
    const prompt = `Health stats: ${JSON.stringify(healthStats)}. Provide a 2 sentence summary for the owner.`;
    const cacheKey = `health_${this.getCacheHash(prompt)}`;

    const existing = await AIInsightCache.findOne({ cacheKey });
    if (existing && existing.expiresAt > new Date()) {
      return existing.content;
    }

    const content = await this.callOpenRouter(
      prompt,
      "You are a restaurant advisor. Summarize the health metrics concisely.",
      0.2,
      300
    );

    await AIInsightCache.create({
      cacheKey,
      restaurantId: new mongoose.Types.ObjectId(restaurantId),
      insightType: "health_summary",
      content,
      generatedAt: new Date(),
      expiresAt: new Date(Date.now() + 7 * 24 * 3600 * 1000), // 7 days
      provider: "openrouter",
      modelName: this.model,
      promptVersion: "v1.0",
      triggerReason: "health_change",
    });

    return content;
  }
}
