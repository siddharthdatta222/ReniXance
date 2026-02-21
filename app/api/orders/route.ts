import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";
import { randomUUID } from "crypto";
import { getSupabaseClient } from "@/lib/supabase";
import { OrderPayload } from "@/types/order";
import { notifyVendor } from "@/lib/vendorFulfillment";

// Print-ready pixel dimensions at 300 DPI
const ZONE_DIMENSIONS: Record<string, { width: number; height: number }> = {
    "front-center": { width: 3543, height: 4134 },
    "left-chest": { width: 1181, height: 1181 },
};

/**
 * Decode a data-URI (data:image/png;base64,...) into a raw Buffer.
 */
function dataUriToBuffer(dataUri: string): Buffer {
    const match = dataUri.match(/^data:[^;]+;base64,(.+)$/);
    if (!match) throw new Error("Invalid image data URI.");
    return Buffer.from(match[1], "base64");
}

/**
 * Bake the text overlay onto the image using sharp's SVG composite.
 * This avoids needing a canvas dependency — sharp can composite
 * an SVG text layer on top of the image.
 */
async function bakeTextOverlay(
    imageBuffer: Buffer,
    overlay: OrderPayload["textOverlay"],
    width: number,
    height: number
): Promise<Buffer> {
    if (!overlay.text) return imageBuffer;

    const fontMap: Record<string, string> = {
        "sans-serif": "Arial, Helvetica, sans-serif",
        serif: "Georgia, 'Times New Roman', serif",
        monospace: "'Courier New', monospace",
        display: "Impact, 'Arial Black', sans-serif",
    };

    const fontFamily = fontMap[overlay.fontFamily] ?? "Arial, sans-serif";
    // Scale font size proportionally to the output width
    const scaledFontSize = Math.round((overlay.fontSize / 72) * (width * 0.12));
    const escapedText = overlay.text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");

    let textY: string;
    let dominantBaseline: string;
    switch (overlay.position) {
        case "above":
            textY = `${Math.round(scaledFontSize * 1.2)}`;
            dominantBaseline = "auto";
            break;
        case "below":
            textY = `${height - Math.round(scaledFontSize * 0.4)}`;
            dominantBaseline = "auto";
            break;
        case "overlay":
        default:
            textY = `${Math.round(height / 2)}`;
            dominantBaseline = "central";
            break;
    }

    const svgOverlay = Buffer.from(`
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <text
        x="50%"
        y="${textY}"
        text-anchor="middle"
        dominant-baseline="${dominantBaseline}"
        font-family="${fontFamily}"
        font-size="${scaledFontSize}"
        font-weight="600"
        fill="${overlay.color}"
      >${escapedText}</text>
    </svg>
  `);

    return sharp(imageBuffer)
        .composite([{ input: svgOverlay, top: 0, left: 0 }])
        .toBuffer();
}

export async function POST(request: NextRequest) {
    const orderId = randomUUID();

    try {
        const body = (await request.json()) as OrderPayload;
        const {
            shirtColor,
            shirtSize,
            printZone,
            imageDataUri,
            textOverlay,
            userEmail,
        } = body;

        // --- Validation ---
        if (!userEmail || !userEmail.includes("@")) {
            return NextResponse.json(
                { error: "A valid email address is required." },
                { status: 400 }
            );
        }
        if (!printZone || !ZONE_DIMENSIONS[printZone]) {
            return NextResponse.json(
                { error: "Invalid print zone." },
                { status: 400 }
            );
        }

        const hasImage = imageDataUri && imageDataUri.startsWith("data:");
        const hasText = textOverlay && textOverlay.text.trim().length > 0;

        if (!hasImage && !hasText) {
            return NextResponse.json(
                { error: "An image or text is required to place an order." },
                { status: 400 }
            );
        }

        const dims = ZONE_DIMENSIONS[printZone];
        const supabase = getSupabaseClient();
        let storagePath: string | null = null;

        // --- Process the image ---
        if (hasImage) {
            let imageBuffer = dataUriToBuffer(imageDataUri);

            // Resize to exact print dimensions as PNG
            imageBuffer = await sharp(imageBuffer)
                .resize(dims.width, dims.height, { fit: "contain", background: { r: 255, g: 255, b: 255, alpha: 0 } })
                .png({ quality: 100 })
                .toBuffer();

            // Bake text overlay onto the image if present
            if (hasText) {
                imageBuffer = await bakeTextOverlay(
                    imageBuffer,
                    textOverlay,
                    dims.width,
                    dims.height
                );
            }

            // Upload to Supabase Storage
            storagePath = `${orderId}/print.png`;
            const { error: uploadError } = await supabase.storage
                .from("print-files")
                .upload(storagePath, imageBuffer, {
                    contentType: "image/png",
                    upsert: true,
                });

            if (uploadError) {
                console.error("[orders] Upload error:", uploadError.message);
                // Non-fatal: we still create the order but without the storage path
                storagePath = null;
            }
        } else if (hasText) {
            // Text-only: create a blank canvas with text baked on
            let imageBuffer = await sharp({
                create: {
                    width: dims.width,
                    height: dims.height,
                    channels: 4,
                    background: { r: 0, g: 0, b: 0, alpha: 0 },
                },
            })
                .png()
                .toBuffer();

            imageBuffer = await bakeTextOverlay(
                imageBuffer,
                textOverlay,
                dims.width,
                dims.height
            );

            storagePath = `${orderId}/print.png`;
            const { error: uploadError } = await supabase.storage
                .from("print-files")
                .upload(storagePath, imageBuffer, {
                    contentType: "image/png",
                    upsert: true,
                });

            if (uploadError) {
                console.error("[orders] Upload error:", uploadError.message);
                storagePath = null;
            }
        }

        // --- Save order record ---
        const { error: insertError } = await supabase.from("orders").insert({
            order_id: orderId,
            status: "created",
            tshirt_color: shirtColor,
            tshirt_size: shirtSize,
            print_zone: printZone,
            image_url: storagePath,
            text_overlay: hasText ? textOverlay : null,
            user_email: userEmail,
            vendor_notified_at: null,
        });

        if (insertError) {
            console.error("[orders] Insert error:", insertError.message);
            return NextResponse.json(
                { error: `Failed to save order: ${insertError.message}` },
                { status: 500 }
            );
        }

        // Fire vendor notification non-blocking
        notifyVendor(orderId).catch((err) =>
            console.error("[vendor] Notification failed:", err)
        );

        return NextResponse.json({
            order_id: orderId,
            status: "created",
        });
    } catch (err: unknown) {
        const message =
            err instanceof Error ? err.message : "Order processing failed.";
        console.error("[orders] Error:", message);
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
