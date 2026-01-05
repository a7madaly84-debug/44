
import { GoogleGenAI, Type } from "@google/genai";

// Initialize Gemini API client using the environment variable as required by guidelines
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const parseMedicineList = async (base64Image: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: base64Image,
            },
          },
          {
            text: "Extract the list of medicines from this document. Return a JSON array where each object has 'name' (Arabic item name), 'officialPrice' (number), and 'discount' (number). If multiple columns exist, combine them correctly. Ensure prices and discounts are clean numbers."
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              officialPrice: { type: Type.NUMBER },
              discount: { type: Type.NUMBER },
            },
            required: ["name", "officialPrice", "discount"]
          }
        }
      }
    });

    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("Gemini Parsing Error:", error);
    throw error;
  }
};
