
import { GoogleGenAI } from "@google/genai";

// Always use const ai = new GoogleGenAI({apiKey: process.env.API_KEY});
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getHealthAdvice = async (prompt: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: "You are an expert AI assistant specialized in Maternal and Child Health in India. You provide guidance based on official health guidelines (Ministry of Health & Family Welfare). Always encourage consulting a doctor. Provide information on nutrition, vaccines, and government schemes like PMMVY, JSY, and MAA.",
        temperature: 0.7,
      },
    });
    // The response.text property returns the generated string output.
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "I'm having trouble connecting to my knowledge base right now. Please try again later.";
  }
};

export const searchGovtSchemes = async (query: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Search for detailed information and latest updates on this Indian government health scheme: ${query}`,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });
    
    // The response.text property returns the generated string output.
    const text = response.text;
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    
    return { text, sources };
  } catch (error) {
    console.error("Search Error:", error);
    return { text: "Could not fetch real-time data for this scheme.", sources: [] };
  }
};
