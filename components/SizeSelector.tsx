"use client";

import { ShirtSize } from "@/types/designer";

interface SizeSelectorProps {
    sizes: ShirtSize[];
    selected: ShirtSize;
    onChange: (size: ShirtSize) => void;
}

export default function SizeSelector({
    sizes,
    selected,
    onChange,
}: SizeSelectorProps) {
    return (
        <div>
            <label className="text-xs font-medium text-zinc-400 uppercase tracking-wider">
                Size
            </label>
            <div className="flex gap-2 mt-2">
                {sizes.map((s) => (
                    <button
                        key={s}
                        onClick={() => onChange(s)}
                        className={`
              px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200
              ${selected === s
                                ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/30"
                                : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700 hover:text-white"
                            }
            `}
                    >
                        {s}
                    </button>
                ))}
            </div>
        </div>
    );
}
