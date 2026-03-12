import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const getDemandForecast = async (location: string, month: string) => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Predict lechon demand for ${location} in ${month}. Consider local festivals (e.g., Kadayawan, Araw ng Dabaw), graduation seasons, and holidays. Return a JSON array of objects with 'date' (YYYY-MM-DD), 'predictedDemand' (number of whole pigs), and 'reason' (string).`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            date: { type: Type.STRING },
            predictedDemand: { type: Type.NUMBER },
            reason: { type: Type.STRING },
          },
          required: ["date", "predictedDemand", "reason"],
        },
      },
    },
  });

  return JSON.parse(response.text || "[]");
};

export const getSmartPricing = async (porkCost: number, feedCost: number, overhead: number) => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Given pork cost per kg is ${porkCost}, feed cost is ${feedCost}, and overhead is ${overhead}, suggest an optimal selling price per kg for lechon in Mindanao. Provide a breakdown and a final recommended price. Return as JSON.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          recommendedPrice: { type: Type.NUMBER },
          breakdown: { type: Type.STRING },
          margin: { type: Type.NUMBER },
        },
        required: ["recommendedPrice", "breakdown", "margin"],
      },
    },
  });

  return JSON.parse(response.text || "{}");
};

export const getVendorAssistantResponse = async (query: string, context: any) => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `You are LechGo Assistant, helping a lechon vendor in Mindanao. 
    Vendor Context: ${JSON.stringify(context)}
    User Query: ${query}
    Provide simple, helpful advice in a friendly tone. Use local context where appropriate.`,
  });

  return response.text;
};
