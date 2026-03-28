import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const getMealRecommendations = async (userPreferences: string, flightDetails: string, availableMeals: any[]) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `
        As an AI Airline Dining Concierge, recommend 2-3 meals from the following list based on these preferences: "${userPreferences}" and flight: "${flightDetails}".
        
        Available Meals:
        ${JSON.stringify(availableMeals.map(m => ({ id: m.id, name: m.name, description: m.description, cuisine: m.cuisine, category: m.category })))}
        
        Provide the recommendation in JSON format with a brief reason for each.
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              mealId: { type: Type.INTEGER },
              reason: { type: Type.STRING }
            },
            required: ["mealId", "reason"]
          }
        }
      }
    });

    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("AI Recommendation Error:", error);
    return [];
  }
};

export const chatWithAssistant = async (message: string, context: any) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `
        You are "SkyServe AI", a premium, futuristic airline catering assistant. 
        Help the passenger with their query: "${message}".
        
        Context:
        - Current User: ${context.userName}
        - Available Flights: ${JSON.stringify(context.flights)}
        - Available Meals: ${JSON.stringify(context.meals)}
        - Available Services: ${JSON.stringify(context.services)}
        
        Keep your tone sophisticated, helpful, and futuristic. Use markdown for formatting.
      `,
      config: {
        systemInstruction: "You are SkyServe AI, the ultimate flight dining and service companion. You are knowledgeable about all menu items, flight schedules, and special services. You prioritize passenger comfort and premium experience."
      }
    });

    return response.text;
  } catch (error) {
    console.error("AI Chat Error:", error);
    return "I apologize, but I'm experiencing a temporary connection issue. How else can I assist you?";
  }
};

export const getAdminInsights = async (analyticsData: any) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `
        As an AI Airline Operations Analyst, provide 3 key strategic insights based on this data:
        ${JSON.stringify(analyticsData)}
        
        Focus on:
        - Trending meals
        - Inventory optimization
        - Passenger satisfaction opportunities
        
        Provide the insights in JSON format as an array of objects with "title" and "description".
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING }
            },
            required: ["title", "description"]
          }
        }
      }
    });

    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("AI Admin Insight Error:", error);
    return [];
  }
};
