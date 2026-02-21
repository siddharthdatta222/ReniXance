"use client";

import { useDesignStore } from "@/lib/store";
import { SHIRT_COLORS, SHIRT_SIZES } from "@/lib/constants";

export default function LeftSidebar() {
    const shirtColor = useDesignStore((s) => s.shirtColor);
    const size = useDesignStore((s) => s.size);
    const activeZone = useDesignStore((s) => s.activeZone);
    const setShirtColor = useDesignStore((s) => s.setShirtColor);
    const setSize = useDesignStore((s) => s.setSize);
    const setActiveZone = useDesignStore((s) => s.setActiveZone);

    return (
        <div className="flex flex-col h-full" style={{ padding: "20px 16px" }}>
            {/* SECTION 1 — GARMENT COLOR */}
            <div>
                <div className="section-label">GARMENT COLOR</div>
                <div className="flex flex-col gap-2.5">
                    {SHIRT_COLORS.map((c) => {
                        const selected = shirtColor.name === c.name;
                        return (
                            <button
                                key={c.name}
                                onClick={() => setShirtColor(c)}
                                className="flex items-center gap-3 transition-all duration-150 group relative"
                                style={{
                                    background: "none",
                                    border: "none",
                                    cursor: "pointer",
                                    padding: 0,
                                }}
                            >
                                <span
                                    className="transition-all duration-200"
                                    style={{
                                        width: 28, height: 28,
                                        borderRadius: "50%",
                                        background: c.value,
                                        outline: selected ? "2px solid var(--accent)" : "none",
                                        outlineOffset: 3,
                                        border: c.name === "Black" ? "1px solid var(--border-bright)" : "none",
                                        flexShrink: 0,
                                        boxShadow: selected ? "0 0 10px rgba(255,23,68,0.35)" : "none",
                                    }}
                                />
                                <span
                                    style={{
                                        fontFamily: "var(--font-mono)",
                                        fontSize: 10,
                                        color: selected ? "var(--text-primary)" : "var(--text-secondary)",
                                    }}
                                >
                                    {c.name}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Divider */}
            <div className="my-5" style={{ height: 1, background: "var(--border)" }} />

            {/* SECTION 2 — SIZE */}
            <div>
                <div className="section-label">SIZE</div>
                <div className="flex flex-wrap gap-2">
                    {SHIRT_SIZES.map((s) => (
                        <button
                            key={s}
                            onClick={() => setSize(s)}
                            className="transition-all duration-150"
                            style={{
                                fontFamily: "var(--font-mono)",
                                fontSize: 11,
                                padding: "6px 12px",
                                borderRadius: "var(--radius-sm)",
                                border: `1px solid ${size === s ? "var(--accent)" : "var(--border-bright)"}`,
                                background: size === s ? "var(--accent)" : "transparent",
                                color: size === s ? "#F0E6D3" : "var(--text-secondary)",
                                cursor: "pointer",
                            }}
                            onMouseEnter={(e) => {
                                if (size !== s) {
                                    e.currentTarget.style.borderColor = "rgba(255,23,68,0.5)";
                                }
                            }}
                            onMouseLeave={(e) => {
                                if (size !== s) {
                                    e.currentTarget.style.borderColor = "var(--border-bright)";
                                }
                            }}
                        >
                            {s}
                        </button>
                    ))}
                </div>
            </div>

            {/* Divider */}
            <div className="my-5" style={{ height: 1, background: "var(--border)" }} />

            {/* SECTION 3 — PRINT ZONE */}
            <div>
                <div className="section-label">PRINT ZONE</div>
                <div className="flex items-center justify-center gap-3">
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--text-muted)" }}>
                        A
                    </span>
                    {/* Mini T-shirt diagram */}
                    <svg width="80" height="96" viewBox="0 0 80 96" className="block">
                        {/* Shirt silhouette */}
                        <path
                            d="M24 12 Q24 8 28 6 Q32 4 40 3.6 Q48 4 52 6 Q56 8 56 12 L68 20 Q70 22 70 25 L64 32 Q63 33 61 32 L57 28 L58 80 Q58 84 54 85 L26 85 Q22 84 22 80 L23 28 L19 32 Q17 33 16 32 L10 25 Q10 22 12 20 Z"
                            fill="var(--bg-elevated)"
                            stroke="rgba(255,23,68,0.3)"
                            strokeWidth="1"
                        />
                        {/* Zone A — Front Center */}
                        <rect
                            x="29" y="23" width="23" height="27" rx="1"
                            fill={activeZone === "front-center" ? "rgba(255,23,68,0.25)" : "transparent"}
                            stroke={activeZone === "front-center" ? "rgba(255,23,68,0.6)" : "var(--border-bright)"}
                            strokeWidth="1"
                            strokeDasharray={activeZone === "front-center" ? "0" : "2 1"}
                            className="cursor-pointer"
                            onClick={() => setActiveZone("front-center")}
                        />
                        {/* Zone B — Left Chest */}
                        <rect
                            x="47" y="20" width="8" height="8" rx="1"
                            fill={activeZone === "left-chest" ? "rgba(255,23,68,0.25)" : "transparent"}
                            stroke={activeZone === "left-chest" ? "rgba(255,23,68,0.6)" : "var(--border-bright)"}
                            strokeWidth="1"
                            strokeDasharray={activeZone === "left-chest" ? "0" : "2 1"}
                            className="cursor-pointer"
                            onClick={() => setActiveZone("left-chest")}
                        />
                    </svg>
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--text-muted)" }}>
                        B
                    </span>
                </div>
                <div
                    className="text-center mt-2"
                    style={{
                        fontFamily: "var(--font-mono)",
                        fontSize: 10,
                        color: "var(--text-secondary)",
                    }}
                >
                    {activeZone === "front-center" ? "Front Center" : "Left Chest"}
                </div>
            </div>

            {/* Spacer */}
            <div className="flex-1" />

            {/* SECTION 4 — MOCKUP INFO */}
            <div
                className="ornament-corners ornament-corners-bottom relative"
                style={{
                    background: "var(--bg-elevated)",
                    border: "1px solid rgba(201,168,76,0.2)",
                    borderRadius: "var(--radius-md)",
                    padding: 12,
                    fontFamily: "var(--font-mono)",
                    fontSize: 9,
                    color: "var(--text-secondary)",
                    lineHeight: 1.8,
                }}
            >
                ZONE A&nbsp;&nbsp;30×35cm<br />
                ZONE B&nbsp;&nbsp;10×10cm<br />
                PRINT&nbsp;&nbsp;&nbsp;DTG 300DPI<br />
                FILE&nbsp;&nbsp;&nbsp;&nbsp;PNG / CMYK
            </div>
        </div>
    );
}
