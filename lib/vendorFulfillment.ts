import nodemailer from "nodemailer";
import { getSupabaseClient } from "@/lib/supabase";

/* ─────────────────────────────────────────────
   Print zone physical specs
   ───────────────────────────────────────────── */
const ZONE_SPECS: Record<
    string,
    {
        name: string;
        width_cm: number;
        height_cm: number;
        distance_from_collar_cm: number;
        horizontal_position: string;
    }
> = {
    "front-center": {
        name: "Front Center Chest",
        width_cm: 30,
        height_cm: 35,
        distance_from_collar_cm: 5,
        horizontal_position: "centered",
    },
    "left-chest": {
        name: "Left Chest",
        width_cm: 10,
        height_cm: 10,
        distance_from_collar_cm: 6,
        horizontal_position: "8cm from left seam",
    },
};

/* ─────────────────────────────────────────────
   Main function — called fire-and-forget
   after every successful order insert
   ───────────────────────────────────────────── */
export async function notifyVendor(orderId: string): Promise<void> {
    const supabase = getSupabaseClient();

    // 1. Fetch the complete order record
    const { data: order, error: fetchError } = await supabase
        .from("orders")
        .select("*")
        .eq("order_id", orderId)
        .single();

    if (fetchError || !order) {
        throw new Error(
            `[vendor] Could not fetch order ${orderId}: ${fetchError?.message ?? "not found"}`
        );
    }

    // 2. Generate a signed download URL for the print file (7 days)
    let printFileUrl: string | null = null;
    if (order.image_url) {
        const { data: signedUrlData, error: signedUrlError } =
            await supabase.storage
                .from("print-files")
                .createSignedUrl(order.image_url, 604800); // 7 days

        if (signedUrlError) {
            console.warn(
                `[vendor] Could not generate signed URL: ${signedUrlError.message}`
            );
        } else {
            printFileUrl = signedUrlData.signedUrl;
        }
    }

    // 3. Build zone metadata
    const zone = ZONE_SPECS[order.print_zone] ?? ZONE_SPECS["front-center"];

    // 4. Send email via nodemailer
    const smtpHost = process.env.SMTP_HOST;
    const smtpPort = parseInt(process.env.SMTP_PORT ?? "587", 10);
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;
    const vendorEmail = process.env.VENDOR_EMAIL;

    if (smtpHost && smtpUser && smtpPass && vendorEmail) {
        const transporter = nodemailer.createTransport({
            host: smtpHost,
            port: smtpPort,
            secure: smtpPort === 465,
            auth: { user: smtpUser, pass: smtpPass },
        });

        const textOverlay = order.text_overlay as {
            text?: string;
            fontFamily?: string;
            fontSize?: number;
            color?: string;
            position?: string;
        } | null;

        const htmlBody = buildEmailHtml({
            orderId,
            customerEmail: order.user_email,
            color: order.tshirt_color,
            size: order.tshirt_size,
            zone,
            printFileUrl,
            textOverlay,
            createdAt: order.created_at,
        });

        await transporter.sendMail({
            from: `"ThreadAI Orders" <${smtpUser}>`,
            to: vendorEmail,
            subject: `New ReniXance Order #${orderId}`,
            html: htmlBody,
        });

        console.log(`[vendor] Email sent for order ${orderId}`);
    } else {
        console.warn(
            "[vendor] SMTP not configured — skipping email notification"
        );
    }

    // 5. Send webhook (non-fatal)
    const webhookUrl = process.env.VENDOR_WEBHOOK_URL;
    if (webhookUrl) {
        try {
            const headers: Record<string, string> = {
                "Content-Type": "application/json",
            };
            const webhookSecret = process.env.VENDOR_WEBHOOK_SECRET;
            if (webhookSecret) {
                headers["Authorization"] = `Bearer ${webhookSecret}`;
            }

            const res = await fetch(webhookUrl, {
                method: "POST",
                headers,
                body: JSON.stringify({
                    order_id: orderId,
                    customer_email: order.user_email,
                    tshirt_color: order.tshirt_color,
                    tshirt_size: order.tshirt_size,
                    print_zone: order.print_zone,
                    zone_specs: zone,
                    print_file_url: printFileUrl,
                    text_overlay: order.text_overlay,
                    created_at: order.created_at,
                }),
            });

            console.log(
                `[vendor] Webhook ${res.ok ? "succeeded" : "failed"} (${res.status}) for order ${orderId}`
            );
        } catch (err) {
            console.error(
                `[vendor] Webhook error for order ${orderId}:`,
                err instanceof Error ? err.message : err
            );
            // Non-fatal — do not throw
        }
    }

    // 6. Update order status in Supabase
    const { error: updateError } = await supabase
        .from("orders")
        .update({
            vendor_notified_at: new Date().toISOString(),
            status: "sent_to_vendor",
        })
        .eq("order_id", orderId);

    if (updateError) {
        console.error(
            `[vendor] Failed to update order status: ${updateError.message}`
        );
    } else {
        console.log(`[vendor] Order ${orderId} marked as sent_to_vendor`);
    }
}

/* ─────────────────────────────────────────────
   Email HTML builder
   ───────────────────────────────────────────── */
interface EmailData {
    orderId: string;
    customerEmail: string;
    color: string;
    size: string;
    zone: (typeof ZONE_SPECS)[string];
    printFileUrl: string | null;
    textOverlay: {
        text?: string;
        fontFamily?: string;
        fontSize?: number;
        color?: string;
        position?: string;
    } | null;
    createdAt: string;
}

