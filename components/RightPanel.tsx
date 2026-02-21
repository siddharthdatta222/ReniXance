"use client";

import { useState } from "react";
import { useDesignStore } from "@/lib/store";
import { FONT_FAMILIES, TEXT_COLORS } from "@/lib/constants";
import { FontFamily, TextPosition } from "@/types/designer";
import { OrderPayload } from "@/types/order";

interface RightPanelProps {
    onImageGenerated: (imageUrl: string) => void;
}

/* ==========================================================
   AI IMAGE PROMPT SECTION
   ========================================================== */
function AiPromptSection({ onImageGenerated }: { onImageGenerated: (url: string) => void }) {
    const [prompt, setPrompt] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [hovering, setHovering] = useState(false);

    const handleGenerate = async () => {
        if (!prompt.trim() || loading) return;
        setLoading(true);
        setError(null);
        try {
            const res = await fetch("/api/generate-image", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ prompt: prompt.trim() }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
            if (data.imageUrl) {
                setPreviewUrl(data.imageUrl);
            } else {
                throw new Error("No image was returned.");
            }
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Something went wrong.");
        } finally {
            setLoading(false);
        }
    };

    const handlePlaceImage = () => {
        if (previewUrl) {
            onImageGenerated(previewUrl);
            setPreviewUrl(null);
        }
    };

    return (
        <div>
            <div className="section-label">DESCRIBE YOUR DESIGN</div>

            <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={'"A majestic galaxy wolf in neon colors…"'}
                rows={4}
                disabled={loading}
                className="w-full outline-none resize-none transition-all duration-200"
                style={{
                    background: "var(--bg-elevated)",
                    border: "1px solid var(--border)",
                    color: "var(--text-primary)",
                    fontSize: 13,
                    lineHeight: 1.6,
                    borderRadius: "var(--radius-md)",
                    padding: 12,
                    fontFamily: "inherit",
                }}
                onFocus={(e) => {
                    e.currentTarget.style.borderColor = "var(--accent)";
                    e.currentTarget.style.boxShadow = "0 0 0 3px var(--accent-glow)";
                }}
                onBlur={(e) => {
                    e.currentTarget.style.borderColor = "var(--border)";
                    e.currentTarget.style.boxShadow = "none";
                }}
            />
            <p style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--text-muted)", marginTop: 6 }}>
                ✦ Try: style, mood, subject, color palette
            </p>

            {error && (
                <div
                    className="flex items-start gap-2 mt-2"
                    style={{
                        fontSize: 11,
                        color: "#f87171",
                        background: "rgba(239,68,68,0.08)",
                        border: "1px solid rgba(239,68,68,0.15)",
                        borderRadius: "var(--radius-sm)",
                        padding: "8px 10px",
                    }}
                >
                    <span>⚠</span>
                    <span>{error}</span>
                </div>
            )}

            {/* Generate button */}
            <div className="relative mt-3">
                <button
                    onClick={handleGenerate}
                    disabled={!prompt.trim() || loading}
                    className="w-full flex items-center justify-center gap-2 transition-all duration-200"
                    style={{
                        height: 48,
                        borderRadius: "var(--radius-md)",
                        background: (!prompt.trim() || loading)
                            ? "var(--bg-elevated)"
                            : "linear-gradient(135deg, #7c3aed, #4f46e5)",
                        color: (!prompt.trim() || loading) ? "var(--text-muted)" : "white",
                        fontFamily: "var(--font-mono)",
                        fontSize: 13,
                        fontWeight: 700,
                        letterSpacing: "0.05em",
                        cursor: (!prompt.trim() || loading) ? "not-allowed" : "pointer",
                        border: "none",
                    }}
                    onMouseEnter={(e) => {
                        if (prompt.trim() && !loading) {
                            e.currentTarget.style.filter = "brightness(1.1)";
                            e.currentTarget.style.boxShadow = "0 0 20px var(--accent-glow)";
                        }
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.filter = "none";
                        e.currentTarget.style.boxShadow = "none";
                    }}
                >
                    {loading ? (
                        <>
                            <svg className="animate-spin-ring" width="16" height="16" viewBox="0 0 24 24" fill="none">
                                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" opacity="0.25" />
                                <path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" opacity="0.75" />
                            </svg>
                            GENERATING...
                        </>
                    ) : (
                        <>✦ GENERATE IMAGE</>
                    )}
                </button>
                {/* Indeterminate progress bar */}
                {loading && (
                    <div
                        className="absolute bottom-0 left-0 right-0 overflow-hidden"
                        style={{ height: 2, borderRadius: "0 0 var(--radius-md) var(--radius-md)" }}
                    >
                        <div className="progress-bar-indeterminate" />
                    </div>
                )}
            </div>

            {/* Generated image preview */}
            {previewUrl && (
                <div
                    className="relative mt-3 cursor-pointer overflow-hidden"
                    style={{ borderRadius: "var(--radius-md)" }}
                    onClick={handlePlaceImage}
                    onMouseEnter={() => setHovering(true)}
                    onMouseLeave={() => setHovering(false)}
                >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={previewUrl} alt="Generated" className="w-full aspect-square object-cover block" />
                    {/* TOP badge */}
                    <span
                        className="absolute top-2 left-2"
                        style={{
                            fontFamily: "var(--font-mono)",
                            fontSize: 8,
                            background: "rgba(0,0,0,0.7)",
                            color: "var(--accent-2)",
                            padding: "3px 6px",
                            borderRadius: 3,
                            letterSpacing: "0.1em",
                        }}
                    >
                        GENERATED
                    </span>
                    {/* Bottom hover bar */}
                    {hovering && (
                        <div
                            className="absolute bottom-0 left-0 right-0 animate-slide-up"
                            style={{
                                background: "rgba(0,0,0,0.7)",
                                padding: "8px 0",
                                textAlign: "center",
                                fontFamily: "var(--font-mono)",
                                fontSize: 9,
                                color: "white",
                                letterSpacing: "0.1em",
                            }}
                        >
                            CLICK TO PLACE IN ZONE →
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

/* ==========================================================
   TEXT OVERLAY SECTION (accordion)
   ========================================================== */
const POSITIONS: { key: TextPosition; label: string; icon: string }[] = [
    { key: "above", label: "Above", icon: "↑T" },
    { key: "overlay", label: "Overlay", icon: "⊕" },
    { key: "below", label: "Below", icon: "T↓" },
];

function TextOverlaySection() {
    const [open, setOpen] = useState(false);
    const activeZone = useDesignStore((s) => s.activeZone);
    const overlay = useDesignStore((s) => s.zones[s.activeZone].textOverlay);
    const setText = useDesignStore((s) => s.setText);
    const setFontFamily = useDesignStore((s) => s.setFontFamily);
    const setFontSize = useDesignStore((s) => s.setFontSize);
    const setTextColor = useDesignStore((s) => s.setTextColor);
    const setTextPosition = useDesignStore((s) => s.setTextPosition);

    const zoneName = activeZone === "front-center" ? "ZONE A" : "ZONE B";
    const charCount = overlay.text.length;

    return (
        <div>
            {/* Header */}
            <button
                onClick={() => setOpen(!open)}
                className="w-full flex items-center justify-between"
            >
                <div className="flex items-center gap-2">
                    <span className="section-label" style={{ marginBottom: 0 }}>ADD TEXT</span>
                    <span
                        style={{
                            fontFamily: "var(--font-mono)",
                            fontSize: 9,
                            color: "var(--text-muted)",
                            background: "var(--bg-elevated)",
                            padding: "2px 6px",
                            borderRadius: 3,
                        }}
                    >
                        {zoneName}
                    </span>
                </div>
                <svg
                    width="12" height="12" viewBox="0 0 12 12"
                    style={{
                        transform: open ? "rotate(180deg)" : "rotate(0deg)",
                        transition: "transform 200ms",
                        color: "var(--text-muted)",
                    }}
                >
                    <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" />
                </svg>
            </button>

            {/* Body */}
            <div
                className="overflow-hidden transition-all duration-300"
                style={{
                    maxHeight: open ? 600 : 0,
                    opacity: open ? 1 : 0,
                    marginTop: open ? 16 : 0,
                }}
            >
                <div className="flex flex-col gap-4">
                    {/* Text input */}
                    <div>
                        <div className="flex justify-between mb-1.5">
                            <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--text-muted)" }}>TEXT</span>
                            <span
                                style={{
                                    fontFamily: "var(--font-mono)",
                                    fontSize: 9,
                                    color: charCount > 30 ? "var(--accent-2)" : "var(--text-muted)",
                                }}
                            >
                                {charCount} / 40
                            </span>
                        </div>
                        <input
                            type="text"
                            value={overlay.text}
                            onChange={(e) => setText(e.target.value.slice(0, 40))}
                            placeholder="Your text here…"
                            maxLength={40}
                            className="w-full outline-none transition-all duration-200"
                            style={{
                                background: "var(--bg-elevated)",
                                border: "1px solid var(--border)",
                                color: "var(--text-primary)",
                                fontSize: 13,
                                borderRadius: "var(--radius-md)",
                                padding: "10px 12px",
                                fontFamily: "inherit",
                            }}
                            onFocus={(e) => {
                                e.currentTarget.style.borderColor = "var(--accent)";
                                e.currentTarget.style.boxShadow = "0 0 0 3px var(--accent-glow)";
                            }}
                            onBlur={(e) => {
                                e.currentTarget.style.borderColor = "var(--border)";
                                e.currentTarget.style.boxShadow = "none";
                            }}
                        />
                    </div>

                    {/* Font family — visual preview buttons */}
                    <div>
                        <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--text-muted)" }}>FONT</span>
                        <div className="flex gap-2 mt-1.5">
                            {FONT_FAMILIES.map((f) => (
                                <button
                                    key={f.key}
                                    onClick={() => setFontFamily(f.key)}
                                    className="flex items-center justify-center transition-all duration-150"
                                    style={{
                                        width: 38, height: 38,
                                        borderRadius: "var(--radius-sm)",
                                        border: `1px solid ${overlay.fontFamily === f.key ? "var(--accent)" : "var(--border)"}`,
                                        background: overlay.fontFamily === f.key ? "rgba(124,58,237,0.1)" : "var(--bg-elevated)",
                                        color: overlay.fontFamily === f.key ? "var(--text-primary)" : "var(--text-secondary)",
                                        fontFamily: f.css,
                                        fontSize: 14,
                                        cursor: "pointer",
                                    }}
                                >
                                    Aa
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Size slider */}
                    <div>
                        <div className="flex justify-between mb-1.5">
                            <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--text-muted)" }}>SM</span>
                            <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--text-muted)" }}>LG</span>
                        </div>
                        <input
                            type="range"
                            min={12}
                            max={72}
                            value={overlay.fontSize}
                            onChange={(e) => setFontSize(Number(e.target.value))}
                            className="w-full"
                        />
                    </div>

                    {/* Color picker */}
                    <div>
                        <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--text-muted)" }}>COLOR</span>
                        <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                            {TEXT_COLORS.map((c) => (
                                <button
                                    key={c}
                                    onClick={() => setTextColor(c)}
                                    style={{
                                        width: 20, height: 20,
                                        borderRadius: "50%",
                                        background: c,
                                        outline: overlay.color === c ? "2px solid var(--accent)" : "none",
                                        outlineOffset: 2,
                                        border: c === "#000000" ? "1px solid var(--border-bright)" : "none",
                                        cursor: "pointer",
                                        transition: "all 150ms",
                                    }}
                                />
                            ))}
                            {/* Custom color */}
                            <label
                                className="cursor-pointer flex items-center justify-center"
                                style={{
                                    width: 20, height: 20,
                                    borderRadius: "50%",
                                    background: "conic-gradient(red, yellow, lime, aqua, blue, magenta, red)",
                                    position: "relative",
                                }}
                            >
                                <input
                                    type="color"
                                    value={overlay.color}
                                    onChange={(e) => setTextColor(e.target.value)}
                                    className="opacity-0 absolute w-0 h-0"
                                />
                                <span style={{ fontSize: 8, color: "white", textShadow: "0 0 2px black" }}>✎</span>
                            </label>
                        </div>
                    </div>

                    {/* Position */}
                    <div>
                        <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--text-muted)" }}>POSITION</span>
                        <div className="flex gap-2 mt-1.5">
                            {POSITIONS.map((p) => (
                                <button
                                    key={p.key}
                                    onClick={() => setTextPosition(p.key)}
                                    title={p.label}
                                    className="flex-1 flex items-center justify-center transition-all duration-150"
                                    style={{
                                        height: 32,
                                        borderRadius: "var(--radius-sm)",
                                        border: `1px solid ${overlay.position === p.key ? "var(--accent)" : "var(--border)"}`,
                                        background: overlay.position === p.key ? "rgba(124,58,237,0.1)" : "var(--bg-elevated)",
                                        color: overlay.position === p.key ? "var(--text-primary)" : "var(--text-secondary)",
                                        fontFamily: "var(--font-mono)",
                                        fontSize: 11,
                                        cursor: "pointer",
                                    }}
                                >
                                    {p.icon}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

/* ==========================================================
   ORDER SUMMARY SECTION
   ========================================================== */
function OrderSummarySection() {
    const [state, setState] = useState<"idle" | "email" | "submitting" | "success" | "error">("idle");
    const [email, setEmail] = useState("");
    const [orderId, setOrderId] = useState<string | null>(null);
    const [errorMsg, setErrorMsg] = useState("");

    const hasAnyDesign = useDesignStore((s) => s.hasAnyDesign);
    const shirtColor = useDesignStore((s) => s.shirtColor);
    const size = useDesignStore((s) => s.size);
    const activeZone = useDesignStore((s) => s.activeZone);
    const zones = useDesignStore((s) => s.zones);

    const disabled = !hasAnyDesign();

    const handleOrder = async () => {
        if (state === "idle") {
            setState("email");
            return;
        }
        if (!email || !email.includes("@")) {
            setErrorMsg("Please enter a valid email.");
            return;
        }
        setState("submitting");
        setErrorMsg("");
        try {
            const zoneDesign = zones[activeZone];
            const payload: OrderPayload = {
                shirtColor: shirtColor.value,
                shirtSize: size,
                printZone: activeZone,
                imageDataUri: zoneDesign.image,
                textOverlay: zoneDesign.textOverlay,
                userEmail: email,
            };
            const res = await fetch("/api/orders", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Order failed.");
            setOrderId(data.order_id);
            setState("success");
        } catch (err: unknown) {
            setErrorMsg(err instanceof Error ? err.message : "Order failed.");
            setState("error");
        }
    };

    if (state === "success") {
        return (
            <div>
                <div
                    className="text-center"
                    style={{
                        background: "rgba(34,197,94,0.08)",
                        border: "1px solid rgba(34,197,94,0.2)",
                        borderRadius: "var(--radius-md)",
                        padding: 16,
                    }}
                >
                    <div style={{ fontSize: 20, marginBottom: 4 }}>🎉</div>
                    <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "#22c55e", fontWeight: 600 }}>
                        ORDER PLACED
                    </div>
                    <div
                        className="break-all mt-1"
                        style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--text-muted)" }}
                    >
                        {orderId}
                    </div>
                    <button
                        onClick={() => { setState("idle"); setOrderId(null); setEmail(""); }}
                        style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--accent)", marginTop: 8, textDecoration: "underline" }}
                    >
                        Place another order
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div>
            {/* Summary badges */}
            <div className="flex items-center gap-2 mb-3">
                <span
                    style={{
                        fontFamily: "var(--font-mono)",
                        fontSize: 10,
                        background: "var(--bg-elevated)",
                        border: "1px solid var(--border)",
                        borderRadius: "var(--radius-sm)",
                        padding: "3px 8px",
                        color: "var(--text-secondary)",
                    }}
                >
                    {size}
                </span>
                <span
                    style={{
                        fontFamily: "var(--font-mono)",
                        fontSize: 10,
                        color: "var(--text-secondary)",
                    }}
                >
                    {shirtColor.name}
                </span>
            </div>

            {/* Email input (when in email state) */}
            {(state === "email" || state === "submitting" || state === "error") && (
                <div className="mb-3">
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="your@email.com"
                        disabled={state === "submitting"}
                        onKeyDown={(e) => e.key === "Enter" && handleOrder()}
                        className="w-full outline-none transition-all duration-200 mb-2"
                        style={{
                            background: "var(--bg-elevated)",
                            border: "1px solid var(--border)",
                            color: "var(--text-primary)",
                            fontSize: 12,
                            borderRadius: "var(--radius-sm)",
                            padding: "10px 12px",
                            fontFamily: "var(--font-mono)",
                        }}
                    />
                    {errorMsg && (
                        <p style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "#f87171", marginBottom: 8 }}>
                            ⚠ {errorMsg}
                        </p>
                    )}
                    <button
                        onClick={() => setState("idle")}
                        style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--text-muted)" }}
                    >
                        ← Cancel
                    </button>
                </div>
            )}

            {/* Order button */}
            <button
                onClick={handleOrder}
                disabled={disabled && state === "idle"}
                className="w-full flex items-center justify-center gap-2 transition-all duration-200"
                style={{
                    height: 48,
                    borderRadius: "var(--radius-md)",
                    background: (disabled && state === "idle")
                        ? "var(--bg-elevated)"
                        : "linear-gradient(135deg, var(--accent-2), #d97706)",
                    color: (disabled && state === "idle") ? "var(--text-muted)" : "white",
                    fontFamily: "var(--font-mono)",
                    fontSize: 13,
                    fontWeight: 700,
                    letterSpacing: "0.05em",
                    opacity: (disabled && state === "idle") ? 0.3 : 1,
                    cursor: (disabled && state === "idle") ? "not-allowed" : "pointer",
                    border: "none",
                }}
            >
                {state === "submitting" ? (
                    <>
                        <svg className="animate-spin-ring" width="16" height="16" viewBox="0 0 24 24" fill="none">
                            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" opacity="0.25" />
                            <path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" opacity="0.75" />
                        </svg>
                        PROCESSING...
                    </>
                ) : state === "email" || state === "error" ? (
                    "SUBMIT ORDER"
                ) : (
                    "ORDER THIS DESIGN"
                )}
            </button>
        </div>
    );
}

/* ==========================================================
   RIGHT PANEL (main export)
   ========================================================== */
export default function RightPanel({ onImageGenerated }: RightPanelProps) {
    return (
        <div className="flex flex-col h-full" style={{ padding: "20px 16px" }}>
            {/* Mobile-only color row */}
            <div className="md:hidden mb-4">
                <MobileColorRow />
            </div>

            {/* AI Prompt */}
            <AiPromptSection onImageGenerated={onImageGenerated} />

            <div className="my-5" style={{ height: 1, background: "var(--border)" }} />

            {/* Text Overlay */}
            <TextOverlaySection />

            {/* Spacer */}
            <div className="flex-1" />

            {/* Order Summary — pinned to bottom */}
            <div style={{ borderTop: "1px solid var(--border)", paddingTop: 16, marginTop: 16 }}>
                <OrderSummarySection />
            </div>
        </div>
    );
}

/* ==========================================================
   MOBILE COLOR ROW
   ========================================================== */
function MobileColorRow() {
    const shirtColor = useDesignStore((s) => s.shirtColor);
    const setShirtColor = useDesignStore((s) => s.setShirtColor);
    const { SHIRT_COLORS } = require("@/lib/constants");

    return (
        <div className="flex gap-2 overflow-x-auto pb-1">
            {SHIRT_COLORS.map((c: typeof shirtColor) => (
                <button
                    key={c.name}
                    onClick={() => setShirtColor(c)}
                    style={{
                        width: 28, height: 28,
                        borderRadius: "50%",
                        background: c.value,
                        outline: shirtColor.name === c.name ? "2px solid white" : "none",
                        outlineOffset: 2,
                        border: c.name === "Black" ? "1px solid var(--border-bright)" : "none",
                        flexShrink: 0,
                    }}
                />
            ))}
        </div>
    );
}
