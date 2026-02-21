"use client";

import { PrintZone } from "@/types/designer";

interface ImagePreviewProps {
    activeZone: PrintZone;
    imageUrl: string | null;
}

export default function ImagePreview({
    activeZone,
    imageUrl,
}: ImagePreviewProps) {
    const zoneLabel =
        activeZone === "front-center" ? "Front Center" : "Left Chest";

    return (
        <div>
            <label className="text-xs font-medium text-zinc-400 uppercase tracking-wider">
                Design Preview — {zoneLabel}
            </label>
            <div className="mt-2 aspect-square w-full max-w-[260px] rounded-2xl border-2 border-dashed border-zinc-700 bg-zinc-800/50 flex items-center justify-center overflow-hidden transition-colors duration-200">
                {imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                        src={imageUrl}
                        alt={`Design for ${zoneLabel}`}
                        className="w-full h-full object-contain p-2"
                    />
                ) : (
                    <div className="text-center px-6">
                        <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-zinc-700/60 flex items-center justify-center">
                            <svg
                                className="w-6 h-6 text-zinc-500"
                                fill="none"
                                viewBox="0 0 24 24"
                                strokeWidth={1.5}
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0 0 22.5 18.75V5.25A2.25 2.25 0 0 0 20.25 3H3.75A2.25 2.25 0 0 0 1.5 5.25v13.5A2.25 2.25 0 0 0 3.75 21Z"
                                />
                            </svg>
                        </div>
                        <p className="text-sm text-zinc-500 font-medium">
                            No design yet
                        </p>
                        <p className="text-xs text-zinc-600 mt-1">
                            Generate or upload an image to preview it here
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
