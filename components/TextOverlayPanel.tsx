"use client";

import { useState } from "react";
import { useDesignStore } from "@/lib/store";
import { FONT_FAMILIES, TEXT_COLORS } from "@/lib/constants";
import { FontFamily, TextPosition } from "@/types/designer";

const POSITIONS: { key: TextPosition; label: string }[] = [
    { key: "above", label: "Above Image" },
    { key: "below", label: "Below Image" },
    { key: "overlay", label: "Overlay Center" },
];

export default function TextOverlayPanel() {
    const [open, setOpen] = useState(false);

    const activeZone = useDesignStore((s) => s.activeZone);
    const overlay = useDesignStore((s) => s.zones[s.activeZone].textOverlay);
    const setText = useDesignStore((s) => s.setText);
    const setFontFamily = useDesignStore((s) => s.setFontFamily);
    const setFontSize = useDesignStore((s) => s.setFontSize);
    const setTextColor = useDesignStore((s) => s.setTextColor);
    const setTextPosition = useDesignStore((s) => s.setTextPosition);

    const zoneName =
        activeZone === "front-center" ? "Front Center" : "Left Chest";

    return (
        <div>
            {/* Collapsible header */}
            <button
                onClick={() => setOpen(!open)}
                className="w-full flex items-center justify-between group"
            >
                <span className="text-xs font-medium text-zinc-400 uppercase tracking-wider group-hover:text-zinc-300 transition-colors">
                    Add Text — {zoneName}
                </span>
                <svg
                    className={`w-4 h-4 text-zinc-500 transition-transform duration-200 ${open ? "rotate-180" : ""
                        }`}
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke="currentColor"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="m19.5 8.25-7.5 7.5-7.5-7.5"
                    />
                </svg>
            </button>

            {/* Collapsible body */}
            <div
                className={`overflow-hidden transition-all duration-300 ${open ? "max-h-[600px] opacity-100 mt-4" : "max-h-0 opacity-0"
                    }`}
            >
                <div className="space-y-5">
                    {/* Text input */}
                    <div>
                        <label className="text-xs text-zinc-500 mb-1 block">
                            Text ({overlay.text.length}/40)
                        </label>
                        <input
                            type="text"
                            value={overlay.text}
                            onChange={(e) => setText(e.target.value.slice(0, 40))}
                            placeholder="Your text here…"
                            maxLength={40}
                            className="
                w-full rounded-xl bg-zinc-800 border border-zinc-700
                text-sm text-zinc-100 placeholder:text-zinc-500
                px-4 py-2.5 outline-none
                focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30
                transition-colors
              "
                        />
                    </div>

                    {/* Font family */}
                    <div>
                        <label className="text-xs text-zinc-500 mb-2 block">Font</label>
                        <div className="grid grid-cols-2 gap-2">
                            {FONT_FAMILIES.map((f) => (
                                <button
                                    key={f.key}
                                    onClick={() => setFontFamily(f.key)}
                                    className={`
                    px-3 py-2 rounded-lg text-sm transition-all
                    ${overlay.fontFamily === f.key
                                            ? "bg-indigo-600 text-white shadow-md"
                                            : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-white"
                                        }
                  `}
                                    style={{ fontFamily: f.css }}
                                >
                                    {f.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Font size slider */}
                    <div>
                        <label className="text-xs text-zinc-500 mb-2 flex justify-between">
                            <span>Size</span>
                            <span className="text-zinc-400 font-mono">{overlay.fontSize}px</span>
                        </label>
                        <input
                            type="range"
                            min={12}
                            max={72}
                            value={overlay.fontSize}
                            onChange={(e) => setFontSize(Number(e.target.value))}
                            className="w-full accent-indigo-500 h-1.5 bg-zinc-700 rounded-full appearance-none cursor-pointer"
                        />
                        <div className="flex justify-between text-[10px] text-zinc-600 mt-1">
                            <span>12px</span>
                            <span>72px</span>
                        </div>
                    </div>

                    {/* Text color */}
                    <div>
                        <label className="text-xs text-zinc-500 mb-2 block">
                            Text Color
                        </label>
                        <div className="flex gap-2 flex-wrap">
                            {TEXT_COLORS.map((c) => (
                                <button
                                    key={c}
                                    onClick={() => setTextColor(c)}
                                    title={c}
                                    className={`
                    w-7 h-7 rounded-full border-2 transition-all duration-150
                    hover:scale-110
                    ${overlay.color === c
                                            ? "border-indigo-500 ring-2 ring-indigo-500/30 scale-110"
                                            : "border-zinc-600"
                                        }
                  `}
                                    style={{ backgroundColor: c }}
                                />
                            ))}
                            {/* Custom color input */}
                            <label
                                className="w-7 h-7 rounded-full border-2 border-zinc-600 overflow-hidden cursor-pointer
                  flex items-center justify-center bg-zinc-800 hover:border-zinc-500 transition-colors"
                                title="Custom color"
                            >
                                <input
                                    type="color"
                                    value={overlay.color}
                                    onChange={(e) => setTextColor(e.target.value)}
                                    className="opacity-0 absolute w-0 h-0"
                                />
                                <svg
                                    className="w-3.5 h-3.5 text-zinc-400"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    strokeWidth={2}
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M12 4.5v15m7.5-7.5h-15"
                                    />
                                </svg>
                            </label>
                        </div>
                    </div>

                    {/* Position */}
                    <div>
                        <label className="text-xs text-zinc-500 mb-2 block">
                            Position
                        </label>
                        <div className="flex bg-zinc-800 rounded-xl p-1">
                            {POSITIONS.map((p) => (
                                <button
                                    key={p.key}
                                    onClick={() => setTextPosition(p.key)}
                                    className={`
                    flex-1 px-2 py-2 rounded-lg text-xs font-medium transition-all
                    ${overlay.position === p.key
                                            ? "bg-indigo-600 text-white shadow-md"
                                            : "text-zinc-400 hover:text-white"
                                        }
                  `}
                                >
                                    {p.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Live preview hint */}
                    {overlay.text && (
                        <p className="text-xs text-zinc-500 italic">
                            ✨ Text is rendering live on the mockup
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}
