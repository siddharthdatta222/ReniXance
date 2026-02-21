import { create } from "zustand";
import {
    ShirtColor,
    ShirtSize,
    PrintZone,
    FontFamily,
    TextPosition,
    ZoneDesign,
} from "@/types/designer";
import { SHIRT_COLORS, DEFAULT_TEXT_OVERLAY } from "@/lib/constants";

const createDefaultZone = (): ZoneDesign => ({
    image: null,
    textOverlay: { ...DEFAULT_TEXT_OVERLAY },
});

interface DesignStore {
    // --- Shirt state ---
    shirtColor: ShirtColor;
    size: ShirtSize;
    activeZone: PrintZone;
    zones: {
        "front-center": ZoneDesign;
        "left-chest": ZoneDesign;
    };

    // --- UI state ---
    orderModalOpen: boolean;
    setOrderModalOpen: (open: boolean) => void;

    // --- Actions ---
    setShirtColor: (color: ShirtColor) => void;
    setSize: (size: ShirtSize) => void;
    setActiveZone: (zone: PrintZone) => void;
    setZoneImage: (zone: PrintZone, imageUrl: string | null) => void;

    // Text overlay actions (apply to active zone)
    setText: (text: string) => void;
    setFontFamily: (font: FontFamily) => void;
    setFontSize: (size: number) => void;
    setTextColor: (color: string) => void;
    setTextPosition: (position: TextPosition) => void;

    // Derived helpers
    activeZoneDesign: () => ZoneDesign;
    hasAnyDesign: () => boolean;
}

export const useDesignStore = create<DesignStore>((set, get) => ({
    shirtColor: SHIRT_COLORS[0],
    size: "M",
    activeZone: "front-center",
    zones: {
        "front-center": createDefaultZone(),
        "left-chest": createDefaultZone(),
    },

    orderModalOpen: false,
    setOrderModalOpen: (open) => set({ orderModalOpen: open }),

    setShirtColor: (color) => set({ shirtColor: color }),
    setSize: (size) => set({ size }),
    setActiveZone: (zone) => set({ activeZone: zone }),

    setZoneImage: (zone, imageUrl) =>
        set((s) => ({
            zones: {
                ...s.zones,
                [zone]: { ...s.zones[zone], image: imageUrl },
            },
        })),

    setText: (text) =>
        set((s) => {
            const z = s.activeZone;
            return {
                zones: {
                    ...s.zones,
                    [z]: {
                        ...s.zones[z],
                        textOverlay: { ...s.zones[z].textOverlay, text },
                    },
                },
            };
        }),

    setFontFamily: (fontFamily) =>
        set((s) => {
            const z = s.activeZone;
            return {
                zones: {
                    ...s.zones,
                    [z]: {
                        ...s.zones[z],
                        textOverlay: { ...s.zones[z].textOverlay, fontFamily },
                    },
                },
            };
        }),

    setFontSize: (fontSize) =>
        set((s) => {
            const z = s.activeZone;
            return {
                zones: {
                    ...s.zones,
                    [z]: {
                        ...s.zones[z],
                        textOverlay: { ...s.zones[z].textOverlay, fontSize },
                    },
                },
            };
        }),

    setTextColor: (color) =>
        set((s) => {
            const z = s.activeZone;
            return {
                zones: {
                    ...s.zones,
                    [z]: {
                        ...s.zones[z],
                        textOverlay: { ...s.zones[z].textOverlay, color },
                    },
                },
            };
        }),

    setTextPosition: (position) =>
        set((s) => {
            const z = s.activeZone;
            return {
                zones: {
                    ...s.zones,
                    [z]: {
                        ...s.zones[z],
                        textOverlay: { ...s.zones[z].textOverlay, position },
                    },
                },
            };
        }),

    activeZoneDesign: () => {
        const s = get();
        return s.zones[s.activeZone];
    },

    hasAnyDesign: () => {
        const s = get();
        return Object.values(s.zones).some(
            (z) => z.image !== null || z.textOverlay.text.trim().length > 0
        );
    },
}));
