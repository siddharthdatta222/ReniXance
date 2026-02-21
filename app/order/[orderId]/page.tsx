"use client";

import { useParams } from "next/navigation";
import Link from "next/link";

export default function OrderConfirmation() {
    const params = useParams();
    const orderId = params.orderId as string;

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
                {/* Success icon */}
                <div
                    className="mx-auto mb-6 flex items-center justify-center"
                    style={{
                        width: 64,
                        height: 64,
                        borderRadius: "50%",
                        background: "rgba(34,197,94,0.1)",
                        border: "2px solid rgba(34,197,94,0.3)",
                    }}
                >
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                    </svg>
                </div>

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
                    ORDER CONFIRMED
                </h1>

                <p
                    style={{
                        fontFamily: "var(--font-mono)",
                        fontSize: 12,
                        color: "var(--text-secondary)",
                        marginBottom: 24,
                        lineHeight: 1.6,
                    }}
                >
                    Your custom T-shirt is being prepared for production.
                </p>

                {/* Order ID */}
                <div
                    style={{
                        background: "var(--bg-elevated)",
                        border: "1px solid var(--border)",
                        borderRadius: "var(--radius-md)",
                        padding: "12px 16px",
                        marginBottom: 32,
                    }}
                >
                    <div
                        style={{
                            fontFamily: "var(--font-mono)",
                            fontSize: 9,
                            color: "var(--text-muted)",
                            letterSpacing: "0.15em",
                            marginBottom: 4,
                        }}
                    >
                        ORDER ID
                    </div>
                    <div
                        className="break-all"
                        style={{
                            fontFamily: "var(--font-mono)",
                            fontSize: 11,
                            color: "var(--accent-2)",
                        }}
                    >
                        {orderId}
                    </div>
                </div>

                {/* Timeline */}
                <div
                    className="text-left mb-8"
                    style={{
                        fontFamily: "var(--font-mono)",
                        fontSize: 10,
                        color: "var(--text-muted)",
                        lineHeight: 2.2,
                    }}
                >
                    <div className="flex items-center gap-2">
                        <span style={{ color: "#22c55e" }}>●</span>
                        <span style={{ color: "var(--text-secondary)" }}>Order received</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span style={{ color: "var(--text-muted)" }}>○</span>
                        <span>Design review — within 24 hours</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span style={{ color: "var(--text-muted)" }}>○</span>
                        <span>Production — 2-3 business days</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span style={{ color: "var(--text-muted)" }}>○</span>
                        <span>Shipment notification via email</span>
                    </div>
                </div>

                <Link
                    href="/"
                    className="inline-flex items-center gap-2 transition-all duration-200"
                    style={{
                        fontFamily: "var(--font-mono)",
                        fontSize: 12,
                        fontWeight: 600,
                        color: "white",
                        background: "var(--accent)",
                        borderRadius: "var(--radius-md)",
                        padding: "12px 24px",
                        textDecoration: "none",
                    }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.boxShadow = "0 0 20px var(--accent-glow)";
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.boxShadow = "none";
                    }}
                >
                    ← DESIGN ANOTHER
                </Link>
            </div>
        </div>
    );
}
