import { AIProvider } from "./AIProvider";
import { LocalAIProvider } from "./LocalAIProvider";
import { OpenRouterProvider } from "./OpenRouterProvider";

export class AIFactory {
  static getProvider(): AIProvider {
    // Phase 4.2D: Use OpenRouter if key is present, otherwise fallback to local deterministic heuristics
    const openRouterKey = process.env.OPENROUTER_API;
    
    if (openRouterKey) {
      console.log("[AIFactory] Using OpenRouter API Provider");
      // Use DeepSeek V3 per user configuration, fallback if undefined
      const model = process.env.AI_MODEL || "deepseek/deepseek-chat";
      return new OpenRouterProvider(openRouterKey, model);
    }
    
    console.warn("[AIFactory] No OPENROUTER_API key found. Falling back to LocalAIProvider.");
    return new LocalAIProvider();
  }
}
