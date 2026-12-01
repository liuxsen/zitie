import { gridLinesSvg, gridLinesSvgNqezTian, mmToPx } from "./grid.js";
import { NQEZ_GRID_CELL_PX } from "./fonts.js";
import { parseNqezHeadSlots, renderNqezPageHeadHtml } from "./pageHead.js";
import {
  gridStartY,
  headReservePxForContent,
  renderNqezPageBorderHtml,
  pageContentBox,
} from "./pageBorder.js";
import {
  renderPageFootHtml,
  renderPageTitleHtml,
  wrapNqezPageHtml,
} from "./pageHtml.js";
import { paperCssPixels, PAPER_MM } from "./paper.js";
import { renderHanziStrokesSvg, type HanziStrokeData } from "./stroke.js";
import type { LayoutConfig } from "./types.js";

const DEFAULT_COL_GAP_PX = 0;
const DEFAULT_ROW_GAP_PX = 0;

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function cellPx(layout: LayoutConfig, innerW: number, cols: number, gap: number): number {
  const cellAuto = (innerW - (cols - 1) * gap) / cols;
  if (layout.cellMm > 0) return mmToPx(layout.cellMm);
  if (cols === 12) return Math.min(cellAuto, NQEZ_GRID_CELL_PX);
  return cellAuto;
}

function gridCellSvg(
  layout: LayoutConfig,
  x: number,
  y: number,
  size: number,
  stroke: string
): string {
  return layout.grid === "tian"
    ? gridLinesSvgNqezTian(x, y, size, stroke)
    : gridLinesSvg(layout.grid, x, y, size, stroke);
}

function renderTraceChar(
  ch: string,
  x: number,
  y: number,
  cell: number,
  layout: LayoutConfig,
  traceIndex: number,
  strokeEntry?: HanziStrokeData
): string {
  const isSample = traceIndex === 0 && layout.traceRows > 1;
  const useStroke =
    layout.showStrokeOrder && strokeEntry && ch.length === 1 && !/\s/.test(ch);

  if (useStroke && strokeEntry) {
    const opacity = isSample ? 1 : 0.35;
    const fill = isSample ? layout.sampleColor : layout.traceColor;
    return renderHanziStrokesSvg(strokeEntry, x, y, cell, {
      fill,
      opacity,
      showStrokeNumbers: false,
    });
  }

  const opacity = isSample ? 1 : 0.35;
  const fill = isSample ? layout.sampleColor : layout.traceColor;
  const fontSize = layout.fontSizePt > 0 ? layout.fontSizePt : cell * 0.62;
  return `<text x="${x + cell / 2}" y="${y + cell * 0.72}" text-anchor="middle" font-size="${fontSize}" font-family="${escapeXml(layout.fontFamily)}" fill="${fill}" fill-opacity="${opacity}">${escapeXml(ch)}</text>`;
}

export function articlePageMetrics(
  layout: LayoutConfig,
  paperKey: keyof typeof PAPER_MM,
  hasTitle?: boolean,
  headContent?: string
): {
  box: ReturnType<typeof pageContentBox>;
  cols: number;
  cell: number;
  gap: number;
  rowGap: number;
  traceRows: number;
  rowStep: number;
  startY: number;
  bottomY: number;
  contentX: number;
  maxRows: number;
  charsPerPage: number;
} {
  const { width, height } = paperCssPixels(paperKey);
  const box = pageContentBox(layout, width, height, {
    headReservePx: headReservePxForContent(headContent),
  });
  const cols = Math.max(1, layout.colsPerRow);
  const gap = DEFAULT_COL_GAP_PX;
  const rowGap = DEFAULT_ROW_GAP_PX;
  const cell = cellPx(layout, box.innerW, cols, gap);
  const traceRows = Math.max(1, layout.traceRows);
  const rowStep = traceRows * cell + (traceRows > 1 ? (traceRows - 1) * rowGap : 0);
  const headSlots = parseNqezHeadSlots(headContent);
  const startY = gridStartY(box, hasTitle ? 4 : headSlots ? 0 : 0);
  const bottomY = box.frameBottomY;
  const usable = Math.max(0, bottomY - startY);
  const maxRows = Math.max(1, Math.floor(usable / rowStep));
  const charsPerPage = cols * maxRows;

  return {
    box,
    cols,
    cell,
    gap,
    rowGap,
    traceRows,
    rowStep,
    startY,
    bottomY,
    contentX: box.contentX,
    maxRows,
    charsPerPage,
  };
}

