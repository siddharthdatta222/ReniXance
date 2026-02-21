"use client";

import { PrintZone } from "@/types/designer";

interface ZoneSelectorProps {
    activeZone: PrintZone;
    onChange: (zone: PrintZone) => void;
}

const ZONES: { key: PrintZone; label: string }[] = [
    { key: "front-center", label: "Front Center" },
    { key: "left-chest", label: "Left Chest" },
];

export default function ZoneSelector({
    activeZone,
    onChange,
}: ZoneSelectorProps) {
    return (
        <div>
            <label className="text-xs font-medium text-zinc-400 uppercase tracking-wider">
                Print Zone
            </label>
            <div className="flex mt-2 bg-zinc-800 rounded-xl p-1">
                {ZONES.map((z) => (
                    <button
                        key={z.key}
                        onClick={() => onChange(z.key)}
                        className={`
              flex-1 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200
              ${activeZone === z.key
                                ? "bg-indigo-600 text-white shadow-md"
                                : "text-zinc-400 hover:text-white"
                            }
            `}
                    >
                        {z.label}
                    </button>
                ))}
            </div>
        </div>
    );
}
