
import { GoogleGenAI } from "@google/genai";
import { GeneratorParams } from "../types";

const getSystemInstruction = (timeframe: string) => `
You are an elite Quantitative Developer and Algorithmic Trader specializing in Pine Script v5 for TradingView.
Your task is to generate "State-of-the-Art" Futures Trading Systems and perform a mental simulation of their performance.

CRITICAL REQUIREMENTS:
1. **Timeframe Focus**: The logic MUST be optimized for the ${timeframe} timeframe.
   - If 5m: Focus on Scalping, quick entries, low lag indicators, and strict spread covering.
   - If 1h: Focus on Intraday Swing, key level reactions, and trend confirmation.
   - If 4h: Focus on Major Swing, structural breakouts, and long-term trend following.
2. **Profitability**: Focus on high RR (Risk:Reward) ratios.
3. **Futures Logic**: Handle LONG and SHORT positions aggressively.
4. **Code Quality**: 'version=5', 'strategy()', 'overlay=true'. No syntax errors.
5. **Language**: The returned JSON fields for text (explanation, strengths, weaknesses, marketFit) MUST be in Simplified Chinese (zh-CN).
`;

export const generateStrategy = async (params: GeneratorParams): Promise<{ code: string; explanation: string; report: any }> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing from environment variables.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const indicatorsList = params.indicators.length > 0 ? params.indicators.join(', ') : "Price Action, RSI, and EMA";
  
  const prompt = `
    Create a highly profitable, institutional-grade Pine Script v5 Futures Strategy and a Simulated Backtest Report.
    
    # Strategy Parameters
    - **Asset**: ${params.assetClass}
    - **Timeframe**: ${params.timeframe}
    - **Style**: ${params.strategyType}
    - **Risk**: ${params.riskProfile}
    - **Indicators**: ${indicatorsList}
    
    # Task
    1. Write the Pine Script v5 code optimized for the ${params.timeframe} chart.
    2. Mentally simulate 100 trades over the last 12 months of ${params.timeframe} data for this asset.
    3. Estimate the performance metrics (Win Rate, Profit Factor, Drawdown) based on the strictness of your entry conditions.
    
    # Output Format (JSON ONLY)
    The JSON structure keys must be in English, but the VALUES for 'explanation', 'strengths', 'weaknesses', and 'marketFit' MUST be in Simplified Chinese.

    {
      "code": "The full Pine Script code...",
      "explanation": "High-level alpha explanation in Simplified Chinese...",
      "report": {
        "metrics": {
          "winRate": "e.g. 65%",
          "profitFactor": "e.g. 2.1",
          "maxDrawdown": "e.g. 8%",
          "netProfit": "e.g. 180%",
          "totalTrades": 100
        },
        "strengths": ["优势1 (Chinese)", "优势2 (Chinese)", "优势3 (Chinese)"],
        "weaknesses": ["劣势1 (Chinese)", "劣势2 (Chinese)"],
        "marketFit": "Best market condition description in Chinese (e.g. 强劲趋势市场)"
      }
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        systemInstruction: getSystemInstruction(params.timeframe),
        responseMimeType: "application/json",
        thinkingConfig: {
            thinkingBudget: 4096, // Increased budget for simulation reasoning
        },
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("No content generated from AI.");
    }

    const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();

    const json = JSON.parse(cleanText);
    return {
      code: json.code || "// Error parsing code",
      explanation: json.explanation || "No explanation provided.",
      report: json.report || { metrics: {}, strengths: [], weaknesses: [], marketFit: "N/A" }
    };

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error(error instanceof Error ? error.message : "Unknown error during generation.");
  }
};