export function paginateArticleChars(
  chars: string[],
  layout: LayoutConfig,
  paperKey: keyof typeof PAPER_MM,
  hasTitle?: boolean,
  headContent?: string
): string[][] {
  if (chars.length === 0) return [[" "]];
  const { charsPerPage } = articlePageMetrics(layout, paperKey, hasTitle, headContent);
  const pages: string[][] = [];
  for (let i = 0; i < chars.length; i += charsPerPage) {
    pages.push(chars.slice(i, i + charsPerPage));
  }
  return pages;
}

function cellOrigin(
  index: number,
  cols: number,
  startY: number,
  contentX: number,
  cell: number,
  gap: number,
  rowStep: number
): { x: number; y: number; row: number; col: number } {
  const row = Math.floor(index / cols);
  const col = index % cols;
  const x = contentX + col * (cell + gap);
  const y = startY + row * rowStep;
  return { x, y, row, col };
}

function renderArticleCells(
  pageChars: string[],
  metrics: ReturnType<typeof articlePageMetrics>,
  layout: LayoutConfig,
  strokeData: Record<string, HanziStrokeData>,
  fillRemainder: boolean
): string {
  const { cols, cell, gap, rowGap, traceRows, rowStep, startY, contentX, maxRows } = metrics;
  const gridStroke = layout.gridColor;
  const parts: string[] = [];

  const slotCount = fillRemainder ? cols * maxRows : pageChars.length;
  for (let i = 0; i < slotCount; i++) {
    const ch = pageChars[i] ?? " ";
    const { x, y } = cellOrigin(i, cols, startY, contentX, cell, gap, rowStep);
    const strokeEntry = ch !== " " ? strokeData[ch] : undefined;
    for (let t = 0; t < traceRows; t++) {
      const gy = y + t * (cell + rowGap);
      parts.push(gridCellSvg(layout, x, gy, cell, gridStroke));
      if (i < pageChars.length && ch !== " ") {
        parts.push(renderTraceChar(ch, x, gy, cell, layout, t, strokeEntry));
      }
    }
  }

  return parts.join("\n");
}

export function buildArticleGridPage(
  layout: LayoutConfig,
  pageChars: string[],
  pageIndex: number,
  strokeData: Record<string, HanziStrokeData>,
  paperKey: keyof typeof PAPER_MM,
  title?: string,
  headContent?: string
): string {
  const { width, height } = paperCssPixels(paperKey);
  const metrics = articlePageMetrics(layout, paperKey, !!title, headContent);
  const { box } = metrics;
  const { marginR, marginB } = box;
  const gridStroke = layout.gridColor;
  const fillTail = layout.fillPageTail !== false;
  const headSlots = parseNqezHeadSlots(headContent);

  const glyphSvg = renderArticleCells(
    pageChars,
    metrics,
    layout,
    strokeData,
    fillTail
  );

  return wrapNqezPageHtml({
    width,
    height,
    bodySvgInner: glyphSvg,
    headHtml: headSlots
      ? renderNqezPageHeadHtml(box, width, layout.gridColor, headSlots)
      : undefined,
    borderHtml: renderNqezPageBorderHtml(box, width, layout.gridColor),
    titleHtml: title
      ? renderPageTitleHtml(width, box.marginT * 0.5, title)
      : undefined,
    footHtml: renderPageFootHtml(
      width,
      marginR,
      marginB,
      height,
      pageIndex
    ),
  });
}