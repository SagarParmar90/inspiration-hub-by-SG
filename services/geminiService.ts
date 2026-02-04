
import { GoogleGenAI, Type } from "@google/genai";
import { GeminiAnalysis } from "../types";

const getGeminiClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY || "" });
};

export const analyzeVideoLink = async (url: string): Promise<GeminiAnalysis> => {
  const ai = getGeminiClient();
  
  // Using gemini-3-flash-preview with search grounding to actually "read" the link metadata
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Carefully examine this creative link: ${url}. 
    Find the actual title, the creator, and identify the primary motion design or editing techniques used.
    If it's a Pinterest pin, identify the visual aesthetic and medium (3D, 2D, photo, etc.).`,
    config: {
      tools: [{ googleSearch: {} }],
      systemInstruction: `You are a Senior Motion Design Curator. 
      Your task is to transform a URL into a rich, professional data entry.
      
      Requirements:
      1. TITLE: Use the actual title from the page if possible.
      2. DESCRIPTION: A professional 2-sentence breakdown of the work.
      3. TAGS: 6 specific industry tags (e.g., [C4D, Octane, After Effects, Mixed Media, Stop Motion]).
      4. INSIGHT: A "Visual DNA" analysis - why does this work technically?
      5. VISUAL_KEYWORD: 3-4 keywords that describe the AESTHETIC only, used for finding a matching high-quality reference image (e.g. "minimalist 3d geometric", "dark glitch video art").
      
      Always return valid JSON. Do not include markdown code blocks.`,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          tags: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          insight: { type: Type.STRING },
          visualKeyword: { type: Type.STRING }
        },
        required: ["title", "description", "tags", "insight", "visualKeyword"]
      }
    }
  });

  try {
    const data = JSON.parse(response.text || "{}");
    return {
      title: data.title || "Untitled Creation",
      description: data.description || "Visual asset captured for the archive.",
      tags: data.tags || ["Motion Design"],
      insight: data.insight || "Exceptional technical execution and rhythm.",
      visualKeyword: data.visualKeyword || "modern motion graphics"
    };
  } catch (e) {
    console.error("Gemini parse error:", e);
    return {
      title: "New Creative Link",
      description: "Asset collected. Detailed analysis pending.",
      tags: ["Archive"],
      insight: "The composition shows promising design patterns and technical skill.",
      visualKeyword: "abstract design"
    };
  }
};
