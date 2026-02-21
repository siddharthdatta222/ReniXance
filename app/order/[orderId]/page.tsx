import Link from "next/link";
import { getSupabaseClient } from "@/lib/supabase";
import {
    AnimatedCheckmark,
    CopyOrderId,
    ShareButton,
} from "@/components/OrderConfirmClient";

/* ─────────────────────────────────────────────
   Zone display names
   ───────────────────────────────────────────── */
const ZONE_NAMES: Record<string, string> = {
    "front-center": "Front Center (A)",
    "left-chest": "Left Chest (B)",
};

/* ─────────────────────────────────────────────
   Mask email: sid***@gmail.com
   ───────────────────────────────────────────── */
function maskEmail(email: string): string {
    const [local, domain] = email.split("@");
    if (!domain) return email;
    const visible = local.slice(0, 3);
    return `${visible}***@${domain}`;
}

/* ─────────────────────────────────────────────
   Server component — fetches order from Supabase
   ───────────────────────────────────────────── */
interface PageProps {
    params: Promise<{ orderId: string }>;
}

export default async function OrderConfirmationPage({ params }: PageProps) {
    const { orderId } = await params;

    let order: Record<string, unknown> | null = null;
    let fetchError = false;

    try {
        const supabase = getSupabaseClient();
        const { data, error } = await supabase
            .from("orders")
            .select("*")
            .eq("order_id", orderId)
            .single();

        if (error || !data) {
            fetchError = true;
        } else {
            order = data;
        }
    } catch {
        fetchError = true;
    }

    // Fire confirmation email (non-blocking, best-effort)
    if (order) {
        const baseUrl =
            process.env.NEXT_PUBLIC_APP_URL ??
            process.env.VERCEL_URL ??
            "http://localhost:3000";
        const confirmUrl = `${baseUrl.startsWith("http") ? baseUrl : `https://${baseUrl}`}/api/orders/confirm`;

        fetch(confirmUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ orderId }),
        }).catch(() => {
            /* best-effort, non-fatal */
        });
    }

    /* ────── NOT FOUND STATE ────── */
    if (fetchError || !order) {
        return (
            <div
                className="min-h-screen flex items-center justify-center"
                style={{ background: "var(--bg-base)" }}
            >
                <div
                    className="text-center mx-4 w-full"
                    style={{
                        maxWidth: 480,
                        background: "var(--bg-panel)",
                        border: "1px solid var(--border)",
                        borderRadius: "var(--radius-lg)",
                        padding: 48,
                    }}
                >
                    <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
                    <h1
                        style={{
                            fontFamily: "var(--font-mono)",
                            fontSize: 16,
                            fontWeight: 700,
                            letterSpacing: "0.1em",
                            color: "var(--text-primary)",
                            marginBottom: 8,
                        }}
                    >
                        ORDER NOT FOUND
                    </h1>
                    <p
                        style={{
                            fontFamily: "var(--font-mono)",
                            fontSize: 12,
                            color: "var(--text-secondary)",
                            marginBottom: 32,
                            lineHeight: 1.6,
                        }}
                    >
                        We couldn&apos;t find an order with this ID. <br />
                        Please check the link and try again.
                    </p>
                    <Link
                        href="/"
                        style={{
                            fontFamily: "var(--font-mono)",
                            fontSize: 12,
                            fontWeight: 600,
                            color: "white",
                            background: "var(--accent)",
                            borderRadius: "var(--radius-md)",
                            padding: "12px 24px",
                            textDecoration: "none",
                            display: "inline-block",
                        }}
                    >
                        ← BACK TO STUDIO
                    </Link>
                </div>
            </div>
        );
    }

    /* ────── CONFIRMED STATE ────── */
    const color = order.tshirt_color as string;
    const size = order.tshirt_size as string;
    const printZone = order.print_zone as string;
    const userEmail = order.user_email as string;
    const zoneName = ZONE_NAMES[printZone] ?? printZone;

    return (
        <div
            className="flex items-center justify-center"
            style={{
                position: "fixed",
                inset: 0,
                background: "var(--bg-base)",
                overflowY: "auto",
                zIndex: 50,
            }}
        >
            <div
                className="w-full mx-4"
                style={{ maxWidth: 560, padding: "40px 0" }}
            >
                {/* ── CHECKMARK ── */}
                <div className="flex justify-center animate-fade-in-up">
                    <AnimatedCheckmark />
                </div>

                {/* ── HEADLINE ── */}
                <div className="text-center mt-6 animate-fade-in-up-delay">
                    <p
                        style={{
                            fontFamily: "var(--font-mono)",
                            fontSize: 11,
                            letterSpacing: "0.2em",
                            color: "var(--text-muted)",
                            marginBottom: 8,
                        }}
                    >
                        ORDER CONFIRMED
                    </p>
                    <h1
                        style={{
                            fontSize: 24,
                            fontWeight: 700,
                            color: "var(--text-primary)",
                            lineHeight: 1.3,
                        }}
                    >
                        Your design is heading
                        <br />
                        to production
                    </h1>
                </div>

                {/* ── ORDER DETAILS CARD ── */}
                <div
                    className="animate-fade-in-up-delay-2"
                    style={{
                        background: "var(--bg-elevated)",
                        border: "1px solid var(--border)",
                        borderRadius: "var(--radius-lg)",
                        padding: 24,
                        marginTop: 32,
                    }}
                >
                    {/* Order ID row */}
                    <div className="flex items-center justify-between">
                        <span
                            style={{
                                fontFamily: "var(--font-mono)",
                                fontSize: 9,
                                letterSpacing: "0.15em",
                                color: "var(--text-muted)",
                            }}
                        >
                            ORDER ID
                        </span>
                        <CopyOrderId orderId={orderId} />
                    </div>

                    {/* Divider */}
                    <div
                        style={{
                            height: 1,
                            background: "var(--border)",
                            margin: "16px 0",
                        }}
                    />

                    {/* Detail rows */}
                    <div
                        className="flex flex-col gap-3"
                        style={{
                            fontFamily: "var(--font-mono)",
                            fontSize: 12,
                        }}
                    >
                        <DetailRow
                            label="GARMENT"
                            value={`${color} Drop Shoulder Tee`}
                        />
                        <DetailRow label="SIZE">
                            <span
                                style={{
                                    background: "var(--bg-panel)",
                                    border: "1px solid var(--border)",
                                    borderRadius: "var(--radius-sm)",
                                    padding: "3px 10px",
                                    fontWeight: 600,
                                    color: "var(--text-primary)",
                                }}
                            >
                                {size}
                            </span>
                        </DetailRow>
                        <DetailRow label="PRINT ZONE" value={zoneName} />
                        <DetailRow label="STATUS">
                            <span
                                style={{
                                    background: "rgba(245,158,11,0.1)",
                                    border: "1px solid rgba(245,158,11,0.25)",
                                    color: "var(--accent)",
                                    borderRadius: "var(--radius-sm)",
                                    padding: "3px 10px",
                                    fontWeight: 600,
                                    fontSize: 10,
                                    letterSpacing: "0.1em",
                                }}
                            >
                                IN PRODUCTION
                            </span>
                        </DetailRow>
                    </div>

                    {/* Divider */}
                    <div
                        style={{
                            height: 1,
                            background: "var(--border)",
                            margin: "16px 0",
                        }}
                    />

                    {/* Email */}
                    <DetailRow
                        label="CONFIRMATION SENT TO"
                        value={maskEmail(userEmail)}
                    />
                </div>

                {/* ── WHAT HAPPENS NEXT ── */}
                <div
                    className="animate-fade-in-up-delay-2"
                    style={{ marginTop: 32 }}
                >
                    <p
                        style={{
                            fontFamily: "var(--font-mono)",
                            fontSize: 9,
                            letterSpacing: "0.15em",
                            color: "var(--text-muted)",
                            marginBottom: 16,
                        }}
                    >
                        WHAT HAPPENS NEXT
                    </p>

                    <div className="flex flex-col gap-0">
                        <TimelineStep
                            active
                            label="Design received by production team"
                            last={false}
                        />
                        <TimelineStep
                            active={false}
                            label="Printing & quality check"
                            last={false}
                        />
                        <TimelineStep
                            active={false}
                            label="Shipped to you"
                            last
                        />
                    </div>
                </div>

                {/* ── BOTTOM ACTIONS ── */}
                <div
                    className="flex gap-3 animate-fade-in-up-delay-3"
                    style={{ marginTop: 32 }}
                >
                    <Link
                        href="/"
                        className="flex-1 flex items-center justify-center transition-all duration-200"
                        style={{
                            height: 48,
                            borderRadius: "var(--radius-md)",
                            border: "1px solid var(--border-bright)",
                            background: "transparent",
                            color: "var(--text-secondary)",
                            fontFamily: "var(--font-mono)",
                            fontSize: 12,
                            fontWeight: 600,
                            letterSpacing: "0.05em",
                            textDecoration: "none",
                        }}
                    >
                        DESIGN ANOTHER
                    </Link>
                    <ShareButton orderId={orderId} />
                </div>
            </div>
        </div>
    );
}

