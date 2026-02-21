"use client";

import { useState } from "react";

/* ─────────────────────────────────────────────
   Copy-to-clipboard button for Order ID
   ───────────────────────────────────────────── */
export function CopyOrderId({ orderId }: { orderId: string }) {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(orderId);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // Fallback
            const ta = document.createElement("textarea");
            ta.value = orderId;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand("copy");
            document.body.removeChild(ta);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <button
            onClick={handleCopy}
            className="flex items-center gap-2 transition-all duration-150"
            style={{
                fontFamily: "var(--font-mono)",
                fontSize: 11,
                color: copied ? "#22c55e" : "var(--text-primary)",
                background: "var(--bg-panel)",
                border: "1px solid var(--border)",
                borderRadius: "var(--radius-sm)",
                padding: "6px 10px",
                cursor: "pointer",
            }}
        >
            <span className="truncate" style={{ maxWidth: 100 }}>
                {orderId.slice(0, 8)}…
            </span>
            <span style={{ fontSize: 10, color: copied ? "#22c55e" : "var(--text-muted)" }}>
                {copied ? "✓ COPIED" : "COPY"}
            </span>
        </button>
    );
}

/* ─────────────────────────────────────────────
   Share button — Web Share API with clipboard fallback
   ───────────────────────────────────────────── */
export function ShareButton({ orderId }: { orderId: string }) {
    const [shared, setShared] = useState(false);

    const handleShare = async () => {
        const shareText = `I just designed a custom tee on ReniXance! 🎨✦ Order #${orderId.slice(0, 8)}`;
        const shareUrl = typeof window !== "undefined" ? window.location.href : "";

        if (navigator.share) {
            try {
                await navigator.share({ title: "My ReniXance Design", text: shareText, url: shareUrl });
            } catch {
                // User cancelled share
            }
        } else {
            // Fallback: copy to clipboard
            try {
                await navigator.clipboard.writeText(`${shareText}\n${shareUrl}`);
                setShared(true);
                setTimeout(() => setShared(false), 2000);
            } catch {
                // Silent fail
            }
        }
    };

    return (
        <button
            onClick={handleShare}
            className="flex-1 flex items-center justify-center gap-2 transition-all duration-200"
            style={{
                height: 48,
                borderRadius: "var(--radius-md)",
                background: "var(--accent)",
                color: "white",
                fontFamily: "var(--font-mono)",
                fontSize: 12,
                fontWeight: 600,
                letterSpacing: "0.05em",
                cursor: "pointer",
                border: "none",
            }}
            onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = "0 0 20px var(--accent-glow)";
            }}
            onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = "none";
            }}
        >
            {shared ? "✓ COPIED LINK" : "SHARE YOUR DESIGN"}
        </button>
    );
}

/* ─────────────────────────────────────────────
   Animated SVG Checkmark
   ───────────────────────────────────────────── */
export function AnimatedCheckmark() {
    return (
        <svg width="80" height="80" viewBox="0 0 80 80" fill="none">
            <circle
                cx="40"
                cy="40"
                r="38"
                stroke="var(--accent)"
                strokeWidth="2.5"
                className="checkmark-circle"
            />
            <path
                d="M25 42 L35 52 L55 30"
                stroke="var(--accent)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
                className="checkmark-path"
            />
        </svg>
    );
}
