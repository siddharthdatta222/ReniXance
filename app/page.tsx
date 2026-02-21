"use client";

import { useDesignStore } from "@/lib/store";
import TShirtMockup from "@/components/TShirtMockup";
import Toolbar from "@/components/Toolbar";
import LeftSidebar from "@/components/LeftSidebar";
import RightPanel from "@/components/RightPanel";
import OrderModal from "@/components/OrderModal";

export default function DesignStudio() {
  const shirtColor = useDesignStore((s) => s.shirtColor);
  const activeZone = useDesignStore((s) => s.activeZone);
  const zones = useDesignStore((s) => s.zones);
  const setActiveZone = useDesignStore((s) => s.setActiveZone);
  const setZoneImage = useDesignStore((s) => s.setZoneImage);

  const zoneImages = {
    "front-center": zones["front-center"].image,
    "left-chest": zones["left-chest"].image,
  };
  const zoneTexts = {
    "front-center": zones["front-center"].textOverlay,
    "left-chest": zones["left-chest"].textOverlay,
  };

  const handleImageGenerated = (imageUrl: string) => {
    setZoneImage(activeZone, imageUrl);
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden" style={{ background: "var(--bg-base)" }}>
      {/* ---- TOP TOOLBAR ---- */}
      <Toolbar />

      {/* ---- THREE COLUMN LAYOUT ---- */}
      <div className="flex flex-1 min-h-0">
        {/* LEFT SIDEBAR */}
        <aside
          className="hidden md:flex flex-col w-[220px] shrink-0 overflow-y-auto"
          style={{ background: "var(--bg-panel)", borderRight: "1px solid var(--border)" }}
        >
          <LeftSidebar />
        </aside>

        {/* CENTER CANVAS */}
        <main
          className="flex-1 relative flex items-center justify-center canvas-grid canvas-vignette overflow-hidden"
          style={{ background: "var(--bg-base)" }}
        >
          {/* Spotlight glow behind shirt — neon red tint */}
          <div
            className="absolute pointer-events-none"
            style={{
              width: 700,
              height: 700,
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              background: "radial-gradient(circle, rgba(255,23,68,0.03) 0%, transparent 65%)",
              zIndex: 0,
            }}
          />

          {/* Ornamental corner frame — CSS positioned corners */}
          <div className="absolute pointer-events-none" style={{ inset: 0, zIndex: 3 }}>
            {/* Top-left */}
            <div style={{ position: "absolute", top: 12, left: 12, width: 28, height: 28, borderTop: "1.5px solid rgba(255,23,68,0.45)", borderLeft: "1.5px solid rgba(255,23,68,0.45)" }} />
            {/* Top-right */}
            <div style={{ position: "absolute", top: 12, right: 12, width: 28, height: 28, borderTop: "1.5px solid rgba(255,23,68,0.45)", borderRight: "1.5px solid rgba(255,23,68,0.45)" }} />
            {/* Bottom-left */}
            <div style={{ position: "absolute", bottom: 12, left: 12, width: 28, height: 28, borderBottom: "1.5px solid rgba(255,23,68,0.45)", borderLeft: "1.5px solid rgba(255,23,68,0.45)" }} />
            {/* Bottom-right */}
            <div style={{ position: "absolute", bottom: 12, right: 12, width: 28, height: 28, borderBottom: "1.5px solid rgba(255,23,68,0.45)", borderRight: "1.5px solid rgba(255,23,68,0.45)" }} />
            {/* Dashed edges */}
            <div style={{ position: "absolute", top: 12, left: 40, right: 40, borderTop: "0.5px dashed rgba(255,23,68,0.2)" }} />
            <div style={{ position: "absolute", bottom: 12, left: 40, right: 40, borderBottom: "0.5px dashed rgba(255,23,68,0.2)" }} />
            <div style={{ position: "absolute", top: 40, bottom: 40, left: 12, borderLeft: "0.5px dashed rgba(255,23,68,0.2)" }} />
            <div style={{ position: "absolute", top: 40, bottom: 40, right: 12, borderRight: "0.5px dashed rgba(255,23,68,0.2)" }} />
          </div>

          {/* Ruler — top */}
          <div className="absolute top-0 left-0 right-0 h-5 pointer-events-none" style={{ zIndex: 2 }}>
            <svg width="100%" height="20" className="block">
              {Array.from({ length: 80 }).map((_, i) => {
                const x = i * 24;
                const tall = i % 5 === 0;
                return (
                  <g key={`rt-${i}`}>
                    <line
                      x1={x} y1={0} x2={x} y2={tall ? 12 : 6}
                      stroke="var(--accent)" strokeWidth="0.5" opacity="0.25"
                    />
                    {tall && (
                      <text x={x + 2} y={18} fill="var(--accent)" fontSize="7"
                        fontFamily="var(--font-mono)" opacity="0.2">
                        {i / 5}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Ruler — left */}
          <div className="absolute top-5 left-0 bottom-0 w-5 pointer-events-none" style={{ zIndex: 2 }}>
            <svg width="20" height="100%" className="block">
              {Array.from({ length: 50 }).map((_, i) => {
                const y = i * 24;
                const tall = i % 5 === 0;
                return (
                  <g key={`rl-${i}`}>
                    <line
                      x1={0} y1={y} x2={tall ? 12 : 6} y2={y}
                      stroke="var(--accent)" strokeWidth="0.5" opacity="0.25"
                    />
                    {tall && (
                      <text x={2} y={y + 10} fill="var(--accent)" fontSize="7"
                        fontFamily="var(--font-mono)" opacity="0.2" writingMode="vertical-rl">
                        {i / 5}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Shirt mockup */}
          <div
            className="relative z-[1]"
            style={{
              maxWidth: 480,
              width: "100%",
              filter: "drop-shadow(0 24px 80px rgba(0,0,0,0.85)) drop-shadow(0 0 60px rgba(255,23,68,0.03))",
            }}
          >
            <TShirtMockup
              mockupFile={shirtColor.mockupFile}
              cssFilter={shirtColor.cssFilter}
              isDark={shirtColor.isDark}
              activeZone={activeZone}
              zoneImages={zoneImages}
              zoneTexts={zoneTexts}
              onZoneClick={setActiveZone}
            />
          </div>
        </main>

        {/* RIGHT PANEL */}
        <aside
          className="w-full md:w-[300px] shrink-0 overflow-y-auto"
          style={{ background: "var(--bg-panel)", borderLeft: "1px solid var(--border)" }}
        >
          <RightPanel onImageGenerated={handleImageGenerated} />
        </aside>
      </div>

      {/* Order checkout modal */}
      <OrderModal />
    </div>
  );
}
