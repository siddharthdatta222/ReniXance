import { GoogleGenAI } from "@google/genai";

export interface GenerateImageResult {
    imageBase64: string;
    mimeType: string;
    text?: string;
}

/**
 * Calls the Nano Banana Pro (Gemini) API to generate an image from a text prompt.
 * Returns the raw base64-encoded image data and its MIME type.
 */
export async function generateImage(
    prompt: string
): Promise<GenerateImageResult> {
    const apiKey = process.env.NANO_BANANA_PRO_API_KEY;

    if (!apiKey) {
        throw new Error(
            "NANO_BANANA_PRO_API_KEY is not set. Add it to your .env.local file."
        );
    }

    const ai = new GoogleGenAI({ apiKey });

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-image",
        contents: prompt,
        config: {
            responseModalities: ["TEXT", "IMAGE"],
        },
    });

    const candidates = response.candidates;
    if (!candidates || candidates.length === 0) {
        throw new Error("No candidates returned from the API.");
    }

    const parts = candidates[0].content?.parts;
    if (!parts || parts.length === 0) {
        throw new Error("No content parts returned from the API.");
    }

    let imageBase64 = "";
    let mimeType = "image/png";
    let text: string | undefined;

    for (const part of parts) {
        if (part.text) {
            text = part.text;
        } else if (part.inlineData) {
            imageBase64 = part.inlineData.data ?? "";
            mimeType = part.inlineData.mimeType ?? "image/png";
        }
    }

    if (!imageBase64) {
        throw new Error(
            "The API did not return an image. It may have refused the prompt."
        );
    }

    return { imageBase64, mimeType, text };
}
