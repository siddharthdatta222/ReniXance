"use client";

import { useState } from "react";
import { useDesignStore } from "@/lib/store";
import { OrderPayload } from "@/types/order";

type OrderState = "idle" | "email" | "submitting" | "success" | "error";

export default function OrderButton() {
    const [state, setState] = useState<OrderState>("idle");
    const [email, setEmail] = useState("");
    const [orderId, setOrderId] = useState<string | null>(null);
    const [errorMsg, setErrorMsg] = useState("");

    const hasAnyDesign = useDesignStore((s) => s.hasAnyDesign);
    const shirtColor = useDesignStore((s) => s.shirtColor);
    const size = useDesignStore((s) => s.size);
    const activeZone = useDesignStore((s) => s.activeZone);
    const zones = useDesignStore((s) => s.zones);

    const disabled = !hasAnyDesign();

    const handleClick = () => {
        if (disabled) return;
        setState("email");
        setErrorMsg("");
    };

    const handleSubmitOrder = async () => {
        if (!email || !email.includes("@")) {
            setErrorMsg("Please enter a valid email address.");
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

            if (!res.ok) {
                throw new Error(data.error || "Order failed.");
            }

            setOrderId(data.order_id);
            setState("success");
        } catch (err: unknown) {
            setErrorMsg(err instanceof Error ? err.message : "Order failed.");
            setState("error");
        }
    };

    // --- Success state ---
    if (state === "success") {
        return (
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5 text-center space-y-2">
                <div className="text-2xl">🎉</div>
                <p className="text-sm font-semibold text-emerald-400">
                    Order placed!
                </p>
                <p className="text-xs text-zinc-400 font-mono break-all">
                    {orderId}
                </p>
                <p className="text-xs text-zinc-500">
                    Confirmation sent to <strong className="text-zinc-300">{email}</strong>
                </p>
                <button
                    onClick={() => { setState("idle"); setOrderId(null); setEmail(""); }}
                    className="text-xs text-indigo-400 hover:text-indigo-300 mt-2 underline underline-offset-2"
                >
                    Place another order
                </button>
            </div>
        );
    }

    // --- Email input / loading state ---
    if (state === "email" || state === "submitting" || state === "error") {
        return (
            <div className="space-y-3">
                <div className="flex gap-2">
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="your@email.com"
                        disabled={state === "submitting"}
                        onKeyDown={(e) => e.key === "Enter" && handleSubmitOrder()}
                        className="
              flex-1 rounded-xl bg-zinc-800 border border-zinc-700
              text-sm text-zinc-100 placeholder:text-zinc-500
              px-4 py-3 outline-none
              focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30
              transition-colors disabled:opacity-50
            "
                    />
                    <button
                        onClick={handleSubmitOrder}
                        disabled={state === "submitting"}
                        className="
              px-5 py-3 rounded-xl text-sm font-bold
              bg-gradient-to-r from-indigo-600 to-purple-600 text-white
              shadow-xl shadow-indigo-500/25
              hover:shadow-indigo-500/40 hover:scale-[1.02]
              active:scale-[0.98] transition-all duration-300
              disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100
              flex items-center gap-2
            "
                    >
                        {state === "submitting" ? (
                            <>
                                <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                </svg>
                                Processing…
                            </>
                        ) : (
                            "Submit"
                        )}
                    </button>
                </div>

                {errorMsg && (
                    <p className="text-xs text-red-400 flex items-center gap-1.5">
                        <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
                        </svg>
                        {errorMsg}
                    </p>
                )}

                <button
                    onClick={() => setState("idle")}
                    className="text-xs text-zinc-500 hover:text-zinc-400 transition-colors"
                >
                    ← Cancel
                </button>
            </div>
        );
    }

    // --- Default CTA ---
    return (
        <button
            disabled={disabled}
            onClick={handleClick}
            className={`
        w-full py-4 rounded-2xl text-base font-bold tracking-wide
        transition-all duration-300 flex items-center justify-center gap-2
        ${!disabled
                    ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-xl shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:scale-[1.02] active:scale-[0.98]"
                    : "bg-zinc-800 text-zinc-500 cursor-not-allowed"
                }
      `}
        >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round"
                    d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z"
                />
            </svg>
            Order This T-Shirt
        </button>
    );
}
