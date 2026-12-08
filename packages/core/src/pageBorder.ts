import { mmToPx } from "./grid.js";
import type { LayoutConfig, PaperMarginsMm } from "./types.js";

/** 与 nqez `.headcont` 行高一致 */
export const NQEZ_HEAD_ROW_H_PX = 22;

/** nqez `.zitiebox-0.borderbox.bc` 内边距（预览像素） */
export const NQEZ_BORDER_PADDING_PX = {
  top: 3,
  right: 3.5,
  bottom: 4,
  left: 3.5,
} as const;

export interface ParsedPageBorder {
  borderPx: number;
  /** 相对 ppd 内容区左右各内缩 px，使外框居中（cborder 第二段 + 0.5） */
  insetPerSidePx: number;
  padding: typeof NQEZ_BORDER_PADDING_PX;
}

/** 解析 nqez `cborder`，如 `3-3`；`0-0` / 空为无边框 */
export function parsePageBorder(cborder?: string): ParsedPageBorder | null {
  const raw = (cborder ?? "").trim();
  if (!raw || raw === "0-0" || raw === "0") return null;
  const [w, inset] = raw.split("-");
  const borderPx = Number(w);
  if (!Number.isFinite(borderPx) || borderPx <= 0) return null;
  const insetN = Number(inset ?? w);
  const insetPerSidePx = Number.isFinite(insetN) ? insetN + 0.5 : 3.5;
  return {
    borderPx,
    insetPerSidePx,
    padding: NQEZ_BORDER_PADDING_PX,
  };
}

export interface PageContentBoxOptions {
  /** 页眉占用高度（`headcont` 在边框上方） */
  headReservePx?: number;
}

export interface PageContentBox {
  marginL: number;
  marginR: number;
  marginT: number;
  marginB: number;
  /** 格子排版可用宽度 */
  innerW: number;
  contentX: number;
  /** 页边距顶（与 nqez ppd 一致） */
  frameTopY: number;
  /** 外框底边 y */
  frameBottomY: number;
  /** 绿色/格线外框顶边 y（在页眉之下） */
  borderOuterTopY: number;
  border: ParsedPageBorder | null;
}

/** 字带区可用底边 y（页框内边底，不含 `cborder` 下 padding） */
export function strokeBandContentBottomY(box: PageContentBox): number {
  if (!box.border) return box.frameBottomY;
  const b = box.border;
  return box.frameBottomY - b.padding.bottom - b.borderPx;
}

/** 格子区起始 y（对齐 nqez 边框内第一行格） */
export function gridStartY(box: PageContentBox, titleExtraMm = 0): number {
  let y = box.borderOuterTopY;
  if (box.border) {
    y += box.border.borderPx + box.border.padding.top;
  }
  if (titleExtraMm > 0) y += mmToPx(titleExtraMm);
  return y;
}

export function pageContentBox(
  layout: LayoutConfig,
  pageWidth: number,
  pageHeight: number,
  opts?: PageContentBoxOptions
): PageContentBox {
  const m: PaperMarginsMm = layout.paperMarginsMm;
  const marginL = mmToPx(m.left);
  const marginR = mmToPx(m.right);
  const marginT = mmToPx(m.top);
  const marginB = mmToPx(m.bottom);
  const fullInnerW = pageWidth - marginL - marginR;
  const frameTopY = marginT;
  const frameBottomY = pageHeight - marginB;
  const headReserve = Math.max(0, opts?.headReservePx ?? 0);
  const borderOuterTopY = marginT + headReserve;

  const border = parsePageBorder(layout.cborder);
  if (!border) {
    return {
      marginL,
      marginR,
      marginT,
      marginB,
      innerW: fullInnerW,
      contentX: marginL,
      frameTopY,
      frameBottomY,
      borderOuterTopY,
      border: null,
    };
  }

  const outerW = fullInnerW - 2 * border.insetPerSidePx;
  const outerX = marginL + (fullInnerW - outerW) / 2;
  const innerW =
    outerW - 2 * border.borderPx - border.padding.left - border.padding.right;
  const contentX = outerX + border.borderPx + border.padding.left;

  return {
    marginL,
    marginR,
    marginT,
    marginB,
    innerW,
    contentX,
    frameTopY,
    frameBottomY,
    borderOuterTopY,
    border,
  };
}

/** 页眉在边框上方时传入的高度 */
export function headReservePxForContent(headContent?: string): number {
  const s = headContent?.trim();
  if (!s) return 0;
  const hasCn =
    s.includes("[姓名：]") || s.includes("[班级：]") || s.includes("[年月日]");
  const hasEn =
    /\[Name[：:]\]/i.test(s) ||
    /\[Class[：:]\]/i.test(s) ||
    /\[Date[：:]\]/i.test(s);
  if (!hasCn && !hasEn) return 0;
  return NQEZ_HEAD_ROW_H_PX;
}

function borderBoxOuter(
  box: PageContentBox,
  pageWidth: number
): { outerX: number; outerW: number; outerY: number; outerH: number } | null {
  const border = box.border;
  if (!border) return null;
  const fullInnerW = pageWidth - box.marginL - box.marginR;
  const outerW = fullInnerW - 2 * border.insetPerSidePx;
  const outerX = box.marginL + (fullInnerW - outerW) / 2;
  const outerY = box.borderOuterTopY;
  const outerH = Math.max(0, box.frameBottomY - outerY);
  return { outerX, outerW, outerY, outerH };
}

/**
 * 对标 nqez `div.borderbox.bc`：页级 HTML + CSS border（不占用 SVG 坐标）。
 */
export function renderNqezPageBorderHtml(
  box: PageContentBox,
  pageWidth: number,
  strokeColor: string
): string {
  const border = box.border;
  const outer = borderBoxOuter(box, pageWidth);
  if (!border || !outer) return "";

  const { outerX, outerW, outerY, outerH } = outer;
  const bw = border.borderPx;
  const style = [
    "position:absolute",
    `left:${outerX}px`,
    `top:${outerY}px`,
    `width:${outerW}px`,
    `height:${outerH}px`,
    "z-index:2",
    "box-sizing:border-box",
    `border:${bw}px solid ${strokeColor}`,
    "background:transparent",
    "pointer-events:none",
  ].join(";");

  return `<div class="borderbox bc movebox" style="${style}"></div>`;
}

/** @deprecated 使用 {@link renderNqezPageBorderHtml} */
export function pageBorderForeignObject(
  box: PageContentBox,
  pageWidth: number,
  strokeColor: string
): string {
  return renderNqezPageBorderHtml(box, pageWidth, strokeColor);
}

/** @deprecated 使用 {@link renderNqezPageBorderHtml} */
export function pageBorderSvg(
  box: PageContentBox,
  pageWidth: number,
  strokeColor: string
): string {
  return renderNqezPageBorderHtml(box, pageWidth, strokeColor);
}