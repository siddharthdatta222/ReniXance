"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useDesignStore } from "@/lib/store";
import { OrderPayload } from "@/types/order";

export default function OrderModal() {
    const router = useRouter();
    const open = useDesignStore((s) => s.orderModalOpen);
    const setOpen = useDesignStore((s) => s.setOrderModalOpen);

    const shirtColor = useDesignStore((s) => s.shirtColor);
    const size = useDesignStore((s) => s.size);
    const activeZone = useDesignStore((s) => s.activeZone);
    const zones = useDesignStore((s) => s.zones);

    const [email, setEmail] = useState("");
    const [emailError, setEmailError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [apiError, setApiError] = useState("");

    // Reset state when modal opens
    useEffect(() => {
        if (open) {
            setEmail("");
            setEmailError("");
            setSubmitting(false);
            setApiError("");
        }
    }, [open]);

    // Close on Escape
    const handleKeyDown = useCallback(
        (e: KeyboardEvent) => {
            if (e.key === "Escape" && open) setOpen(false);
        },
        [open, setOpen]
    );
    useEffect(() => {
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [handleKeyDown]);

    if (!open) return null;

    const design = zones[activeZone];
    const zoneName = activeZone === "front-center" ? "Front Center (A)" : "Left Chest (B)";

    const validateEmail = (val: string) => {
        if (!val) { setEmailError("Email is required"); return false; }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) { setEmailError("Invalid email format"); return false; }
        setEmailError("");
        return true;
    };

    const handleSubmit = async () => {
        if (!validateEmail(email)) return;
        setSubmitting(true);
        setApiError("");

        try {
            const payload: OrderPayload = {
                shirtColor: shirtColor.name,
                shirtSize: size,
                printZone: activeZone,
                imageDataUri: design.image,
                textOverlay: design.textOverlay,
                userEmail: email,
            };

            const res = await fetch("/api/orders", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Order failed");

            setOpen(false);
            router.push(`/order/${data.order_id}`);
        } catch (err: unknown) {
            setApiError(err instanceof Error ? err.message : "Something went wrong");
            setSubmitting(false);
        }
    };

    return (
        /* Backdrop */
        <div
            className="fixed inset-0 z-50 flex items-center justify-center"
            style={{ background: "rgba(0,0,0,0.8)", backdropFilter: "blur(8px)" }}
            onClick={(e) => { if (e.target === e.currentTarget) setOpen(false); }}
        >
            {/* Modal card */}
            <div
                className="relative w-full mx-4"
                style={{
                    maxWidth: 420,
                    background: "var(--bg-panel)",
                    border: "1px solid var(--border)",
                    borderRadius: "var(--radius-lg)",
                    padding: 32,
                }}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Close button */}
                <button
                    onClick={() => setOpen(false)}
                    className="absolute top-4 right-4 transition-colors duration-150"
                    style={{ color: "var(--text-muted)", fontSize: 16 }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = "var(--text-primary)")}
                    onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-muted)")}
                >
                    ✕
                </button>

                {/* Header */}
                <h2
                    style={{
                        fontFamily: "var(--font-mono)",
                        fontSize: 14,
                        fontWeight: 700,
                        letterSpacing: "0.1em",
                        color: "var(--text-primary)",
                        marginBottom: 24,
                    }}
                >
                    COMPLETE YOUR ORDER
                </h2>

                {/* ── Order Summary ── */}
                <div
                    style={{
                        background: "var(--bg-elevated)",
                        border: "1px solid var(--border)",
                        borderRadius: "var(--radius-md)",
                        padding: 16,
                        marginBottom: 20,
                    }}
                >
                    <div className="flex items-start gap-3">
                        {/* Design thumbnail */}
                        {design.image && (
                            <div
                                className="shrink-0 overflow-hidden"
                                style={{
                                    width: 64, height: 64,
                                    borderRadius: "var(--radius-sm)",
                                    border: "1px solid var(--border)",
                                }}
                            >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={design.image}
                                    alt="Design preview"
                                    className="w-full h-full object-cover"
                                />
                            </div>
                        )}

                        <div className="flex flex-col gap-1.5 flex-1 min-w-0">
                            {/* Color + size row */}
                            <div className="flex items-center gap-2">
                                <span
                                    className="shrink-0"
                                    style={{
                                        width: 12, height: 12,
                                        borderRadius: "50%",
                                        background: shirtColor.value,
                                        border: shirtColor.name === "Black" ? "1px solid var(--border-bright)" : "none",
                                        display: "inline-block",
                                    }}
                                />
                                <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text-secondary)" }}>
                                    {shirtColor.name}
                                </span>
                                <span
                                    style={{
                                        fontFamily: "var(--font-mono)",
                                        fontSize: 10,
                                        color: "var(--text-primary)",
                                        background: "var(--bg-panel)",
                                        border: "1px solid var(--border)",
                                        borderRadius: "var(--radius-sm)",
                                        padding: "2px 6px",
                                    }}
                                >
                                    {size}
                                </span>
                            </div>

                            {/* Zone */}
                            <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-muted)" }}>
                                {zoneName}
                            </span>

                            {/* Text overlay preview */}
                            {design.textOverlay.text && (
                                <span
                                    className="truncate"
                                    style={{
                                        fontFamily: "var(--font-mono)",
                                        fontSize: 10,
                                        color: "var(--accent-2)",
                                    }}
                                >
                                    &quot;{design.textOverlay.text}&quot;
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                {/* ── Email Input ── */}
                <div className="mb-5">
                    <label
                        style={{
                            fontFamily: "var(--font-mono)",
                            fontSize: 9,
                            letterSpacing: "0.15em",
                            color: "var(--text-muted)",
                            display: "block",
                            marginBottom: 8,
                        }}
                    >
                        YOUR EMAIL
                    </label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => { setEmail(e.target.value); if (emailError) setEmailError(""); }}
                        onBlur={() => { if (email) validateEmail(email); }}
                        onKeyDown={(e) => { if (e.key === "Enter") handleSubmit(); }}
                        placeholder="you@example.com"
                        disabled={submitting}
                        className="w-full outline-none transition-all duration-200"
                        style={{
                            background: "var(--bg-elevated)",
                            border: `1px solid ${emailError ? "#f87171" : "var(--border)"}`,
                            color: "var(--text-primary)",
                            fontSize: 13,
                            lineHeight: 1.6,
                            borderRadius: "var(--radius-md)",
                            padding: 12,
                            fontFamily: "var(--font-mono)",
                        }}
                        onFocus={(e) => {
                            if (!emailError) {
                                e.currentTarget.style.borderColor = "var(--accent)";
                                e.currentTarget.style.boxShadow = "0 0 0 3px var(--accent-glow)";
                            }
                        }}
                        onBlurCapture={(e) => {
                            e.currentTarget.style.boxShadow = "none";
                            if (!emailError) e.currentTarget.style.borderColor = "var(--border)";
                        }}
                    />
                    {emailError && (
                        <p style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "#f87171", marginTop: 6 }}>
                            ⚠ {emailError}
                        </p>
                    )}
                </div>

                {/* ── API Error ── */}
                {apiError && (
                    <div
                        className="mb-4"
                        style={{
                            fontSize: 11,
                            fontFamily: "var(--font-mono)",
                            color: "#f87171",
                            background: "rgba(239,68,68,0.08)",
                            border: "1px solid rgba(239,68,68,0.15)",
                            borderRadius: "var(--radius-sm)",
                            padding: "8px 10px",
                        }}
                    >
                        ⚠ {apiError}
                    </div>
                )}

                {/* ── Submit Button ── */}
                <button
                    onClick={handleSubmit}
                    disabled={submitting}
                    className="w-full flex items-center justify-center gap-2 transition-all duration-200"
                    style={{
                        height: 48,
                        borderRadius: "var(--radius-md)",
                        background: submitting
                            ? "var(--bg-elevated)"
                            : "linear-gradient(135deg, var(--accent-2), #d97706)",
                        color: submitting ? "var(--text-muted)" : "white",
                        fontFamily: "var(--font-mono)",
                        fontSize: 13,
                        fontWeight: 700,
                        letterSpacing: "0.05em",
                        cursor: submitting ? "not-allowed" : "pointer",
                        border: "none",
                    }}
                >
                    {submitting ? (
                        <>
                            <svg className="animate-spin-ring" width="16" height="16" viewBox="0 0 24 24" fill="none">
                                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" opacity="0.25" />
                                <path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" opacity="0.75" />
                            </svg>
                            PROCESSING...
                        </>
                    ) : (
                        "PLACE ORDER →"
                    )}
                </button>

                {/* ── Fine print ── */}
                <p
                    className="text-center mt-4"
                    style={{
                        fontFamily: "var(--font-mono)",
                        fontSize: 9,
                        color: "var(--text-muted)",
                    }}
                >
                    Your design will be sent to production within 24 hours
                </p>
            </div>
        </div>
    );
}