/* ─────────────────────────────────────────────
   Helper components
   ───────────────────────────────────────────── */
function DetailRow({
    label,
    value,
    children,
}: {
    label: string;
    value?: string;
    children?: React.ReactNode;
}) {
    return (
        <div className="flex items-center justify-between">
            <span
                style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: 9,
                    letterSpacing: "0.15em",
                    color: "var(--text-muted)",
                }}
            >
                {label}
            </span>
            {children ?? (
                <span
                    style={{
                        fontFamily: "var(--font-mono)",
                        fontSize: 12,
                        color: "var(--text-primary)",
                    }}
                >
                    {value}
                </span>
            )}
        </div>
    );
}

function TimelineStep({
    active,
    label,
    last,
}: {
    active: boolean;
    label: string;
    last: boolean;
}) {
    return (
        <div className="flex items-start gap-3" style={{ minHeight: last ? 0 : 40 }}>
            {/* Dot + connector line */}
            <div className="flex flex-col items-center" style={{ width: 16 }}>
                <div
                    style={{
                        width: 10,
                        height: 10,
                        borderRadius: "50%",
                        background: active ? "var(--accent)" : "transparent",
                        border: active
                            ? "none"
                            : "1.5px solid var(--border-bright)",
                        boxShadow: active
                            ? "0 0 8px var(--accent-glow)"
                            : "none",
                        flexShrink: 0,
                        marginTop: 3,
                    }}
                />
                {!last && (
                    <div
                        style={{
                            width: 1,
                            flex: 1,
                            minHeight: 20,
                            background: "var(--border)",
                        }}
                    />
                )}
            </div>
            {/* Label */}
            <span
                style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: 12,
                    color: active
                        ? "var(--text-primary)"
                        : "var(--text-secondary)",
                    paddingBottom: last ? 0 : 12,
                }}
            >
                {active ? "✦ " : ""}
                {label}
            </span>
        </div>
    );
}
