import type { PaperSize } from "./types.js";

/** 与浏览器 96dpi、nqez 预览一致：210mm×297mm */
export const CSS_DPI = 96;
export const MM_PER_IN = 25.4;

export function mmToCssPx(mm: number): number {
  return (mm * CSS_DPI) / MM_PER_IN;
}

/** nqez `.paper` 计算样式（yulian /sz 页） */
export const NQEZ_A4_CSS_PX = {
  width: 793.688,
  height: 1122.52,
} as const;

/** nqez 编辑区 `.pagexg` 最大宽（iframe 外框） */
export const NQEZ_EDITOR_PREVIEW_MAX_W = 680;

export const PAPER_MM: Record<PaperSize, { w: number; h: number }> = {
  "A4-portrait": { w: 210, h: 297 },
  "A4-landscape": { w: 297, h: 210 },
  "A5-portrait": { w: 148, h: 210 },
};

export function paperCssPixels(paper: PaperSize): { width: number; height: number } {
  if (paper === "A4-portrait") {
    return { width: NQEZ_A4_CSS_PX.width, height: NQEZ_A4_CSS_PX.height };
  }
  const mm = PAPER_MM[paper];
  return {
    width: Math.round(mmToCssPx(mm.w) * 1000) / 1000,
    height: Math.round(mmToCssPx(mm.h) * 1000) / 1000,
  };
}

export function editorPreviewScale(paper: PaperSize): number {
  const { width } = paperCssPixels(paper);
  return NQEZ_EDITOR_PREVIEW_MAX_W / width;
}