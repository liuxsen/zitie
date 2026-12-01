import { gridLinesSvg, gridLinesSvgNqezTian, mmToPx, nqezPyZiSvg } from "./grid.js";
import { NQEZ_GRID_CELL_PX, NQEZ_PYG_28_H_PX } from "./fonts.js";
import {
  NQEZ_HEAD_TO_BAND_PX,
  parseNqezHeadSlots,
  renderNqezPageHeadHtml,
} from "./pageHead.js";
import {
  gridStartY,
  headReservePxForContent,
  renderNqezPageBorderHtml,
  pageContentBox,
  strokeBandContentBottomY,
  type PageContentBox,
} from "./pageBorder.js";
import {
  renderPageFootHtml,
  renderPageTitleHtml,
  wrapNqezPageHtml,
} from "./pageHtml.js";
import { paperCssPixels, PAPER_MM } from "./paper.js";
import { lookupHanziMeta } from "./hanziMeta.js";
import { hanziPinyinAllTones, hanziPinyinTone } from "./pinyin.js";
import { renderHanziStrokesLayered, type HanziStrokeData } from "./stroke.js";
import type { LayoutConfig, SxydsztCharExtra } from "./types.js";

const NOGEZI_HEADER_PX = 34;
const NOGEZI_META_W_PX = 56;
const NOGEZI_STRIP_STEP_PX = 26;
/** nqez zdyszlx 默认：样字 + 隔列浅描（约 mh=0） */
const NOGEZI_TRACE_COLS = [1, 3, 5] as const;
const NOGEZI_BAND_GAP_PX = 8;

/** 右栏练格宽 = n 列 × 列步进（10×56=560，与拼音条同宽） */
function qianghuaRightPracticeWidthPx(cols: number): number {
  return cols * QIANGHUA_CELL_STEP_PX;
}

/** 字带外宽（从 contentX 起，页眉与此宽对齐） */
export function qianghuaBandOuterWidthPx(cols: number): number {
  return QIANGHUA_PRACTICE_OFFSET_PX + qianghuaRightPracticeWidthPx(cols);
}

/** 练格区外框高（2 行：57+56） */
function qianghuaPracticeBlockHeightPx(rowCount: number): number {
  return QIANGHUA_CELL_DRAW_PX + (rowCount - 1) * QIANGHUA_CELL_STEP_PX;
}

/** dyzszt 字带内容高：max(左栏, 右栏)，供分页步进 */
function qianghuaBandContentHeightPx(): number {
  const practiceH = qianghuaPracticeBlockHeightPx(2);
  const leftH =
    QIANGHUA_LEFT_COL_PX + QIANGHUA_META_ROW_H_PX + (QIANGHUA_META_ROW_H_PX - 1);
  const rightH = QIANGHUA_HEADER_H_PX + practiceH;
  return Math.max(leftH, rightH);
}
const QIANGHUA_LEFT_COL_PX = 113;
const QIANGHUA_CHAR_GAP_PX = 6;
/** 练格顶边 = 拼音条底边（与左栏大字底 113px 对齐：56+57） */
const QIANGHUA_PRACTICE_TOP_PX = 56;
/** 笔顺步进格 26.5px，格间距 -1px（对标 nqez svg margin） */
const QIANGHUA_STRIP_CELL_PX = 26.5;
const QIANGHUA_STRIP_STEP_PX = 25.5;
/** 练格绘制 57px、横向步进 56px（ego-browser：172→228） */
const QIANGHUA_CELL_DRAW_PX = 57;
const QIANGHUA_CELL_STEP_PX = 56;
const QIANGHUA_PRACTICE_OFFSET_PX = 112;
/** 含拼音/笔顺步进；底边与练格顶边共线（消灭 51/56 间双线/留白） */
const QIANGHUA_HEADER_H_PX = 56;
const QIANGHUA_META_ROW_H_PX = 27;
const QIANGHUA_PY_OFFSET_X = 8;
const QIANGHUA_HEADER_PAD_PX = 2;
const QIANGHUA_PY_FONT_PX = 18;
const QIANGHUA_COUNT_FONT_PX = 16;
const QIANGHUA_META_FONT_PX = 16;
const QIANGHUA_COUNT_GAP_PX = 15;
const QIANGHUA_HEAD_TO_BAND_PX = NQEZ_HEAD_TO_BAND_PX;
const QIANGHUA_GRID_GAP_PX = 0;
const QIANGHUA_LARGE_PAD = 0.07;
const QIANGHUA_SMALL_PAD = 0.06;

/** sxydszt：左 111px + 右 550px（ego-browser 2026-12-02 实测） */
const SXYDSZT_LEFT_W_PX = 111;
/** 右栏宽 = nqez `getRolWidth(10)`，(gzSize+2·ljj)·n，gzSize=57、ljj=-1 */
const SXYDSZT_RIGHT_W_PX = 550;
const SXYDSZT_PRACTICE_OFFSET_PX = SXYDSZT_LEFT_W_PX;
const SXYDSZT_CELL_DRAW_PX = 57;
/** 列步进 = gzSize+2·ljj（57+(2×−1)）；10 列时 `getRolWidth`=550 */
const SXYDSZT_CELL_STEP_PX = 55;
const SXYDSZT_SAMPLE_CELL_PX = 56;
const SXYDSZT_CHAR_GAP_PX = 6;
const SXYDSZT_META_FONT_PX = 15;
const SXYDSZT_LEFT_PAD_PX = 5;
const SXYDSZT_TIP_FONT_PX = 14;
/** 拼音四线格上边与左卡顶边留白（仅此块上移，对标 makexxhbox padding-top） */
const SXYDSZT_PY_TOP_PAD_PX = 7;
const SXYDSZT_PY_TO_SAMPLE_GAP_PX = 1;
/** 样字底到部首 baseline：避免 15px 字伸进田字格 */
const SXYDSZT_META_BASELINE_AFTER_SAMPLE_PX = 19;
const SXYDSZT_META_LINE_PX = 20;

/** sxydszt：页内余量均摊到相邻字带间距（`tcwy` 关，不铺尾格） */
function sxydsztDistributedCharGap(
  charCount: number,
  startY: number,
  bottomY: number,
  contentH: number,
  minGap: number
): number {
  if (charCount <= 1) return minGap;
  const spare = bottomY - startY - charCount * contentH;
  if (spare <= minGap) return Math.max(minGap, spare);
  return spare / (charCount - 1);
}

function isNogeziBand(layout: LayoutConfig): boolean {
  return layout.strokeBandStyle === "nogezi";
}

function isSxydsztBand(layout: LayoutConfig): boolean {
  return layout.strokeBandStyle === "sxydszt";
}

function strokeBandPracticeInnerW(layout: LayoutConfig, innerW: number): number {
  if (isSxydsztBand(layout)) {
    return SXYDSZT_RIGHT_W_PX;
  }
  return innerW;
}

