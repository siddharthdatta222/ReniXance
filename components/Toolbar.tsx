"use client";

import { useDesignStore } from "@/lib/store";

type AppStatus = "ready" | "generating" | "order-ready";

export default function Toolbar() {
    const hasAnyDesign = useDesignStore((s) => s.hasAnyDesign);
    const setOrderModalOpen = useDesignStore((s) => s.setOrderModalOpen);
    // Determine status from store state
    const status: AppStatus = hasAnyDesign() ? "order-ready" : "ready";

    const statusConfig = {
        ready: { dot: "var(--text-secondary)", label: "READY", pulse: false },
        generating: { dot: "var(--accent)", label: "GENERATING...", pulse: true },
        "order-ready": { dot: "var(--accent)", label: "READY TO ORDER", pulse: false },
    };

    const s = statusConfig[status];

    return (
        <header
            className="flex items-center justify-between shrink-0 px-4"
            style={{
                height: 52,
                background: "var(--bg-panel)",
                borderBottom: "1px solid rgba(255,23,68,0.2)",
            }}
        >
            {/* LEFT: Medallion Logo + Wordmark */}
            <div className="flex items-center gap-3">
                {/* Ornamental medallion R */}
                <div
                    className="flex items-center justify-center transition-all duration-200"
                    style={{
                        width: 28, height: 28,
                        borderRadius: "50%",
                        border: "1px solid var(--accent)",
                        background: "transparent",
                        cursor: "pointer",
                    }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.boxShadow = "0 0 12px rgba(255,23,68,0.4)";
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.boxShadow = "none";
                    }}
                >
                    <span
                        style={{
                            fontFamily: "var(--font-serif)",
                            fontStyle: "italic",
                            fontSize: 14,
                            fontWeight: 400,
                            color: "var(--accent)",
                            lineHeight: 1,
                        }}
                    >
                        R
                    </span>
                </div>

                {/* RENIXANCE wordmark */}
                <span
                    style={{
                        fontFamily: "var(--font-serif)",
                        fontSize: 16,
                        fontWeight: 700,
                        letterSpacing: "0.05em",
                        color: "var(--accent)",
                    }}
                >
                    RENIXANCE
                </span>

                {/* Divider */}
                <div
                    className="hidden sm:block"
                    style={{
                        width: 1,
                        height: 20,
                        background: "rgba(255,23,68,0.15)",
                    }}
                />

                {/* Subtitle */}
                <span
                    className="hidden sm:inline"
                    style={{
                        fontFamily: "var(--font-mono)",
                        fontSize: 9,
                        letterSpacing: "0.25em",
                        color: "var(--text-secondary)",
                    }}
                >
                    DESIGN STUDIO
                </span>
            </div>

            {/* CENTER: Status pill */}
            <div
                className="hidden sm:flex items-center gap-2 px-3 py-1.5"
                style={{
                    border: "1px solid rgba(255,23,68,0.3)",
                    background: "var(--bg-elevated)",
                    borderRadius: 999,
                    fontFamily: "var(--font-mono)",
                    fontSize: 10,
                    color: "var(--text-secondary)",
                }}
            >
                <span
                    className={s.pulse ? "dot-pulse" : ""}
                    style={{
                        width: 6, height: 6,
                        borderRadius: "50%",
                        background: s.dot,
                        display: "inline-block",
                    }}
                />
                {s.label}
            </div>

            {/* RIGHT: Actions */}
            <div className="flex items-center gap-2">
                <button
                    className="px-3 py-1.5 text-[10px] transition-all duration-150"
                    style={{
                        fontFamily: "var(--font-mono)",
                        color: "var(--text-secondary)",
                        letterSpacing: "0.1em",
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = "var(--accent)")}
                    onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-secondary)")}
                >
                    RESET
                </button>
                <button
                    className="px-2 py-1.5 text-[10px] flex items-center gap-1 transition-all duration-150"
                    style={{
                        fontFamily: "var(--font-mono)",
                        color: "var(--text-secondary)",
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = "var(--accent)")}
                    onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-secondary)")}
                >
                    ↩ UNDO
                </button>
                <div
                    style={{
                        width: 1,
                        height: 16,
                        margin: "0 4px",
                        background: "rgba(255,23,68,0.15)",
                    }}
                />
                <button
                    disabled={!hasAnyDesign()}
                    onClick={() => hasAnyDesign() && setOrderModalOpen(true)}
                    className="px-4 py-1.5 transition-all duration-200"
                    style={{
                        fontFamily: "var(--font-mono)",
                        fontSize: 11,
                        fontWeight: 700,
                        letterSpacing: "0.1em",
                        background: "linear-gradient(135deg, #FF1744, #CC0033)",
                        color: "#F0E6D3",
                        borderRadius: "var(--radius-sm)",
                        border: "none",
                        opacity: hasAnyDesign() ? 1 : 0.3,
                        cursor: hasAnyDesign() ? "pointer" : "not-allowed",
                    }}
                    onMouseEnter={(e) => {
                        if (hasAnyDesign()) {
                            e.currentTarget.style.filter = "brightness(1.15)";
                            e.currentTarget.style.boxShadow = "0 0 24px rgba(255,23,68,0.45)";
                        }
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.filter = "none";
                        e.currentTarget.style.boxShadow = "none";
                    }}
                >
                    ✦ ORDER NOW
                </button>
            </div>
        </header>
    );
}
