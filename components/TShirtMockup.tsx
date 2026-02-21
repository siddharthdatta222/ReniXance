"use client";

import { PrintZone, TextOverlaySettings } from "@/types/designer";
import { FONT_FAMILIES, ZONE_POSITIONS } from "@/lib/constants";

interface TShirtMockupProps {
    mockupFile: string;
    cssFilter: string;
    isDark: boolean;
    activeZone: PrintZone;
    zoneImages: {
        "front-center": string | null;
        "left-chest": string | null;
    };
    zoneTexts: {
        "front-center": TextOverlaySettings;
        "left-chest": TextOverlaySettings;
    };
    onZoneClick: (zone: PrintZone) => void;
}

const ZONE_LABELS: Record<PrintZone, string> = {
    "front-center": "ZONE A",
    "left-chest": "ZONE B",
};

function getFontCss(fontFamily: string): string {
    return FONT_FAMILIES.find((f) => f.key === fontFamily)?.css ?? "system-ui";
}

function TextOnZone({
    overlay,
    zone,
}: {
    overlay: TextOverlaySettings;
    zone: PrintZone;
}) {
    if (!overlay.text) return null;

    const fontCss = getFontCss(overlay.fontFamily);
    // Scale font size: the zone is displayed at a small percentage of viewport,
    // so we scale down from the user's chosen px value.
    const scaleFactor = zone === "front-center" ? 0.55 : 0.22;
    const scaledSize = Math.max(6, overlay.fontSize * scaleFactor);

    let posStyle: React.CSSProperties;
    switch (overlay.position) {
        case "above":
            posStyle = { top: 0, left: "50%", transform: "translate(-50%, -110%)" };
            break;
        case "below":
            posStyle = { bottom: 0, left: "50%", transform: "translate(-50%, 110%)" };
            break;
        case "overlay":
        default:
            posStyle = { top: "50%", left: "50%", transform: "translate(-50%, -50%)" };
            break;
    }

    return (
        <span
            className="absolute whitespace-nowrap pointer-events-none select-none"
            style={{
                ...posStyle,
                fontFamily: fontCss,
                fontSize: `${scaledSize}px`,
                fontWeight: 600,
                color: overlay.color,
                lineHeight: 1.1,
                textAlign: "center",
            }}
        >
            {overlay.text}
        </span>
    );
}

export default function TShirtMockup({
    mockupFile,
    cssFilter,
    isDark,
    activeZone,
    zoneImages,
    zoneTexts,
    onZoneClick,
}: TShirtMockupProps) {
    const blendMode = isDark ? "screen" : "multiply";
    const guideColor = isDark ? "rgba(255,255,255,0.3)" : "rgba(0,0,0,0.3)";

    return (
        <div className="relative w-full max-w-[540px] mx-auto select-none">
            {/* Shirt photo */}
            <img
                src={mockupFile}
                alt="T-shirt mockup"
                draggable={false}
                className="w-full h-auto block"
                style={{
                    filter: cssFilter || undefined,
                    aspectRatio: "1 / 1",
                }}
            />

            {/* ===== Print zone overlays ===== */}
            {(["front-center", "left-chest"] as PrintZone[]).map((zone) => {
                const pos = ZONE_POSITIONS[zone];
                const isActive = activeZone === zone;
                const hasImage = !!zoneImages[zone];
                const overlay = zoneTexts[zone];

                return (
                    <div
                        key={zone}
                        onClick={() => onZoneClick(zone)}
                        className="absolute cursor-pointer"
                        style={{
                            left: pos.left,
                            top: pos.top,
                            width: pos.width,
                            height: pos.height,
                        }}
                    >
                        {/* Zone guide — only show for active zone when no image */}
                        {isActive && !hasImage && (
                            <div
                                className="absolute inset-0 rounded-sm"
                                style={{
                                    border: "1.5px dashed rgba(124,58,237,0.6)",
                                }}
                            >
                                <span
                                    className="absolute select-none"
                                    style={{
                                        top: 2,
                                        left: 2,
                                        fontSize: "8px",
                                        fontFamily: "var(--font-mono)",
                                        color: "white",
                                        background: "var(--accent, #7c3aed)",
                                        padding: "2px 6px",
                                        borderRadius: 3,
                                        lineHeight: 1,
                                        letterSpacing: "0.05em",
                                    }}
                                >
                                    {ZONE_LABELS[zone]}
                                </span>
                            </div>
                        )}

                        {/* Design image */}
                        {hasImage && (
                            <img
                                src={zoneImages[zone]!}
                                alt={`Design in ${zone}`}
                                draggable={false}
                                className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                                style={{ mixBlendMode: blendMode }}
                            />
                        )}

                        {/* Text overlay */}
                        <TextOnZone overlay={overlay} zone={zone} />
                    </div>
                );
            })}
        </div>
    );
}
