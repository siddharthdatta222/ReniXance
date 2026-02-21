"use client";

import { ShirtColor } from "@/types/designer";

interface ColorPickerProps {
    colors: ShirtColor[];
    selected: ShirtColor;
    onChange: (color: ShirtColor) => void;
}

export default function ColorPicker({
    colors,
    selected,
    onChange,
}: ColorPickerProps) {
    return (
        <div className="flex items-center gap-3 mt-4">
            <span className="text-xs font-medium text-zinc-400 uppercase tracking-wider">
                Color
            </span>
            <div className="flex gap-2">
                {colors.map((c) => (
                    <button
                        key={c.name}
                        onClick={() => onChange(c)}
                        title={c.name}
                        className={`
              w-8 h-8 rounded-full border-2 transition-all duration-200
              hover:scale-110 hover:shadow-md
              ${selected.name === c.name
                                ? "border-indigo-500 ring-2 ring-indigo-500/30 scale-110"
                                : "border-zinc-700"
                            }
            `}
                        style={{ backgroundColor: c.value }}
                    />
                ))}
            </div>
            <span className="text-xs text-zinc-500 ml-1">{selected.name}</span>
        </div>
    );
}