function sxydsztGridLine(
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

/** nqez `dianzisc`：字块内 `mh`/`kh` 超出时递减（实测单行 ≈143px） */
function sxydsztClampRows(
  traceRows: number,
  blankRows: number
): { traceRows: number; blankRows: number; contentH: number } {
  const draw = SXYDSZT_CELL_DRAW_PX;
  const maxH = 148;
  let tr = Math.max(0, traceRows);
  let br = Math.max(0, blankRows);
  let h = NOGEZI_HEADER_PX + tr * draw + br * draw;
  while (h > maxH && br > 0) {
    br--;
    h = NOGEZI_HEADER_PX + tr * draw + br * draw;
  }
  while (h > maxH && tr > 0) {
    tr--;
    h = NOGEZI_HEADER_PX + tr * draw + br * draw;
  }
  return { traceRows: tr, blankRows: br, contentH: h };
}

function isQianghuaBand(layout: LayoutConfig): boolean {
  return layout.strokeBandStyle === "qianghua";
}

function isJdsztBand(layout: LayoutConfig): boolean {
  return layout.strokeBandStyle === "jdszt";
}

function bandCellPx(layout: LayoutConfig, innerW: number, cols: number, gap: number): number {
  const cellAuto = (innerW - (cols - 1) * gap) / cols;
  if (layout.cellMm > 0) return mmToPx(layout.cellMm);
  if (cols === 12) return Math.min(cellAuto, NQEZ_GRID_CELL_PX);
  return cellAuto;
}

function qianghuaPracticeCellPx(): number {
  return QIANGHUA_CELL_DRAW_PX;
}

function qianghuaGridLine(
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

/** 左栏大字：只画十字虚线（外框由字带统一边线，避免 tzg 0.5 偏移双线） */
function qianghuaLeftCharInteriorGuides(
  margin: number,
  bandTopY: number,
  size: number,
  stroke: string
): string {
  const cx = margin + size / 2;
  const cy = bandTopY + size / 2;
  return [
    `<g stroke="${stroke}" stroke-width="0.5" fill="none" stroke-dasharray="2 2">`,
    `<line x1="${cx}" y1="${bandTopY + 1}" x2="${cx}" y2="${bandTopY + size - 1}"/>`,
    `<line x1="${margin + 1}" y1="${cy}" x2="${margin + size - 1}" y2="${cy}"/>`,
    `</g>`,
  ].join("\n");
}

/** 拼音条估算宽度（对齐 nqez 动态「N画」x） */
function estimateLatinTextWidth(text: string, fontSize = 12): number {
  let w = 0;
  for (const c of text) {
    if (c === ",") w += fontSize * 0.28;
    else if (c === " ") w += fontSize * 0.35;
    else w += fontSize * 0.52;
  }
  return w;
}

export function qianghuaBandStartY(box: PageContentBox, hasHead: boolean): number {
  return hasHead ? box.marginT + QIANGHUA_HEAD_TO_BAND_PX : gridStartY(box, 0);
}

/** sxydszt：页眉在顶边距内，首行字带与 dyzszt 同为 marginT+38 */
function sxydsztBandStartY(
  box: PageContentBox,
  hasHead: boolean,
  hasTitle: boolean
): number {
  if (hasHead) {
    return box.marginT + NQEZ_HEAD_TO_BAND_PX + (hasTitle ? mmToPx(4) : 0);
  }
  return gridStartY(box, hasTitle ? 4 : 0);
}

function strokeBandContentStartY(
  layout: LayoutConfig,
  box: PageContentBox,
  hasTitle: boolean,
  headSlots: ReturnType<typeof parseNqezHeadSlots>
): number {
  const hasHead = !!headSlots;
  if (isQianghuaBand(layout)) return qianghuaBandStartY(box, hasHead);
  if (isSxydsztBand(layout)) return sxydsztBandStartY(box, hasHead, hasTitle);
  return gridStartY(box, hasTitle || hasHead ? 4 : 0);
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function fallbackText(
  ch: string,
  x: number,
  gy: number,
  cell: number,
  layout: LayoutConfig,
  opacity: number
): string {
  const fill = opacity >= 0.9 ? layout.sampleColor : layout.traceColor;
  return `<text x="${x + cell / 2}" y="${gy + cell * 0.72}" text-anchor="middle" font-size="${layout.fontSizePt}" font-family="${escapeXml(layout.fontFamily)}" fill="${fill}" fill-opacity="${opacity}">${escapeXml(ch)}</text>`;
}

function traceRowY(bandTopY: number, cell: number, rowGap: number, traceIndex: number): number {
  return bandTopY + cell + rowGap + traceIndex * (cell + rowGap);
}

function blankRowY(
  bandTopY: number,
  cell: number,
  rowGap: number,
  traceRows: number,
  blankIndex: number
): number {
  const afterTrace =
    bandTopY + cell + rowGap + traceRows * cell + (traceRows > 0 ? (traceRows - 1) * rowGap : 0);
  return afterTrace + rowGap + blankIndex * (cell + rowGap);
}

/** 单行满列描红 */
function renderTraceCells(
  ch: string,
  y: number,
  margin: number,
  cell: number,
  gap: number,
  cols: number,
  layout: LayoutConfig,
  strokeEntry: HanziStrokeData | undefined,
  gridStroke: string
): string {
  const parts: string[] = [];
  const strokeCount = strokeEntry?.strokes.length ?? 0;
  for (let col = 0; col < cols; col++) {
    const x = margin + col * (cell + gap);
    parts.push(gridLinesSvg(layout.grid, x, y, cell, gridStroke));
    if (strokeEntry) {
      parts.push(
        renderHanziStrokesLayered(strokeEntry, x, y, cell, strokeCount, {
          priorFill: layout.traceColor,
          priorOpacity: 0.4,
          lastFill: layout.traceColor,
          lastOpacity: 0.4,
          uniform: true,
        })
      );
    } else {
      parts.push(fallbackText(ch, x, y, cell, layout, 0.35));
    }
  }
  return parts.join("\n");
}

export function renderBlankRow(
  y: number,
  margin: number,
  cell: number,
  gap: number,
  cols: number,
  layout: LayoutConfig,
  gridStroke: string
): string {
  const parts: string[] = [];
  for (let col = 0; col < cols; col++) {
    const x = margin + col * (cell + gap);
    parts.push(gridLinesSvg(layout.grid, x, y, cell, gridStroke));
  }
  return parts.join("\n");
}

export function bandHeightPx(
  layout: LayoutConfig,
  innerW: number,
  cols: number,
  gap: number
): {
  cell: number;
  bandH: number;
  contentH: number;
  charGap: number;
  traceRows: number;
  blankRows: number;
  rowGap: number;
} {
  const qianghua = isQianghuaBand(layout);
  const nogezi = isNogeziBand(layout);
  const sxydszt = isSxydsztBand(layout);
  const bandW = strokeBandPracticeInnerW(layout, innerW);
  const cell = sxydszt
    ? SXYDSZT_CELL_DRAW_PX
    : qianghua
      ? qianghuaPracticeCellPx()
      : bandCellPx(layout, bandW, cols, gap);
  const jdszt = isJdsztBand(layout);
  let traceRows = sxydszt
    ? Math.max(1, layout.traceRows)
    : nogezi || qianghua
      ? qianghua
        ? 0
        : 1
      : Math.max(1, layout.traceRows);
  let blankRows = qianghua ? 0 : Math.max(0, layout.blankRows);
  const sxydsztClamped = sxydszt
    ? sxydsztClampRows(traceRows, blankRows)
    : null;
  if (sxydsztClamped) {
    traceRows = sxydsztClamped.traceRows;
    blankRows = sxydsztClamped.blankRows;
  }
  const rowGap = nogezi || sxydszt ? 0 : gap * 0.5;
  const charGap = sxydszt
    ? SXYDSZT_CHAR_GAP_PX
    : nogezi
      ? NOGEZI_BAND_GAP_PX
      : qianghua
        ? QIANGHUA_CHAR_GAP_PX
        : rowGap * 0.4;
  let contentH: number;
  if (qianghua) {
    contentH = qianghuaBandContentHeightPx();
  } else if (sxydszt) {
    contentH = sxydsztClamped!.contentH;
  } else if (nogezi) {
    contentH = NOGEZI_HEADER_PX + cell;
  } else if (jdszt) {
    contentH = 0;
  } else {
    contentH = cell;
  }
  if (!nogezi && !qianghua && !sxydszt) {
    if (contentH > 0) contentH += rowGap;
    contentH += traceRows * cell + (traceRows > 1 ? (traceRows - 1) * rowGap : 0);
  }
  if (blankRows > 0 && !sxydszt && !qianghua) {
    contentH += (nogezi ? 0 : rowGap) + blankRows * cell + (blankRows > 1 ? (blankRows - 1) * rowGap : 0);
  }
  const bandH = contentH + charGap;
  return { cell, bandH, contentH, charGap, traceRows, blankRows, rowGap };
}

function pageBandMetrics(
  layout: LayoutConfig,
  paperKey: keyof typeof PAPER_MM,
  hasTitle?: boolean,
  headContent?: string
) {
  const { width, height } = paperCssPixels(paperKey);
  const qianghua = isQianghuaBand(layout);
  const gap = qianghua ? QIANGHUA_GRID_GAP_PX : mmToPx(0.8);
  const cols = layout.colsPerRow;
  const headSlots =
    qianghua || isSxydsztBand(layout)
      ? parseNqezHeadSlots(headContent)
      : null;
  const headReserve =
    headSlots != null ? headReservePxForContent(headContent) : 0;
  const box = pageContentBox(layout, width, height, { headReservePx: headReserve });
  const metrics = bandHeightPx(layout, box.innerW, cols, gap);
  const sxydszt = isSxydsztBand(layout);
  const startY = strokeBandContentStartY(
    layout,
    box,
    !!hasTitle,
    headSlots
  );
  const bottomY = sxydszt
    ? strokeBandContentBottomY(box)
    : box.frameBottomY;
  return { ...metrics, gap, cols, startY, bottomY, contentX: box.contentX, box, headSlots };
}

export function fillBandPageTail(
  yStart: number,
  marginL: number,
  cell: number,
  gap: number,
  cols: number,
  layout: LayoutConfig,
  gridStroke: string,
  bottomY: number,
  rowGap: number
): string {
  const parts: string[] = [];
  const step = cell + rowGap;
  let y = yStart + rowGap;
  while (y + cell <= bottomY) {
    parts.push(renderBlankRow(y, marginL, cell, gap, cols, layout, gridStroke));
    y += step;
  }
  return parts.join("\n");
}

/** 按实际字带高度分页，避免固定 floor 与渲染偏移 */
export function paginateStrokeBandChars(
  chars: string[],
  layout: LayoutConfig,
  paperKey: keyof typeof PAPER_MM,
  hasTitle?: boolean,
  headContent?: string
): string[][] {
  if (chars.length === 0) return [[" "]];

  const { contentH, charGap, startY, bottomY } = pageBandMetrics(
    layout,
    paperKey,
    hasTitle,
    headContent
  );
  const pages: string[][] = [];
  let page: string[] = [];
  let cursorY = startY;

  for (const ch of chars) {
    const bandBottom = cursorY + contentH;
    if (bandBottom > bottomY && page.length > 0) {
      pages.push(page);
      page = [];
      cursorY = startY;
    }
    page.push(ch);
    cursorY += contentH + charGap;
  }
  if (page.length) pages.push(page);
  return pages;
}

export function charsPerStrokeBandPage(
  layout: LayoutConfig,
  paperKey: keyof typeof PAPER_MM,
  hasTitle?: boolean
): number {
  const { contentH, charGap, startY, bottomY } = pageBandMetrics(layout, paperKey, hasTitle);
  const usable = bottomY - startY;
  if (usable <= 0) return 1;
  const one = contentH;
  const more = contentH + charGap;
  if (usable < one) return 1;
  return Math.max(1, 1 + Math.floor((usable - one) / more));
}

/** jdszt：每行满列描红（首格样字，其余浅描） */
function renderJdsztTraceRow(
  ch: string,
  y: number,
  margin: number,
  cell: number,
  gap: number,
  cols: number,
  layout: LayoutConfig,
  strokeEntry: HanziStrokeData | undefined,
  gridStroke: string,
  tracePass: number
): string {
  const parts: string[] = [];
  const strokeCount = strokeEntry?.strokes.length ?? 0;
  for (let col = 0; col < cols; col++) {
    const x = margin + col * (cell + gap);
    parts.push(gridLinesSvg(layout.grid, x, y, cell, gridStroke));
    const sample = tracePass === 0 && col === 0;
    if (strokeEntry && strokeCount > 0) {
      const fill = sample ? layout.sampleColor : layout.traceColor;
      const opacity = sample ? 1 : 0.35;
      parts.push(
        renderHanziStrokesLayered(strokeEntry, x, y, cell, strokeCount, {
          priorFill: fill,
          priorOpacity: opacity,
          lastFill: fill,
          lastOpacity: opacity,
          uniform: true,
        })
      );
    } else {
      parts.push(fallbackText(ch, x, y, cell, layout, sample ? 1 : 0.35));
    }
  }
  return parts.join("\n");
}

function renderJdsztCharBand(
  ch: string,
  bandTopY: number,
  margin: number,
  cell: number,
  gap: number,
  cols: number,
  layout: LayoutConfig,
  strokeEntry: HanziStrokeData | undefined,
  gridStroke: string,
  traceRows: number,
  blankRows: number,
  rowGap: number
): string {
  const parts: string[] = [];
  for (let t = 0; t < traceRows; t++) {
    const y = bandTopY + t * (cell + rowGap);
    parts.push(
      renderJdsztTraceRow(
        ch,
        y,
        margin,
        cell,
        gap,
        cols,
        layout,
        strokeEntry,
        gridStroke,
        t
      )
    );
  }
  const traceBlockH = traceRows * cell + (traceRows > 0 ? (traceRows - 1) * rowGap : 0);
  for (let b = 0; b < blankRows; b++) {
    const y = bandTopY + traceBlockH + rowGap + b * (cell + rowGap);
    parts.push(renderBlankRow(y, margin, cell, gap, cols, layout, gridStroke));
  }
  return parts.join("\n");
}

/** 单行 12 格笔顺步进（ciyusz 每字一行、bis… 上屏） */
export function renderGeziStrokeOrderRow(
  ch: string,
  y: number,
  margin: number,
  cell: number,
  gap: number,
  cols: number,
  layout: LayoutConfig,
  strokeEntry: HanziStrokeData | undefined,
  gridStroke: string
): string {
  const parts: string[] = [];
  const strokeCount = strokeEntry?.strokes.length ?? 0;

  for (let col = 0; col < cols; col++) {
    const x = margin + col * (cell + gap);
    parts.push(gridLinesSvg(layout.grid, x, y, cell, gridStroke));

    if (strokeEntry) {
      if (col === 0) {
        parts.push(
          renderHanziStrokesLayered(strokeEntry, x, y, cell, strokeCount, {
            priorFill: layout.sampleColor,
            priorOpacity: 1,
            lastFill: layout.sampleColor,
            lastOpacity: 1,
            uniform: true,
          })
        );
      } else if (col <= strokeCount) {
        parts.push(
          renderHanziStrokesLayered(strokeEntry, x, y, cell, col, {
            priorFill: layout.traceColor,
            priorOpacity: 1,
            lastFill: layout.strokeHighlightColor,
            lastOpacity: 1,
          })
        );
      } else {
        parts.push(
          renderHanziStrokesLayered(strokeEntry, x, y, cell, strokeCount, {
            priorFill: layout.traceColor,
            priorOpacity: 0.35,
            lastFill: layout.traceColor,
            lastOpacity: 0.35,
            uniform: true,
          })
        );
      }
    } else {
      parts.push(fallbackText(ch, x, y, cell, layout, 1));
    }
  }
  return parts.join("\n");
}

/** 单字带：上行笔顺分格 + layout.traceRows 描红 + layout.blankRows 空格 */
export function renderGeziCharBand(
  ch: string,
  bandTopY: number,
  margin: number,
  cell: number,
  gap: number,
  cols: number,
  layout: LayoutConfig,
  strokeEntry: HanziStrokeData | undefined,
  gridStroke: string,
  traceRows: number,
  blankRows: number,
  rowGap: number
): string {
  const parts: string[] = [];
  parts.push(
    renderGeziStrokeOrderRow(
      ch,
      bandTopY,
      margin,
      cell,
      gap,
      cols,
      layout,
      strokeEntry,
      gridStroke
    )
  );

  for (let t = 0; t < traceRows; t++) {
    const y = traceRowY(bandTopY, cell, rowGap, t);
    parts.push(
      renderTraceCells(ch, y, margin, cell, gap, cols, layout, strokeEntry, gridStroke)
    );
  }

  for (let b = 0; b < blankRows; b++) {
    const y = blankRowY(bandTopY, cell, rowGap, traceRows, b);
    parts.push(renderBlankRow(y, margin, cell, gap, cols, layout, gridStroke));
  }

  return parts.join("\n");
}

export type HorizontalStrokeStripOptions = {
  /** 固定步进（ciyusz 多字行须一致，列才能竖对齐） */
  stepPx?: number;
  /** 相邻笔顺格起点间距（nqez 26px 格 + margin:-1 → 24） */
  cellStridePx?: number;
  /** 单行条带高度，默认 zdyszlx 词眉 34px */
  rowBandPx?: number;
  /** 每格独立 `svg 26×26` + nqez strip transform（ciyusz） */
  nqezStrip26Cell?: boolean;
};

export function renderHorizontalStrokeStrip(
  strokeEntry: HanziStrokeData,
  x0: number,
  y0: number,
  layout: LayoutConfig,
  maxWidth: number,
  opts?: HorizontalStrokeStripOptions
): string {
  const parts: string[] = [];
  const strokeCount = strokeEntry.strokes.length;
  const gap = 2;
  const step =
    opts?.stepPx ??
    Math.min(
      NOGEZI_STRIP_STEP_PX,
      Math.max(18, Math.floor((maxWidth - gap * Math.max(0, strokeCount - 1)) / Math.max(1, strokeCount)))
    );
  const rowBand = opts?.rowBandPx ?? NOGEZI_HEADER_PX;
  const stripY = y0 + Math.max(0, (rowBand - step) / 2);
  const cellStride = opts?.cellStridePx ?? step + gap;
  const layeredStyles = {
    priorFill: layout.sampleColor,
    priorOpacity: 1,
    lastFill: layout.strokeHighlightColor,
    lastOpacity: 1,
  } as const;

  for (let i = 0; i < strokeCount; i++) {
    const x = x0 + i * cellStride;
    if (opts?.nqezStrip26Cell) {
      parts.push(
        `<svg x="${x}" y="${stripY}" width="${step}" height="${step}" overflow="visible">`,
        renderHanziStrokesLayered(strokeEntry, 0, 0, step, i + 1, {
          ...layeredStyles,
          nqezStrip26: true,
        }),
        `</svg>`
      );
    } else {
      parts.push(
        renderHanziStrokesLayered(strokeEntry, x, stripY, step, i + 1, layeredStyles)
      );
    }
  }
  return parts.join("\n");
}

/** zdyszlx 练习行：0 列样字黑，1/3/5 列浅描，其余空格 */
function renderNogeziPracticeRow(
  ch: string,
  y: number,
  margin: number,
  cell: number,
  gap: number,
  cols: number,
  layout: LayoutConfig,
  strokeEntry: HanziStrokeData | undefined,
  gridStroke: string
): string {
  const parts: string[] = [];
  const strokeCount = strokeEntry?.strokes.length ?? 0;
  const traceSet = new Set<number>(NOGEZI_TRACE_COLS);

  for (let col = 0; col < cols; col++) {
    const x = margin + col * (cell + gap);
    parts.push(gridLinesSvg(layout.grid, x, y, cell, gridStroke));
    if (!strokeEntry) {
      if (col === 0) parts.push(fallbackText(ch, x, y, cell, layout, 1));
      continue;
    }
    if (col === 0) {
      parts.push(
        renderHanziStrokesLayered(strokeEntry, x, y, cell, strokeCount, {
          priorFill: layout.sampleColor,
          priorOpacity: 1,
          lastFill: layout.sampleColor,
          lastOpacity: 1,
          uniform: true,
        })
      );
    } else if (traceSet.has(col)) {
      parts.push(
        renderHanziStrokesLayered(strokeEntry, x, y, cell, strokeCount, {
          priorFill: layout.traceColor,
          priorOpacity: 1,
          lastFill: layout.traceColor,
          lastOpacity: 1,
          uniform: true,
        })
      );
    }
  }
  return parts.join("\n");
}

/** 强化帖顶部 27px 笔顺步进条（无田字格） */
function renderQianghuaStrokeStrip(
  strokeEntry: HanziStrokeData,
  x0: number,
  y0: number,
  layout: LayoutConfig
): string {
  const parts: string[] = [];
  const strokeCount = strokeEntry.strokes.length;
  const step = QIANGHUA_STRIP_STEP_PX;
  for (let i = 0; i < strokeCount; i++) {
    const x = x0 + i * step;
    parts.push(
      renderHanziStrokesLayered(strokeEntry, x, y0, step, i + 1, {
        priorFill: layout.sampleColor,
        priorOpacity: 1,
        lastFill: layout.strokeHighlightColor,
        lastOpacity: 1,
        cellPaddingRatio: QIANGHUA_SMALL_PAD,
      })
    );
  }
  return parts.join("\n");
}

/**
 * dyzszt 练格区：外框 + 列/行分割线 + 十字虚线（不逐格 rect，避免邻格双线）
 */
function qianghuaPracticeBlockGridLines(
  x: number,
  y: number,
  cols: number,
  rowCount: number,
  rowStepPx: number,
  cellDrawPx: number,
  layout: LayoutConfig,
  stroke: string
): string {
  const totalW = cols * rowStepPx;
  const totalH = cellDrawPx + (rowCount - 1) * rowStepPx;
  const parts: string[] = [];
  // 外框由字带级右栏线条承接，此处仅列分割线 + 田字虚线
  for (let c = 1; c < cols; c++) {
    const lx = x + c * rowStepPx;
    parts.push(
      `<line x1="${lx}" y1="${y}" x2="${lx}" y2="${y + totalH}" stroke="${stroke}" stroke-width="1"/>`
    );
  }
  // 行间横线改由字带级整宽分割线绘制，避免与左栏/右栏不对齐
  const isTian =
    layout.grid === "tian" ||
    layout.grid === "mi" ||
    layout.grid === "cross" ||
    layout.grid === "huigong";
  if (isTian) {
    for (let r = 0; r < rowCount; r++) {
      for (let c = 0; c < cols; c++) {
        const x0 = x + c * rowStepPx;
        const y0 = y + r * rowStepPx;
        const cx = x0 + rowStepPx / 2;
        const cy = y0 + rowStepPx / 2;
        parts.push(
          `<g stroke="${stroke}" stroke-width="0.5" fill="none" stroke-dasharray="2 2">`,
          `<line x1="${cx}" y1="${y0 + 1}" x2="${cx}" y2="${y0 + rowStepPx - 1}"/>`,
          `<line x1="${x0 + 1}" y1="${cy}" x2="${x0 + rowStepPx - 1}" y2="${cy}"/>`,
          `</g>`
        );
      }
    }
  }
  return parts.join("\n");
}

/** 强化帖描红行：满列 #ccc 不透明（对标 nqez `tc`） */
function renderQianghuaTraceRow(
  ch: string,
  y: number,
  margin: number,
  cols: number,
  layout: LayoutConfig,
  strokeEntry: HanziStrokeData | undefined
): string {
  const parts: string[] = [];
  const strokeCount = strokeEntry?.strokes.length ?? 0;
  const cell = QIANGHUA_CELL_DRAW_PX;
  for (let col = 0; col < cols; col++) {
    const x = margin + col * QIANGHUA_CELL_STEP_PX;
    if (strokeEntry) {
      parts.push(
        renderHanziStrokesLayered(strokeEntry, x, y, cell, strokeCount, {
          priorFill: layout.traceColor,
          priorOpacity: 1,
          lastFill: layout.traceColor,
          lastOpacity: 1,
          uniform: true,
          cellPaddingRatio: QIANGHUA_SMALL_PAD,
        })
      );
    } else {
      parts.push(fallbackText(ch, x, y, cell, layout, 0.35));
    }
  }
  return parts.join("\n");
}

/** 第二练行：首格浅描 + 余格空格 */
function renderQianghuaSecondPracticeRow(
  ch: string,
  y: number,
  margin: number,
  cols: number,
  layout: LayoutConfig,
  strokeEntry: HanziStrokeData | undefined
): string {
  const parts: string[] = [];
  const strokeCount = strokeEntry?.strokes.length ?? 0;
  const cell = QIANGHUA_CELL_DRAW_PX;
  for (let col = 0; col < cols; col++) {
    const x = margin + col * QIANGHUA_CELL_STEP_PX;
    if (col === 0 && strokeEntry) {
      parts.push(
        renderHanziStrokesLayered(strokeEntry, x, y, cell, strokeCount, {
          priorFill: layout.traceColor,
          priorOpacity: 1,
          lastFill: layout.traceColor,
          lastOpacity: 1,
          uniform: true,
          cellPaddingRatio: QIANGHUA_SMALL_PAD,
        })
      );
    } else if (col === 0) {
      parts.push(fallbackText(ch, x, y, cell, layout, 0.35));
    }
  }
  return parts.join("\n");
}

/** dyzszt：左栏大字 + 部首/结构 + 右栏拼音/笔顺条 + 双行 10 格 */
function renderQianghuaCharBand(
  ch: string,
  bandTopY: number,
  margin: number,
  cell: number,
  gap: number,
  cols: number,
  layout: LayoutConfig,
  strokeEntry: HanziStrokeData | undefined,
  gridStroke: string,
  rowGap: number
): string {
  const parts: string[] = [];
  const strokeCount = strokeEntry?.strokes.length ?? 0;
  const meta = lookupHanziMeta(ch);
  const practiceX = margin + QIANGHUA_PRACTICE_OFFSET_PX;
  const leftW = QIANGHUA_LEFT_COL_PX;
  const rightW = qianghuaRightPracticeWidthPx(cols);
  const bandBottomY = bandTopY + qianghuaBandContentHeightPx();
  const rowSplitY = bandTopY + QIANGHUA_PRACTICE_TOP_PX + QIANGHUA_CELL_STEP_PX;

  if (strokeEntry) {
    parts.push(
      renderHanziStrokesLayered(strokeEntry, margin, bandTopY, leftW, strokeCount, {
        priorFill: layout.sampleColor,
        priorOpacity: 1,
        lastFill: layout.sampleColor,
        lastOpacity: 1,
        uniform: true,
        cellPaddingRatio: QIANGHUA_LARGE_PAD,
      })
    );
  } else {
    parts.push(fallbackText(ch, margin, bandTopY, leftW, layout, 1));
  }
  parts.push(
    qianghuaLeftCharInteriorGuides(margin, bandTopY, leftW, gridStroke)
  );

  const radical = meta?.radical ?? "—";
  const structure = meta?.structure ?? "—";
  const metaY1 = bandTopY + leftW - 1;
  const metaBaseline = metaY1 + 20;
  const metaBaseline2 = metaY1 + 20 + QIANGHUA_META_ROW_H_PX;

  const gridY = bandTopY + QIANGHUA_PRACTICE_TOP_PX;
  const headerSplitY = gridY;

  parts.push(
    `<line x1="${margin}" y1="${bandTopY}" x2="${margin}" y2="${bandBottomY}" stroke="${gridStroke}" stroke-width="1"/>`
  );
  parts.push(
    `<line x1="${margin}" y1="${bandTopY}" x2="${practiceX + rightW}" y2="${bandTopY}" stroke="${gridStroke}" stroke-width="1"/>`
  );
  parts.push(
    `<line x1="${practiceX}" y1="${bandTopY}" x2="${practiceX}" y2="${bandBottomY}" stroke="${gridStroke}" stroke-width="1"/>`
  );
  parts.push(
    `<line x1="${practiceX + rightW}" y1="${bandTopY}" x2="${practiceX + rightW}" y2="${bandBottomY}" stroke="${gridStroke}" stroke-width="1"/>`
  );
  parts.push(
    `<line x1="${practiceX}" y1="${headerSplitY}" x2="${practiceX + rightW}" y2="${headerSplitY}" stroke="${gridStroke}" stroke-width="1"/>`
  );
  parts.push(
    `<line x1="${margin}" y1="${rowSplitY}" x2="${practiceX + rightW}" y2="${rowSplitY}" stroke="${gridStroke}" stroke-width="1"/>`
  );
  parts.push(
    `<line x1="${margin}" y1="${bandBottomY}" x2="${practiceX + rightW}" y2="${bandBottomY}" stroke="${gridStroke}" stroke-width="1"/>`
  );
  parts.push(
    `<text x="${margin + 3}" y="${metaBaseline}" font-size="${QIANGHUA_META_FONT_PX}" fill="${layout.sampleColor}" font-family="${escapeXml(layout.fontFamily)}">部首：${escapeXml(radical)}</text>`
  );
  parts.push(
    `<text x="${margin + 3}" y="${metaBaseline2}" font-size="${QIANGHUA_META_FONT_PX}" fill="${layout.sampleColor}" font-family="${escapeXml(layout.fontFamily)}">${escapeXml(structure)}</text>`
  );

  const py = layout.showPinyin ? hanziPinyinAllTones(ch) : "";
  const pyX = practiceX + QIANGHUA_HEADER_PAD_PX + QIANGHUA_PY_OFFSET_X;
  const stripH = QIANGHUA_STRIP_CELL_PX;
  const stripY = bandTopY + (QIANGHUA_HEADER_H_PX - stripH) / 2;
  const headerRowCenterY = stripY + stripH / 2;
  let stripX = pyX;
  if (py) {
    parts.push(
      `<text x="${pyX}" y="${headerRowCenterY}" dominant-baseline="central" font-size="${QIANGHUA_PY_FONT_PX}" fill="#333" font-family="Arial, sans-serif">${escapeXml(py)}</text>`
    );
    stripX = pyX + estimateLatinTextWidth(py, QIANGHUA_PY_FONT_PX) + QIANGHUA_COUNT_GAP_PX;
  }
  if (layout.showStrokeCount && strokeCount > 0) {
    const countLabel = `${strokeCount}画`;
    parts.push(
      `<text x="${stripX}" y="${headerRowCenterY}" dominant-baseline="central" font-size="${QIANGHUA_COUNT_FONT_PX}" fill="#333" font-family="${escapeXml(layout.fontFamily)}">${escapeXml(countLabel)}</text>`
    );
    stripX += estimateLatinTextWidth(countLabel, QIANGHUA_COUNT_FONT_PX) + 8;
  }
  if (strokeEntry && layout.showStrokeOrder) {
    parts.push(renderQianghuaStrokeStrip(strokeEntry, stripX, stripY, layout));
  }

  parts.push(
    qianghuaPracticeBlockGridLines(
      practiceX,
      gridY,
      cols,
      2,
      QIANGHUA_CELL_STEP_PX,
      QIANGHUA_CELL_DRAW_PX,
      layout,
      gridStroke
    )
  );
  parts.push(renderQianghuaTraceRow(ch, gridY, practiceX, cols, layout, strokeEntry));
  parts.push(
    renderQianghuaSecondPracticeRow(
      ch,
      gridY + QIANGHUA_CELL_STEP_PX,
      practiceX,
      cols,
      layout,
      strokeEntry
    )
  );

  return parts.join("\n");
}

/**
 * sxydszt 练格区：整块的竖/横分割线 + 每格十字虚线（不逐格画外框，避免邻格叠线）
 */
function sxydsztPracticeBlockGridLines(
  x: number,
  y: number,
  cols: number,
  rowCount: number,
  rowH: number,
  cellW: number,
  layout: LayoutConfig,
  stroke: string
): string {
  const totalW = cols * cellW;
  const totalH = rowCount * rowH;
  const parts: string[] = [];
  for (let c = 1; c < cols; c++) {
    const lx = x + c * cellW;
    parts.push(
      `<line x1="${lx}" y1="${y}" x2="${lx}" y2="${y + totalH}" stroke="${stroke}" stroke-width="1"/>`
    );
  }
  for (let r = 1; r < rowCount; r++) {
    const ly = y + r * rowH;
    parts.push(
      `<line x1="${x}" y1="${ly}" x2="${x + totalW}" y2="${ly}" stroke="${stroke}" stroke-width="1"/>`
    );
  }
  const isTian =
    layout.grid === "tian" ||
    layout.grid === "mi" ||
    layout.grid === "cross" ||
    layout.grid === "huigong";
  if (isTian) {
    for (let r = 0; r < rowCount; r++) {
      for (let c = 0; c < cols; c++) {
        const x0 = x + c * cellW;
        const y0 = y + r * rowH;
        const cx = x0 + cellW / 2;
        const cy = y0 + rowH / 2;
        parts.push(
          `<g stroke="${stroke}" stroke-width="0.5" fill="none" stroke-dasharray="2 2">`,
          `<line x1="${cx}" y1="${y0 + 1}" x2="${cx}" y2="${y0 + rowH - 1}"/>`,
          `<line x1="${x0 + 1}" y1="${cy}" x2="${x0 + cellW - 1}" y2="${cy}"/>`,
          `</g>`
        );
      }
    }
  }
  return parts.join("\n");
}

/** sxydszt 描红/空格：仅字形（格线由 {@link sxydsztPracticeBlockGridLines} 统一绘制） */
function renderSxydsztPracticeRow(
  ch: string,
  y: number,
  margin: number,
  cols: number,
  layout: LayoutConfig,
  strokeEntry: HanziStrokeData | undefined,
  gridStroke: string,
  traced: boolean
): string {
  const parts: string[] = [];
  const strokeCount = strokeEntry?.strokes.length ?? 0;
  const cell = SXYDSZT_CELL_DRAW_PX;
  for (let col = 0; col < cols; col++) {
    const x = margin + col * SXYDSZT_CELL_STEP_PX;
    if (traced && strokeEntry) {
      parts.push(
        renderHanziStrokesLayered(strokeEntry, x, y, cell, strokeCount, {
          priorFill: layout.traceColor,
          priorOpacity: 1,
          lastFill: layout.traceColor,
          lastOpacity: 1,
          uniform: true,
          cellPaddingRatio: QIANGHUA_SMALL_PAD,
        })
      );
    } else if (traced) {
      parts.push(fallbackText(ch, x, y, cell, layout, 0.35));
    }
  }
  return parts.join("\n");
}

/** 书写要点生字帖：makexxhbox 左卡 + 右栏笔顺条 + mh 描红 + kh 空行 */
function renderSxydsztCharBand(
  ch: string,
  bandTopY: number,
  margin: number,
  cols: number,
  layout: LayoutConfig,
  strokeEntry: HanziStrokeData | undefined,
  gridStroke: string,
  blankRows: number,
  traceRows: number,
  contentH: number,
  extra?: SxydsztCharExtra
): string {
  const parts: string[] = [];
  const strokeCount = strokeEntry?.strokes.length ?? 0;
  const meta = lookupHanziMeta(ch);
  const practiceX = margin + SXYDSZT_PRACTICE_OFFSET_PX;
  const tipLines =
    (extra?.writingTip?.split("\n").filter((l) => l.trim()).length ?? 0) +
    (extra?.zuCi ? 1 : 0);
  const leftH = contentH + tipLines * 17;

  parts.push(
    `<rect x="${margin}" y="${bandTopY}" width="${SXYDSZT_LEFT_W_PX}" height="${leftH}" fill="none" stroke="${gridStroke}" stroke-width="1"/>`
  );

  const contentX = margin + (SXYDSZT_LEFT_W_PX - SXYDSZT_SAMPLE_CELL_PX) / 2;
  const textX = contentX;

  const py = layout.showPinyin ? hanziPinyinTone(ch) : "";
  const pyTopY = py ? bandTopY + SXYDSZT_PY_TOP_PAD_PX : bandTopY;
  if (py) {
    parts.push(
      nqezPyZiSvg(
        contentX,
        pyTopY,
        SXYDSZT_SAMPLE_CELL_PX,
        NQEZ_PYG_28_H_PX,
        gridStroke,
        layout.sampleColor,
        escapeXml(py)
      )
    );
  }

  const sampleX = contentX;
  const sampleY = py
    ? pyTopY + NQEZ_PYG_28_H_PX + SXYDSZT_PY_TO_SAMPLE_GAP_PX
    : bandTopY + SXYDSZT_PY_TOP_PAD_PX;
  parts.push(
    sxydsztGridLine(layout, sampleX, sampleY, SXYDSZT_SAMPLE_CELL_PX, gridStroke)
  );
  if (strokeEntry) {
    parts.push(
      renderHanziStrokesLayered(
        strokeEntry,
        sampleX,
        sampleY,
        SXYDSZT_SAMPLE_CELL_PX,
        strokeCount,
        {
          priorFill: layout.sampleColor,
          priorOpacity: 1,
          lastFill: layout.sampleColor,
          lastOpacity: 1,
          uniform: true,
        }
      )
    );
  } else {
    parts.push(
      fallbackText(ch, sampleX, sampleY, SXYDSZT_SAMPLE_CELL_PX, layout, 1)
    );
  }

  const radical = meta?.radical ?? "—";
  const structure = meta?.structure ?? "—";
  let metaY =
    sampleY +
    SXYDSZT_SAMPLE_CELL_PX +
    SXYDSZT_META_BASELINE_AFTER_SAMPLE_PX;
  parts.push(
    `<text x="${textX}" y="${metaY}" font-size="${SXYDSZT_META_FONT_PX}" fill="${layout.sampleColor}" font-family="${escapeXml(layout.fontFamily)}">部首：${escapeXml(radical)}</text>`
  );
  metaY += SXYDSZT_META_LINE_PX;
  parts.push(
    `<text x="${textX}" y="${metaY}" font-size="${SXYDSZT_META_FONT_PX}" fill="${layout.sampleColor}" font-family="${escapeXml(layout.fontFamily)}">${escapeXml(structure)}</text>`
  );
  if (extra?.zuCi) {
    metaY += 18;
    parts.push(
      `<text x="${textX}" y="${metaY}" font-size="${SXYDSZT_TIP_FONT_PX}" fill="${layout.sampleColor}" font-family="${escapeXml(layout.fontFamily)}">组词：${escapeXml(extra.zuCi)}</text>`
    );
  }
  if (extra?.writingTip) {
    const lines = extra.writingTip.split("\n");
    for (const line of lines) {
      if (!line.trim()) continue;
      metaY += 17;
      parts.push(
        `<text x="${textX}" y="${metaY}" font-size="${SXYDSZT_TIP_FONT_PX}" fill="${layout.sampleColor}" font-family="${escapeXml(layout.fontFamily)}">${escapeXml(line)}</text>`
      );
    }
  }

  parts.push(
    `<rect x="${practiceX}" y="${bandTopY}" width="${SXYDSZT_RIGHT_W_PX}" height="${contentH}" fill="none" stroke="${gridStroke}" stroke-width="1"/>`
  );
  parts.push(
    `<line x1="${practiceX}" y1="${bandTopY + NOGEZI_HEADER_PX}" x2="${practiceX + SXYDSZT_RIGHT_W_PX}" y2="${bandTopY + NOGEZI_HEADER_PX}" stroke="${gridStroke}" stroke-width="1"/>`
  );

  const practiceClipId = `sxydszt-r-${bandTopY}`;

  let stripX = practiceX + SXYDSZT_LEFT_PAD_PX;
  const headerTextY = bandTopY + 22;
  if (layout.showStrokeCount && strokeCount > 0) {
    const countLabel = `${strokeCount}画`;
    parts.push(
      `<text x="${stripX}" y="${headerTextY}" font-size="${QIANGHUA_COUNT_FONT_PX}" fill="#333" font-family="${escapeXml(layout.fontFamily)}">${escapeXml(countLabel)}</text>`
    );
    stripX +=
      estimateLatinTextWidth(countLabel, QIANGHUA_COUNT_FONT_PX) + QIANGHUA_COUNT_GAP_PX;
  }
  if (strokeEntry && layout.showStrokeOrder) {
    parts.push(
      renderHorizontalStrokeStrip(
        strokeEntry,
        stripX,
        bandTopY,
        layout,
        SXYDSZT_RIGHT_W_PX - (stripX - practiceX),
        {
          nqezStrip26Cell: true,
          stepPx: 26,
          cellStridePx: 24,
          rowBandPx: NOGEZI_HEADER_PX,
        }
      )
    );
  }

  const practiceGridY = bandTopY + NOGEZI_HEADER_PX;
  const practiceRowCount = traceRows + blankRows;
  if (practiceRowCount > 0) {
    parts.push(
      sxydsztPracticeBlockGridLines(
        practiceX,
        practiceGridY,
        cols,
        practiceRowCount,
        SXYDSZT_CELL_DRAW_PX,
        SXYDSZT_CELL_STEP_PX,
        layout,
        gridStroke
      )
    );
  }

  parts.push(
    `<defs><clipPath id="${practiceClipId}"><rect x="${practiceX}" y="${practiceGridY}" width="${SXYDSZT_RIGHT_W_PX}" height="${Math.max(0, contentH - NOGEZI_HEADER_PX)}"/></clipPath></defs>`
  );
  parts.push(`<g clip-path="url(#${practiceClipId})">`);
  let rowY = practiceGridY;
  for (let t = 0; t < traceRows; t++) {
    parts.push(
      renderSxydsztPracticeRow(
        ch,
        rowY,
        practiceX,
        cols,
        layout,
        strokeEntry,
        gridStroke,
        true
      )
    );
    rowY += SXYDSZT_CELL_DRAW_PX;
  }
  for (let b = 0; b < blankRows; b++) {
    parts.push(
      renderSxydsztPracticeRow(
        ch,
        rowY,
        practiceX,
        cols,
        layout,
        strokeEntry,
        gridStroke,
        false
      )
    );
    rowY += SXYDSZT_CELL_DRAW_PX;
  }
  parts.push(`</g>`);

  return parts.join("\n");
}

/** zdyszlx：拼音 + 笔画数 + 无格笔顺条 + 单行描红 + 空行 */
function renderNogeziCharBand(
  ch: string,
  bandTopY: number,
  margin: number,
  cell: number,
  gap: number,
  cols: number,
  layout: LayoutConfig,
  strokeEntry: HanziStrokeData | undefined,
  gridStroke: string,
  blankRows: number,
  rowGap: number
): string {
  const parts: string[] = [];
  const strokeCount = strokeEntry?.strokes.length ?? 0;
  const py = layout.showPinyin ? hanziPinyinTone(ch) : "";
  const metaCx = margin + NOGEZI_META_W_PX / 2;
  const bandW = cols * cell + (cols - 1) * gap;

  parts.push(
    `<rect x="${margin}" y="${bandTopY}" width="${bandW}" height="${NOGEZI_HEADER_PX}" fill="none" stroke="${gridStroke}" stroke-width="0.6"/>`
  );

  if (py) {
    parts.push(
      `<text x="${metaCx}" y="${bandTopY + 15}" text-anchor="middle" font-size="12" fill="#333" font-family="Arial, sans-serif">${escapeXml(py)}</text>`
    );
  }
  if (layout.showStrokeCount && strokeCount > 0) {
    parts.push(
      `<text x="${metaCx}" y="${bandTopY + 29}" text-anchor="middle" font-size="11" fill="#666" font-family="${escapeXml(layout.fontFamily)}">${strokeCount}画</text>`
    );
  }

  const stripX = margin + NOGEZI_META_W_PX;
  const stripMaxW = bandW - NOGEZI_META_W_PX;
  if (strokeEntry) {
    parts.push(renderHorizontalStrokeStrip(strokeEntry, stripX, bandTopY, layout, stripMaxW));
  }

  const practiceY = bandTopY + NOGEZI_HEADER_PX;
  parts.push(
    renderNogeziPracticeRow(ch, practiceY, margin, cell, gap, cols, layout, strokeEntry, gridStroke)
  );

  for (let b = 0; b < blankRows; b++) {
    const y = practiceY + cell + rowGap + b * (cell + rowGap);
    parts.push(renderBlankRow(y, margin, cell, gap, cols, layout, gridStroke));
  }

  return parts.join("\n");
}

export function buildStrokeBandPage(
  layout: LayoutConfig,
  pageChars: string[],
  pageIndex: number,
  strokeData: Record<string, HanziStrokeData>,
  paperKey: keyof typeof PAPER_MM,
  title?: string,
  headContent?: string,
  sxydsztExtras?: Record<string, SxydsztCharExtra>
): string {
  const { width, height } = paperCssPixels(paperKey);
  const headSlotsPre =
    isQianghuaBand(layout) || isSxydsztBand(layout)
      ? parseNqezHeadSlots(headContent)
      : null;
  const headReserve =
    headSlotsPre != null ? headReservePxForContent(headContent) : 0;
  const box = pageContentBox(layout, width, height, { headReservePx: headReserve });
  const { marginR, marginT, marginB, innerW, contentX } = box;
  const cols = layout.colsPerRow;
  const qianghua = isQianghuaBand(layout);
  const sxydszt = isSxydsztBand(layout);
  const gap = qianghua ? QIANGHUA_GRID_GAP_PX : mmToPx(0.8);
  const { cell, contentH, charGap, traceRows, blankRows, rowGap } = bandHeightPx(
    layout,
    innerW,
    cols,
    gap
  );
  const gridStroke = layout.gridColor;
  const fillTail = layout.fillPageTail !== false;
  const headSlots = headSlotsPre;

  const glyphSvg: string[] = [];

  const startY = strokeBandContentStartY(layout, box, !!title, headSlots);
  const contentBottomY = sxydszt ? strokeBandContentBottomY(box) : box.frameBottomY;
  const bandCharGap = sxydszt
    ? sxydsztDistributedCharGap(
        pageChars.length,
        startY,
        contentBottomY,
        contentH,
        charGap
      )
    : charGap;

  const nogezi = isNogeziBand(layout);
  const jdszt = isJdsztBand(layout);

  let bandTopY = startY;
  for (const ch of pageChars) {
    glyphSvg.push(
      jdszt
        ? renderJdsztCharBand(
            ch,
            bandTopY,
            contentX,
            cell,
            gap,
            cols,
            layout,
            strokeData[ch],
            gridStroke,
            traceRows,
            blankRows,
            rowGap
          )
        : sxydszt
          ? renderSxydsztCharBand(
              ch,
              bandTopY,
              contentX,
              cols,
              layout,
              strokeData[ch],
              gridStroke,
              blankRows,
              traceRows,
              contentH,
              sxydsztExtras?.[ch]
            )
        : nogezi
        ? renderNogeziCharBand(
            ch,
            bandTopY,
            contentX,
            cell,
            gap,
            cols,
            layout,
            strokeData[ch],
            gridStroke,
            blankRows,
            rowGap
          )
        : qianghua
          ? renderQianghuaCharBand(
              ch,
              bandTopY,
              contentX,
              cell,
              gap,
              cols,
              layout,
              strokeData[ch],
              gridStroke,
              rowGap
            )
          : renderGeziCharBand(
              ch,
              bandTopY,
              contentX,
              cell,
              gap,
              cols,
              layout,
              strokeData[ch],
              gridStroke,
              traceRows,
              blankRows,
              rowGap
            )
    );
    bandTopY += contentH + bandCharGap;
  }

  if (fillTail) {
    glyphSvg.push(
      fillBandPageTail(
        bandTopY - charGap,
        contentX,
        cell,
        gap,
        cols,
        layout,
        gridStroke,
        box.frameBottomY,
        rowGap
      )
    );
  }

  return wrapNqezPageHtml({
    width,
    height,
    bodySvgInner: glyphSvg.join("\n"),
    headHtml: headSlots
      ? renderNqezPageHeadHtml(box, width, layout.gridColor, headSlots, qianghua
          ? {
              leftPx: contentX,
              widthPx: qianghuaBandOuterWidthPx(cols),
            }
          : undefined)
      : undefined,
    borderHtml: renderNqezPageBorderHtml(box, width, layout.gridColor),
    titleHtml: title
      ? renderPageTitleHtml(width, marginT * 0.5, title)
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