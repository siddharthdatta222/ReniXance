import { NextRequest, NextResponse } from "next/server";
import { generateImage } from "@/lib/nanoBananaPro";

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { prompt } = body;

        if (!prompt || typeof prompt !== "string" || prompt.trim().length === 0) {
            return NextResponse.json(
                { error: "A non-empty prompt is required." },
                { status: 400 }
            );
        }

        const result = await generateImage(prompt.trim());

        // Return a data-URI so the client can use it directly in <img> and <image> tags
        const dataUri = `data:${result.mimeType};base64,${result.imageBase64}`;

        return NextResponse.json({
            imageUrl: dataUri,
            text: result.text ?? null,
        });
    } catch (err: unknown) {
        let message = "Image generation failed.";

        if (err instanceof Error) {
            // The SDK wraps API errors as Error with the raw JSON string
            try {
                const parsed = JSON.parse(err.message);
                const apiError = parsed?.error;
                if (apiError?.message) {
                    message = apiError.message;
                }
                // Map common error statuses to friendly messages
                if (apiError?.status === "RESOURCE_EXHAUSTED") {
                    message = "The AI model is temporarily overloaded. Please try again in a minute.";
                } else if (apiError?.status === "INVALID_ARGUMENT") {
                    message = "Invalid request. Please try a different prompt.";
                }
            } catch {
                // Not JSON — use the raw error message
                message = err.message;
            }
        }

        console.error("[generate-image] Error:", message);
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
