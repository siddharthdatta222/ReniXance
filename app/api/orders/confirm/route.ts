import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { getSupabaseClient } from "@/lib/supabase";

const ZONE_NAMES: Record<string, string> = {
    "front-center": "Front Center (A)",
    "left-chest": "Left Chest (B)",
};

export async function POST(request: NextRequest) {
    try {
        const { orderId } = (await request.json()) as { orderId: string };

        if (!orderId) {
            return NextResponse.json(
                { error: "orderId is required" },
                { status: 400 }
            );
        }

        // Fetch order
        const supabase = getSupabaseClient();
        const { data: order, error } = await supabase
            .from("orders")
            .select("*")
            .eq("order_id", orderId)
            .single();

        if (error || !order) {
            return NextResponse.json(
                { error: "Order not found" },
                { status: 404 }
            );
        }

        // Check SMTP config
        const smtpHost = process.env.SMTP_HOST;
        const smtpPort = parseInt(process.env.SMTP_PORT ?? "587", 10);
        const smtpUser = process.env.SMTP_USER;
        const smtpPass = process.env.SMTP_PASS;

        if (!smtpHost || !smtpUser || !smtpPass) {
            console.warn("[confirm] SMTP not configured — skipping email");
            return NextResponse.json({ sent: false, reason: "smtp_not_configured" });
        }

        const userEmail = order.user_email as string;
        if (!userEmail) {
            return NextResponse.json({ sent: false, reason: "no_email" });
        }

        const transporter = nodemailer.createTransport({
            host: smtpHost,
            port: smtpPort,
            secure: smtpPort === 465,
            auth: { user: smtpUser, pass: smtpPass },
        });

        const color = order.tshirt_color as string;
        const size = order.tshirt_size as string;
        const printZone = order.print_zone as string;
        const zoneName = ZONE_NAMES[printZone] ?? printZone;

        const html = buildConfirmationEmail({
            orderId,
            color,
            size,
            zoneName,
        });

        await transporter.sendMail({
            from: `"ReniXance" <${smtpUser}>`,
            to: userEmail,
            subject: `Your ReniXance order is confirmed! #${orderId}`,
            html,
        });

        console.log(`[confirm] Email sent to ${userEmail} for order ${orderId}`);
        return NextResponse.json({ sent: true });
    } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Unknown error";
        console.error("[confirm] Error:", msg);
        return NextResponse.json({ error: msg }, { status: 500 });
    }
}

/* ─────────────────────────────────────────────
   Confirmation email HTML
   ───────────────────────────────────────────── */
function buildConfirmationEmail(d: {
    orderId: string;
    color: string;
    size: string;
    zoneName: string;
}): string {
    return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:Arial,Helvetica,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" role="presentation">
<tr><td align="center" style="padding:32px 16px;">
<table width="100%" style="max-width:520px;border-collapse:collapse;">

  <!-- Header -->
  <tr><td style="background:#0c0c0c;padding:28px 32px;border-radius:12px 12px 0 0;text-align:center;">
    <div style="font-size:11px;letter-spacing:0.25em;color:#666;margin-bottom:6px;">RENIXANCE</div>
    <div style="font-size:24px;font-weight:800;color:#fff;letter-spacing:0.05em;">ORDER CONFIRMED ✦</div>
  </td></tr>

  <!-- Body -->
  <tr><td style="background:#fff;padding:32px;border:1px solid #e5e5e5;border-top:none;">

    <div style="text-align:center;margin-bottom:24px;">
      <div style="font-size:14px;color:#333;line-height:1.6;">
        Thanks for your order! We&rsquo;re getting your<br>custom design ready for production.
      </div>
    </div>

    <table width="100%" style="font-size:13px;line-height:1.8;border-collapse:collapse;">
      <tr><td colspan="2" style="padding-bottom:12px;">
        <div style="font-size:10px;letter-spacing:0.15em;color:#999;margin-bottom:2px;">ORDER ID</div>
        <div style="font-size:14px;font-weight:700;color:#111;word-break:break-all;">${esc(d.orderId)}</div>
      </td></tr>

      <tr>
        <td style="padding:6px 0;color:#888;width:40%;">Garment</td>
        <td style="padding:6px 0;color:#111;font-weight:600;">${esc(d.color)} Drop Shoulder Tee</td>
      </tr>
      <tr>
        <td style="padding:6px 0;color:#888;">Size</td>
        <td style="padding:6px 0;color:#111;font-weight:600;">${esc(d.size)}</td>
      </tr>
      <tr>
        <td style="padding:6px 0;color:#888;">Print Zone</td>
        <td style="padding:6px 0;color:#111;">${esc(d.zoneName)}</td>
      </tr>
    </table>

    <div style="margin-top:24px;padding:16px;background:#f9f9f9;border-radius:8px;border:1px solid #eee;text-align:center;">
      <div style="font-size:10px;letter-spacing:0.15em;color:#999;margin-bottom:8px;">WHAT HAPPENS NEXT</div>
      <div style="font-size:13px;color:#444;line-height:1.8;">
        1. Design review by our team<br>
        2. Printing &amp; quality check<br>
        3. We&rsquo;ll email you when it ships
      </div>
    </div>

  </td></tr>

  <!-- Footer -->
  <tr><td style="background:#0c0c0c;padding:24px 32px;border-radius:0 0 12px 12px;text-align:center;">
    <div style="font-size:12px;color:#666;margin-bottom:4px;">We&rsquo;ll be in touch when your order ships.</div>
    <div style="font-size:10px;letter-spacing:0.2em;color:#444;margin-top:12px;">RENIXANCE × THREADAI</div>
  </td></tr>

</table>
</td></tr>
</table>
</body>
</html>`;
}

function esc(s: string): string {
    return s
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}
