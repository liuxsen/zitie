import type { GridType } from "./types.js";
import { nqezPyg28FontPx, nqezPyg28TextDx, nqezPyg28TextDy } from "./fonts.js";
import { mmToCssPx } from "./paper.js";

export function mmToPx(mm: number): number {
  return mmToCssPx(mm);
}

/** 描边矩形时可省略的边（避免与相邻格或外框叠线） */
export type GridBorderOmit = {
  top?: boolean;
  bottom?: boolean;
  left?: boolean;
  right?: boolean;
};

function svgBoxBorder(
  x: number,
  y: number,
  w: number,
  h: number,
  stroke: string,
  omit?: GridBorderOmit
): string {
  if (!omit?.top && !omit?.bottom && !omit?.left && !omit?.right) {
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${stroke}" stroke-width="1"/>`;
  }
  const parts: string[] = [];
  if (!omit?.top) {
    parts.push(
      `<line x1="${x}" y1="${y}" x2="${x + w}" y2="${y}" stroke="${stroke}" stroke-width="1"/>`
    );
  }
  if (!omit?.bottom) {
    parts.push(
      `<line x1="${x}" y1="${y + h}" x2="${x + w}" y2="${y + h}" stroke="${stroke}" stroke-width="1"/>`
    );
  }
  if (!omit?.left) {
    parts.push(
      `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + h}" stroke="${stroke}" stroke-width="1"/>`
    );
  }
  if (!omit?.right) {
    parts.push(
      `<line x1="${x + w}" y1="${y}" x2="${x + w}" y2="${y + h}" stroke="${stroke}" stroke-width="1"/>`
    );
  }
  return parts.join("\n");
}

export function gridLinesSvg(
  type: GridType,
  x: number,
  y: number,
  sizePx: number,
  stroke = "#c0392b"
): string {
  const s = sizePx;
  const lines: string[] = [
    `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="none" stroke="${stroke}" stroke-width="1"/>`,
  ];

  if (type === "tian" || type === "mi" || type === "cross" || type === "huigong") {
    lines.push(
      `<line x1="${x + s / 2}" y1="${y}" x2="${x + s / 2}" y2="${y + s}" stroke="${stroke}" stroke-width="0.6" stroke-dasharray="4 3"/>`,
      `<line x1="${x}" y1="${y + s / 2}" x2="${x + s}" y2="${y + s / 2}" stroke="${stroke}" stroke-width="0.6" stroke-dasharray="4 3"/>`
    );
  }
  if (type === "mi" || type === "cross") {
    lines.push(
      `<line x1="${x}" y1="${y}" x2="${x + s}" y2="${y + s}" stroke="${stroke}" stroke-width="0.5" stroke-dasharray="3 3"/>`,
      `<line x1="${x + s}" y1="${y}" x2="${x}" y2="${y + s}" stroke="${stroke}" stroke-width="0.5" stroke-dasharray="3 3"/>`
    );
  }

  return lines.join("\n");
}

/** nqez `pinYinGeZi`：`i=round(h/3,0.01)`，虚线在 `i-gw/4` 与 `2i-gw/4`（`h=gw/2`） */
export function gridLinesSvgNqezPyg28(
  x: number,
  y: number,
  widthPx: number,
  heightPx: number,
  stroke: string,
  borderOmit?: GridBorderOmit
): string {
  const w = widthPx;
  const h = heightPx;
  const rowStep = Math.round((h / 3) * 100) / 100;
  /** pinYinGeZi：`h=gw/2`，虚线 y 为 `i-h/2` → `i-gw/4`（默认 gw=1） */
  const y1 = y + rowStep - 0.25;
  const y2 = y + 2 * rowStep - 0.25;
  return [
    svgBoxBorder(x, y, w, h, stroke, borderOmit),
    `<g stroke="${stroke}" stroke-width="0.5" fill="none" stroke-dasharray="2 2">`,
    `<line x1="${x}" y1="${y1}" x2="${x + w}" y2="${y1}"/>`,
    `<line x1="${x}" y1="${y2}" x2="${x + w}" y2="${y2}"/>`,
    `</g>`,
  ].join("\n");
}

/**
 * nqez `gezi.js` → `pyZi`：`<svg 56×28>` + 格线 + `.pyfont`（四线三格规范，见 PINYIN_FOUR_LINE_SPEC.md）
 */
export function nqezPyZiSvg(
  pageX: number,
  pageY: number,
  widthPx: number,
  heightPx: number,
  stroke: string,
  textFill: string,
  label: string,
  borderOmit?: GridBorderOmit
): string {
  const w = widthPx;
  const h = heightPx;
  const fs = nqezPyg28FontPx(h);
  const ty = nqezPyg28TextDy(h);
  const tx = nqezPyg28TextDx(w);
  return [
    `<svg x="${pageX}" y="${pageY}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" overflow="visible">`,
    gridLinesSvgNqezPyg28(0, 0, w, h, stroke, borderOmit),
    `<text x="${tx}" y="${ty}" text-anchor="middle" dominant-baseline="central" fill="${textFill}" style="font-size:${fs}px" class="pyfont">${label}</text>`,
    `</svg>`,
  ].join("\n");
}

/** @deprecated 使用 {@link nqezPyZiSvg} */
export const nqezPyZiFlatSvg = nqezPyZiSvg;

/** nqez `#tzg-56` / `#pyg-56`：外框顶格 56px，无 0.5 内缩 */
export function gridLinesSvgNqezTzg56(
  x: number,
  y: number,
  sizePx: number,
  stroke: string,
  borderOmit?: GridBorderOmit
): string {
  const s = sizePx;
  const cx = x + s / 2;
  const cy = y + s / 2;
  return [
    svgBoxBorder(x, y, s, s, stroke, borderOmit),
    `<g stroke="${stroke}" stroke-width="0.5" fill="none" stroke-dasharray="2 2">`,
    `<line x1="${cx}" y1="${y}" x2="${cx}" y2="${y + s}"/>`,
    `<line x1="${x}" y1="${cy}" x2="${x + s}" y2="${cy}"/>`,
    `</g>`,
  ].join("\n");
}

/** nqez `tzg-57`：外框 1px + 虚线十字 0.5px（dyzszt 练格） */
export function gridLinesSvgNqezTian(
  x: number,
  y: number,
  sizePx: number,
  stroke: string
): string {
  const s = sizePx;
  const cx = x + s / 2;
  const cy = y + s / 2;
  return [
    `<rect x="${x + 0.5}" y="${y + 0.5}" width="${s - 1}" height="${s - 1}" fill="none" stroke="${stroke}" stroke-width="1"/>`,
    `<g stroke="${stroke}" stroke-width="0.5" fill="none" stroke-dasharray="2 2">`,
    `<line x1="${cx}" y1="${y + 1}" x2="${cx}" y2="${y + s - 1}"/>`,
    `<line x1="${x + 1}" y1="${cy}" x2="${x + s - 1}" y2="${cy}"/>`,
    `</g>`,
  ].join("\n");
}