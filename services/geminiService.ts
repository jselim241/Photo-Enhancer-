
import { GoogleGenAI } from "@google/genai";
import { EnhancementMode, EnhancementSettings } from "../types";

const getAIInstance = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing. Please ensure it is set in the environment.");
  }
  return new GoogleGenAI({ apiKey });
};

export async function enhanceImageWithAI(
  imageBase64: string,
  mode: EnhancementMode,
  settings: EnhancementSettings,
  onProgress: (msg: string) => void
): Promise<string> {
  const ai = getAIInstance();
  
  const prompt = `You are a professional photo editor and cinematographer.
  Enhance this image to ultra high-end DSLR camera quality.

  Goals:
  - Correct exposure and lighting balance (Intensity: ${settings.lighting}%)
  - Increase dynamic range naturally (HDR Boost: ${settings.hdrBoost}%)
  - Improve clarity and micro-details (Sharpness: ${settings.sharpness}%)
  - Apply professional cinematic color grading (Grade Strength: ${settings.colorGrade}%)
  - Maintain natural skin tones (Color Tone: ${settings.tone > 0 ? 'Warmer' : 'Cooler'})
  - Reduce noise without losing detail (Reduction: ${settings.noiseReduction}%)
  - Improve depth perception and realistic contrast balancing
  - Subtly enhance sharpness for a crisp finish

  Enhancement Mode: ${mode}
  
  Output Requirements:
  - Natural and Premium look
  - Studio-quality finish
  - High resolution reconstruction
  - No artifacts or AI distortion
  - Realistic professional finish as if taken by a $10,000 camera
  
  Please provide the enhanced image directly.`;

  onProgress("Initializing LumixAI Neural Engine...");

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { inlineData: { data: imageBase64.split(',')[1], mimeType: 'image/jpeg' } },
          { text: prompt }
        ]
      },
    });

    if (!response.candidates || response.candidates.length === 0) {
      throw new Error("No candidates returned from AI model.");
    }

    onProgress("Processing complete. Finalizing output...");

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }

    throw new Error("The AI did not return an enhanced image part.");
  } catch (error) {
    console.error("AI Enhancement Error:", error);
    throw error;
  }
}

export async function editImageWithAI(
  imageBase64: string,
  userPrompt: string,
  onProgress: (msg: string) => void
): Promise<string> {
  const ai = getAIInstance();
  
  const systemPrompt = `You are an elite digital artist. 
  Perform the following edit request on the image: "${userPrompt}". 
  Maintain high fidelity, professional lighting, and realistic textures. 
  Ensure the edited areas blend seamlessly with the rest of the image. 
  Output the resulting image in high resolution.`;

  onProgress(`AI is working on: "${userPrompt}"...`);

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { inlineData: { data: imageBase64.split(',')[1], mimeType: 'image/jpeg' } },
          { text: systemPrompt }
        ]
      },
    });

    if (!response.candidates || response.candidates.length === 0) {
      throw new Error("No candidates returned from AI model.");
    }

    onProgress("Finalizing creative edits...");

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }

    throw new Error("The AI did not return an edited image part.");
  } catch (error) {
    console.error("AI Edit Error:", error);
    throw error;
  }
}
