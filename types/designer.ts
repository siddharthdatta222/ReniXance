export type ShirtColor = {
  name: string;
  value: string;
  textClass: string;
  mockupFile: string;
  cssFilter: string;
  isDark: boolean;
};

export type ShirtSize = "S" | "M" | "L" | "XL" | "XXL";

export type PrintZone = "front-center" | "left-chest";

export type FontFamily = "sans-serif" | "serif" | "monospace" | "display";

export type TextPosition = "above" | "below" | "overlay";

export interface TextOverlaySettings {
  text: string;
  fontFamily: FontFamily;
  fontSize: number;
  color: string;
  position: TextPosition;
}

export interface ZoneDesign {
  image: string | null;
  textOverlay: TextOverlaySettings;
}

export interface DesignState {
  shirtColor: ShirtColor;
  size: ShirtSize;
  activeZone: PrintZone;
  zones: {
    "front-center": ZoneDesign;
    "left-chest": ZoneDesign;
  };
}