function buildEmailHtml(d: EmailData): string {
    const timestamp = new Date(d.createdAt).toLocaleString("en-US", {
        dateStyle: "medium",
        timeStyle: "short",
    });

    const textRows = d.textOverlay?.text
        ? `
        <tr><td colspan="2" style="padding:12px 0 4px;font-size:11px;letter-spacing:0.1em;color:#7c3aed;font-weight:700;">TEXT OVERLAY</td></tr>
        <tr><td style="padding:6px 0;color:#666;">Text</td><td style="padding:6px 0;color:#111;font-weight:600;">${escHtml(d.textOverlay.text)}</td></tr>
        <tr><td style="padding:6px 0;color:#666;">Font</td><td style="padding:6px 0;color:#111;">${escHtml(d.textOverlay.fontFamily ?? "sans-serif")}</td></tr>
        <tr><td style="padding:6px 0;color:#666;">Size</td><td style="padding:6px 0;color:#111;">${d.textOverlay.fontSize ?? "—"}px</td></tr>
        <tr><td style="padding:6px 0;color:#666;">Color</td><td style="padding:6px 0;color:#111;">${escHtml(d.textOverlay.color ?? "#000")}</td></tr>
        <tr><td style="padding:6px 0;color:#666;">Position</td><td style="padding:6px 0;color:#111;">${escHtml(d.textOverlay.position ?? "overlay")}</td></tr>
      `
        : "";

    const downloadButton = d.printFileUrl
        ? `
      <tr><td colspan="2" style="padding:20px 0 0;">
        <a href="${d.printFileUrl}" target="_blank" rel="noopener"
           style="display:inline-block;padding:14px 32px;background:#7c3aed;color:#fff;
                  text-decoration:none;border-radius:8px;font-weight:700;font-size:14px;
                  letter-spacing:0.05em;">
          ↓ DOWNLOAD PRINT FILE
        </a>
      </td></tr>
      `
        : `<tr><td colspan="2" style="padding:10px 0;color:#999;font-style:italic;">No print file (text-only rendering by vendor)</td></tr>`;

    return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:Arial,Helvetica,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" role="presentation">
<tr><td align="center" style="padding:32px 16px;">
<table width="100%" style="max-width:520px;border-collapse:collapse;">

  <!-- Header -->
  <tr><td style="background:#0c0c0c;padding:24px 28px;border-radius:12px 12px 0 0;">
    <div style="font-size:11px;letter-spacing:0.2em;color:#888;margin-bottom:4px;">RENIXANCE × THREADAI</div>
    <div style="font-size:22px;font-weight:800;color:#fff;letter-spacing:0.05em;">NEW ORDER</div>
  </td></tr>

  <!-- Body -->
  <tr><td style="background:#fff;padding:28px;border:1px solid #e5e5e5;border-top:none;">
    <table width="100%" style="font-size:13px;line-height:1.8;border-collapse:collapse;">

      <tr><td colspan="2" style="padding:0 0 12px;">
        <div style="font-size:10px;letter-spacing:0.15em;color:#888;margin-bottom:2px;">ORDER ID</div>
        <div style="font-size:15px;font-weight:700;color:#111;word-break:break-all;">${escHtml(d.orderId)}</div>
      </td></tr>

      <tr><td style="padding:6px 0;color:#666;width:40%;">Customer</td><td style="padding:6px 0;color:#111;">${escHtml(d.customerEmail)}</td></tr>
      <tr><td style="padding:6px 0;color:#666;">Garment</td><td style="padding:6px 0;color:#111;font-weight:600;">${escHtml(d.color)} · ${escHtml(d.size)}</td></tr>

      <tr><td colspan="2" style="padding:12px 0 4px;font-size:11px;letter-spacing:0.1em;color:#7c3aed;font-weight:700;">PRINT ZONE</td></tr>
      <tr><td style="padding:6px 0;color:#666;">Zone</td><td style="padding:6px 0;color:#111;font-weight:600;">${escHtml(d.zone.name)}</td></tr>
      <tr><td style="padding:6px 0;color:#666;">Dimensions</td><td style="padding:6px 0;color:#111;">${d.zone.width_cm} × ${d.zone.height_cm} cm</td></tr>
      <tr><td style="padding:6px 0;color:#666;">From collar</td><td style="padding:6px 0;color:#111;">${d.zone.distance_from_collar_cm} cm</td></tr>
      <tr><td style="padding:6px 0;color:#666;">Horizontal</td><td style="padding:6px 0;color:#111;">${escHtml(d.zone.horizontal_position)}</td></tr>
      <tr><td style="padding:6px 0;color:#666;">Technique</td><td style="padding:6px 0;color:#111;font-weight:600;">DTG 300 DPI PNG</td></tr>

      ${textRows}

      <tr><td colspan="2" style="border-top:1px solid #eee;margin-top:12px;padding-top:12px;"></td></tr>
      <tr><td style="padding:6px 0;color:#666;">Ordered</td><td style="padding:6px 0;color:#111;">${timestamp}</td></tr>

      ${downloadButton}

    </table>
  </td></tr>

  <!-- Footer -->
  <tr><td style="background:#fafafa;padding:20px 28px;border:1px solid #e5e5e5;border-top:none;border-radius:0 0 12px 12px;text-align:center;">
    <div style="font-size:11px;color:#999;letter-spacing:0.05em;">Fulfill within 3-5 business days</div>
  </td></tr>

</table>
</td></tr>
</table>
</body>
</html>`;
}

function escHtml(str: string): string {
    return str
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}
