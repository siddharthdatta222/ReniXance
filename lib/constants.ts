import { ShirtColor, ShirtSize, FontFamily } from "@/types/designer";

export const SHIRT_COLORS: ShirtColor[] = [
    {
        name: "White",
        value: "#FFFFFF",
        textClass: "text-gray-800",
        mockupFile: "/mockup/white.png",
        cssFilter: "",
        isDark: false,
    },
    {
        name: "Black",
        value: "#1A1A1A",
        textClass: "text-white",
        mockupFile: "/mockup/black.png",
        cssFilter: "",
        isDark: true,
    },
    {
        name: "Navy",
        value: "#1E3A5F",
        textClass: "text-white",
        mockupFile: "/mockup/white.png",
        cssFilter: "hue-rotate(220deg) saturate(3) brightness(0.35)",
        isDark: false,
    },
    {
        name: "Red",
        value: "#C62828",
        textClass: "text-white",
        mockupFile: "/mockup/white.png",
        cssFilter: "hue-rotate(355deg) saturate(4) brightness(0.75)",
        isDark: false,
    },
    {
        name: "Forest Green",
        value: "#2E7D32",
        textClass: "text-white",
        mockupFile: "/mockup/white.png",
        cssFilter: "hue-rotate(130deg) saturate(2.5) brightness(0.45)",
        isDark: false,
    },
];

export const SHIRT_SIZES: ShirtSize[] = ["S", "M", "L", "XL", "XXL"];

export const FONT_FAMILIES: { key: FontFamily; label: string; css: string }[] = [
    { key: "sans-serif", label: "Sans-serif", css: "system-ui, sans-serif" },
    { key: "serif", label: "Serif", css: "Georgia, serif" },
    { key: "monospace", label: "Monospace", css: "'Courier New', monospace" },
    { key: "display", label: "Display", css: "'Impact', 'Arial Black', sans-serif" },
];

export const TEXT_COLORS = [
    "#FFFFFF", "#000000", "#6366F1", "#EF4444",
    "#F59E0B", "#10B981", "#EC4899", "#8B5CF6",
];

export const DEFAULT_TEXT_OVERLAY = {
    text: "",
    fontFamily: "sans-serif" as FontFamily,
    fontSize: 28,
    color: "#FFFFFF",
    position: "overlay" as const,
};

/** Print zone percentage positions (relative to 2048x2048 source) */
export const ZONE_POSITIONS = {
    "front-center": { left: "35.4%", top: "23.9%", width: "29.3%", height: "34.2%" },
    "left-chest": { left: "58.6%", top: "21.5%", width: "9.8%", height: "9.8%" },
} as const;
