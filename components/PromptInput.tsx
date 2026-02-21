"use client";

import { useState } from "react";

interface PromptInputProps {
    onImageGenerated: (imageUrl: string) => void;
}

export default function PromptInput({ onImageGenerated }: PromptInputProps) {
    const [prompt, setPrompt] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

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

            if (!res.ok) {
                throw new Error(data.error || `Request failed (${res.status})`);
            }

            if (data.imageUrl) {
                onImageGenerated(data.imageUrl);
            } else {
                throw new Error("No image was returned.");
            }
        } catch (err: unknown) {
            const message =
                err instanceof Error ? err.message : "Something went wrong.";
            setError(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <label className="text-xs font-medium text-zinc-400 uppercase tracking-wider">
                AI Image Prompt
            </label>

            <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder='e.g. "A majestic mountain landscape in watercolor style"'
                rows={3}
                disabled={loading}
                className="
          mt-2 w-full rounded-xl bg-zinc-800 border border-zinc-700
          text-sm text-zinc-100 placeholder:text-zinc-500
          px-4 py-3 resize-none outline-none
          focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30
          transition-colors duration-200
          disabled:opacity-50 disabled:cursor-not-allowed
        "
            />

            {/* Error message */}
            {error && (
                <div className="mt-2 flex items-start gap-2 text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2.5">
                    <svg
                        className="w-4 h-4 mt-0.5 flex-shrink-0"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={2}
                        stroke="currentColor"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z"
                        />
                    </svg>
                    <span>{error}</span>
                </div>
            )}

            {/* Generate button */}
            <button
                onClick={handleGenerate}
                disabled={!prompt.trim() || loading}
                className={`
          mt-3 w-full py-3 rounded-xl text-sm font-semibold
          flex items-center justify-center gap-2
          transition-all duration-200
          ${!prompt.trim() || loading
                        ? "bg-zinc-800 text-zinc-500 cursor-not-allowed"
                        : "bg-indigo-600 text-white hover:bg-indigo-500 active:scale-[0.98] shadow-lg shadow-indigo-500/20"
                    }
        `}
            >
                {loading ? (
                    <>
                        {/* Spinner */}
                        <svg
                            className="w-4 h-4 animate-spin"
                            fill="none"
                            viewBox="0 0 24 24"
                        >
                            <circle
                                className="opacity-25"
                                cx="12"
                                cy="12"
                                r="10"
                                stroke="currentColor"
                                strokeWidth="4"
                            />
                            <path
                                className="opacity-75"
                                fill="currentColor"
                                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                            />
                        </svg>
                        Generating…
                    </>
                ) : (
                    <>
                        <svg
                            className="w-4 h-4"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth={2}
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 0 0-2.455 2.456Z"
                            />
                        </svg>
                        Generate Image
                    </>
                )}
            </button>
        </div>
    );
}
