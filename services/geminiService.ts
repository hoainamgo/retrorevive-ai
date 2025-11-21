import { GoogleGenAI, Modality } from "@google/genai";
import { RestorationMode } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const PROMPTS: Record<RestorationMode, string> = {
  [RestorationMode.FULL_RESTORE]: "Restoration task: Transform this old, damaged photo into a high-quality, modern-looking image. Steps: 1. Remove all scratches, cracks, tears, and dust. 2. Remove yellowing/sepia and apply realistic, vibrant, natural colors (colorize). 3. Denoise and sharpen the details. 4. Enhance facial features particularly eyes and skin texture to be lifelike. Output only the restored image.",
  [RestorationMode.COLORIZE]: "Colorize this black and white photo. The colors should be natural, realistic, and vibrant. Pay special attention to skin tones and lighting. Do not change the composition, only add color.",
  [RestorationMode.DENOISE]: "Remove noise, grain, and blur from this photo. Make the image smooth and clean while preserving sharp edges and fine details. Reduce JPEG artifacts.",
  [RestorationMode.REPAIR]: "Restore the physical damage in this photo. Seamlessly remove scratches, cracks, tears, creases, and dust spots. Inpaint missing areas to match the surrounding texture perfectly.",
  [RestorationMode.ENHANCE]: "Super-resolution and face sharpening. Upscale this image to be high definition. Sharpen facial details, eyes, and hair. Correct blurry areas to make them look crisp and focused.",
};

export const restoreImage = async (
  base64Image: string,
  mode: RestorationMode
): Promise<string> => {
  try {
    // Clean base64 string if it has the data prefix
    const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, "");

    const prompt = PROMPTS[mode];

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: cleanBase64,
              mimeType: 'image/jpeg', // Standardize input to generic jpeg for processing
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    const parts = response.candidates?.[0]?.content?.parts;
    if (!parts || parts.length === 0) {
      throw new Error("No content generated from AI.");
    }

    const generatedPart = parts.find(part => part.inlineData);
    
    if (generatedPart && generatedPart.inlineData) {
       return `data:image/png;base64,${generatedPart.inlineData.data}`;
    }

    throw new Error("AI response did not contain valid image data.");

  } catch (error: any) {
    console.error("Restoration failed:", error);
    throw new Error(error.message || "Failed to restore image");
  }
};