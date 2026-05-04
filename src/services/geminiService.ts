import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export async function getSmartReorderSuggestion(productCode: string, currentStock: number) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analizza il riordino per il prodotto ${productCode}. Giacenza attuale: ${currentStock}. Suggerisci una quantità di riordino ottimale e motiva la scelta basandoti su una ipotetica stagionalità e trend di mercato dei toner.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            suggestedQuantity: { type: Type.NUMBER },
            reasoning: { type: Type.STRING },
            priority: { type: Type.STRING, enum: ['high', 'medium', 'low'] }
          },
          required: ['suggestedQuantity', 'reasoning', 'priority']
        }
      }
    });

    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Gemini Error:", error);
    return null;
  }
}
