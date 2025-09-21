import { GoogleGenAI, Type } from "@google/genai";
import type { ProfileStats, GeminiRank } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

export const rankProfilesWithGemini = async (profiles: ProfileStats[]): Promise<GeminiRank[]> => {
  const model = "gemini-2.5-flash";

  const prompt = `
    You are an expert senior software engineering manager and hiring authority. 
    I will provide you with a JSON array of GitHub profile statistics. 
    Your task is to analyze these statistics and rank the profiles from best to worst based on their potential as a software engineer.

    Prioritize the following criteria in your evaluation:
    1.  **Number of Original (Non-Forked) Repositories:** This is the most important factor. It demonstrates initiative, creativity, and the ability to build projects from scratch. A higher number is significantly better.
    2.  **Followers:** A high number of followers indicates influence, recognition within the developer community, and the quality of their contributions.
    3.  **Total Public Repositories:** While less important than non-forked repos, a high number still shows active engagement with the open-source community.

    Based on this evaluation, provide a concise justification (2-3 sentences) for each user's rank. 
    Your response MUST be a JSON array of objects, sorted by rank (from 1 upwards).

    Here is the data:
    ${JSON.stringify(profiles)}
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              username: {
                type: Type.STRING,
                description: "The GitHub username of the user.",
              },
              rank: {
                type: Type.INTEGER,
                description: "The calculated rank of the user, starting from 1.",
              },
              justification: {
                type: Type.STRING,
                description: "A brief explanation for the user's assigned rank."
              }
            },
            required: ["username", "rank", "justification"],
          }
        },
      },
    });
    
    const textResponse = response.text.trim();
    const parsedResponse = JSON.parse(textResponse);
    return parsedResponse as GeminiRank[];

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to get ranking from AI. Please check the console for details.");
  }
};
