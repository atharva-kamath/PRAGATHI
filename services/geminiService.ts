import { GoogleGenAI, Type } from "@google/genai";
import { AIAnalysisResult, ReportCategory, ReportSeverity } from "../types";

// Initialize the Gemini AI client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeReportWithGemini = async (
  category: ReportCategory,
  description: string,
  imageData?: string // Base64 string if available
): Promise<AIAnalysisResult> => {
  try {
    const prompt = `
      You are an AI Smart City Dispatch Assistant for Goa, India. 
      Analyze the following citizen report categorized as "${category}".
      Description: "${description}"
      
      Context: This is an Indian setting. Consider things like narrow roads, monsoon impacts, tourism traffic, etc.
      
      CRITICAL TASK: Analyze the image (if provided) for AUTHENTICITY to prevent fake reports.
      
      CHECK FOR:
      1. AI GENERATION: Look for unnatural smoothness, impossible geometry, garbled text/signs, hyper-realistic lighting, or "cartoonish" styles typical of Midjourney/DALLE.
      2. SCREENSHOTS: Look for phone status bars, on-screen controls, mouse cursors, or moiré patterns (wavy lines) from photographing a screen.
      3. STOCK PHOTOS: Look for watermarks, professional studio lighting, or overly staged composition.
      
      The image MUST look like a raw, imperfect, candid photo taken by a citizen on a mobile phone in a real-world environment.
      
      Provide a structured assessment including:
      1. Severity level
      2. A brief summary for dispatchers
      3. Recommended immediate actions
      4. Estimated response time based on severity
      5. Relevant tags
      6. "isAuthentic" boolean (FALSE if it is AI-generated, a screenshot, or a stock photo).
      7. "authenticityReason" (If false, state clearly why: e.g., "AI-generated artifacts detected", "Screenshot UI visible", "Stock photo watermark").
    `;

    const modelId = "gemini-3-flash-preview";

    const parts: any[] = [{ text: prompt }];
    if (imageData) {
        // Extract base64 data if it has a prefix
        const cleanBase64 = imageData.includes('base64,') 
            ? imageData.split('base64,')[1] 
            : imageData;
            
        parts.push({
            inlineData: {
                mimeType: "image/jpeg",
                data: cleanBase64
            }
        });
    }

    const response = await ai.models.generateContent({
      model: modelId,
      contents: { parts },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            severity: {
              type: Type.STRING,
              enum: [
                ReportSeverity.LOW,
                ReportSeverity.MEDIUM,
                ReportSeverity.HIGH,
                ReportSeverity.CRITICAL,
              ],
            },
            summary: { type: Type.STRING },
            recommendedAction: { type: Type.STRING },
            estimatedResponseTime: { type: Type.STRING },
            tags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            isAuthentic: { type: Type.BOOLEAN },
            authenticityReason: { type: Type.STRING },
          },
          required: ["severity", "summary", "recommendedAction", "estimatedResponseTime", "tags", "isAuthentic", "authenticityReason"],
        },
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as AIAnalysisResult;
    }

    throw new Error("No response text generated");
  } catch (error) {
    console.error("Gemini Analysis Failed:", error);
    // Fallback in case of error
    return {
      severity: ReportSeverity.MEDIUM,
      summary: "Analysis unavailable. Please review manually.",
      recommendedAction: "Dispatch standard unit.",
      estimatedResponseTime: "Unknown",
      tags: ["manual-review"],
      isAuthentic: true, // Default to true if AI fails to prevent blocking valid offline use
      authenticityReason: "AI Check Unavailable"
    };
  }
};