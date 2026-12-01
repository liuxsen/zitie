import { gridLinesSvg, nqezPyZiSvg, gridLinesSvgNqezTzg56 } from "./grid.js";
import { NQEZ_GRID_CELL_PX, NQEZ_PYG_28_H_PX, svgPyfontDefs } from "./fonts.js";
import { hanziPinyinToneInWord } from "./pinyin.js";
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
import { renderHanziStrokesLayered, type HanziStrokeData } from "./stroke.js";
import {
  fillBandPageTail,
  renderHorizontalStrokeStrip,
} from "./strokeBandLayout.js";
import type { LayoutConfig } from "./types.js";

/** ego-browser：词眉 82px，左右栏，笔顺条步进 26px */
const CIYUSZ_META_H_PX = 82;
const CIYUSZ_PY_H_PX = NQEZ_PYG_28_H_PX;
const CIYUSZ_CELL_STEP_PX = NQEZ_GRID_CELL_PX;
/** nqez 横条笔顺单格 26px，相邻起点间距 24（svg margin:-1） */
const CIYUSZ_STRIP_CELL_PX = 26;
const CIYUSZ_STRIP_CELL_STRIDE_PX = 24;
/** ego：每字一行 makehtmlbox 高约 44px，两行词眉 82px → 行步进 41 */
const CIYUSZ_STRIP_ROW_H_PX = 44;
const CIYUSZ_STRIP_ROW_STRIDE_PX = 41;
const CIYUSZ_COUNT_COL_W_PX = 55;
/** 右栏内首格笔顺相对右栏左边线 54px（55 画宽 - 1） */
const CIYUSZ_STRIP_X_OFFSET_PX = 54;
const CIYUSZ_BAND_GAP_PX = 7;
/** ego-browser：`.zitiebox-0` 练格区宽 661，12×56 + 11×(-1) */
const CIYUSZ_GRID_INNER_W_PX = 661;
const CIYUSZ_GRID_COL_GAP_PX = -1;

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
  y: number,
  cell: number,
  layout: LayoutConfig,
  opacity: number
): string {
  const fill = opacity >= 0.9 ? layout.sampleColor : layout.traceColor;
  return `<text x="${x + cell / 2}" y="${y + cell * 0.72}" text-anchor="middle" font-size="${layout.fontSizePt || cell * 0.55}" font-family="${escapeXml(layout.fontFamily)}" fill="${fill}" fill-opacity="${opacity}">${escapeXml(ch)}</text>`;
}

/** 逗号 / 顿号分词 */
export function parseCiyuszWords(words: string): string[] {
  return words
    .split(/[,，;；\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function ciyuszAllChars(wordList: string[]): string[] {
  const set = new Set<string>();
  for (const w of wordList) {
    for (const ch of w.replace(/\s/g, "")) {
      if (ch.trim()) set.add(ch);
    }
  }
  return [...set];
}

function rowStep(cell: number, rowGap: number): number {
  return cell + rowGap;
}

function ciyuszLeftColWidth(charCount: number, cell: number, gap: number): number {
  if (charCount <= 0) return 0;
  return charCount * cell + Math.max(0, charCount - 1) * gap;
}

function ciyuszColX(margin: number, index: number, cell: number, gap: number): number {
  return margin + index * (cell + gap);
}

function ciyuszGridSvg(
  layout: LayoutConfig,
  x: number,
  y: number,
  size: number,
  stroke: string
): string {
  return layout.grid === "tian"
    ? gridLinesSvgNqezTzg56(x, y, size, stroke)
    : gridLinesSvg(layout.grid, x, y, size, stroke);
}

function ciyuszMetrics(
  layout: LayoutConfig,
  paperKey: keyof typeof PAPER_MM,
  hasTitle?: boolean
) {
  const { width, height } = paperCssPixels(paperKey);
  const cols = layout.colsPerRow;
  const box = pageContentBox(layout, width, height);
  const cell = NQEZ_GRID_CELL_PX;
  const gap =
    cols === 12
      ? CIYUSZ_GRID_COL_GAP_PX
      : cols > 1
        ? (box.innerW - cols * cell) / (cols - 1)
        : 0;
  const gridInnerW =
    cols === 12 ? CIYUSZ_GRID_INNER_W_PX : cols * cell + Math.max(0, cols - 1) * gap;
  const gridX = box.contentX + (box.innerW - gridInnerW) / 2;
  const startY = gridStartY(box, hasTitle ? 4 : 0);
  return {
    box,
    width,
    height,
    gap,
    cols,
    contentX: gridX,
    innerW: gridInnerW,
    startY,
    bottomY: box.frameBottomY,
    cell,
    rowGap: gap,
    charGap: CIYUSZ_BAND_GAP_PX,
  };
}

function metaRowHeight(charCount: number): number {
  if (charCount <= 0) return CIYUSZ_META_H_PX;
  return Math.max(CIYUSZ_META_H_PX, charCount * CIYUSZ_STRIP_ROW_STRIDE_PX);
}

function wordBandHeightPx(
  word: string,
  layout: LayoutConfig,
  metrics: ReturnType<typeof ciyuszMetrics>
): number {
  const chars = [...word.replace(/\s/g, "")];
  if (!chars.length) return 0;
  const { cell, rowGap, charGap } = metrics;
  const step = rowStep(cell, rowGap);
  const traceRows = Math.max(1, layout.traceRows);
  const blankRows = Math.max(0, layout.blankRows);
  return (
    metaRowHeight(chars.length) +
    step +
    traceRows * step +
    blankRows * step +
    charGap
  );
}

export function paginateCiyuszWords(
  wordList: string[],
  layout: LayoutConfig,
  paperKey: keyof typeof PAPER_MM,
  hasTitle?: boolean
): string[][] {
  if (!wordList.length) return [[" "]];
  const metrics = ciyuszMetrics(layout, paperKey, hasTitle);
  const pages: string[][] = [];
  let page: string[] = [];
  let cursorY = metrics.startY;

  for (const word of wordList) {
    const h = wordBandHeightPx(word, layout, metrics);
    if (cursorY + h > metrics.bottomY && page.length > 0) {
      pages.push(page);
      page = [];
      cursorY = metrics.startY;
    }
    page.push(word);
    cursorY += h;
  }
  if (page.length) pages.push(page);
  return pages;
}

/** 词眉：左栏拼音格+样字；右栏 N画 + 横条笔顺（对标 nqez makehtmlbox） */
function renderCiyuszMetaRow(
  word: string,
  y: number,
  margin: number,
  cell: number,
  gap: number,
  _cols: number,
  innerW: number,
  _rowGap: number,
  layout: LayoutConfig,
  strokeData: Record<string, HanziStrokeData>,
  gridStroke: string
): string {
  const chars = [...word.replace(/\s/g, "")];
  const parts: string[] = [];
  const rowH = metaRowHeight(chars.length);
  const leftW = ciyuszLeftColWidth(chars.length, cell, gap);
  const rightX = margin + leftW;
  const rightW = Math.max(40, innerW - leftW);

  parts.push(
    `<rect x="${margin}" y="${y}" width="${innerW}" height="${rowH}" fill="none" stroke="${gridStroke}" stroke-width="0.6"/>`
  );
  parts.push(
    `<rect x="${margin}" y="${y}" width="${leftW}" height="${rowH}" fill="none" stroke="${gridStroke}" stroke-width="0.6"/>`
  );
  parts.push(
    `<rect x="${rightX - 0.5}" y="${y}" width="${rightW + 0.5}" height="${rowH}" fill="none" stroke="${gridStroke}" stroke-width="1"/>`
  );

  const pyY = y;
  const charY = y + CIYUSZ_PY_H_PX - 1;
  const pinyinSyllables = layout.showPinyin ? hanziPinyinToneInWord(word) : [];
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i]!;
    const x = ciyuszColX(margin, i, cell, gap);
    if (layout.showPinyin) {
      const py = pinyinSyllables[i] ?? "";
      if (py) {
        parts.push(
          nqezPyZiSvg(x, pyY, cell, CIYUSZ_PY_H_PX, gridStroke, layout.sampleColor, escapeXml(py))
        );
      }
    }
    const strokeEntry = strokeData[ch];
    parts.push(ciyuszGridSvg(layout, x, charY, cell, gridStroke));
    const strokeCount = strokeEntry?.strokes.length ?? 0;
    if (strokeEntry && strokeCount > 0) {
      parts.push(
        renderHanziStrokesLayered(strokeEntry, x, charY, cell, strokeCount, {
          priorFill: layout.sampleColor,
          priorOpacity: 1,
          lastFill: layout.sampleColor,
          lastOpacity: 1,
          uniform: true,
          nqezTzg56: true,
        })
      );
    } else {
      parts.push(fallbackText(ch, x, charY, cell, layout, 1));
    }
  }

  const stripX = rightX + CIYUSZ_STRIP_X_OFFSET_PX;
  const stripMaxW = Math.max(40, rightW - CIYUSZ_STRIP_X_OFFSET_PX - 4);
  const maxStrokes = chars.reduce(
    (m, ch) => Math.max(m, strokeData[ch]?.strokes.length ?? 0),
    0
  );
  let stripCellPx = CIYUSZ_STRIP_CELL_PX;
  let cellStride = CIYUSZ_STRIP_CELL_STRIDE_PX;
  if (maxStrokes > 0 && maxStrokes * cellStride > stripMaxW) {
    cellStride = Math.max(18, Math.floor(stripMaxW / maxStrokes));
    stripCellPx = Math.min(CIYUSZ_STRIP_CELL_PX, cellStride + 2);
  }
  const stripOpts = {
    stepPx: stripCellPx,
    rowBandPx: CIYUSZ_STRIP_ROW_H_PX,
    cellStridePx: cellStride,
    nqezStrip26Cell: true,
  };
  const countLabelX = rightX + CIYUSZ_COUNT_COL_W_PX / 2;
  const countLabelDy = CIYUSZ_STRIP_ROW_H_PX / 2;

  for (let ci = 0; ci < chars.length; ci++) {
    const ch = chars[ci]!;
    const rowY = y + ci * CIYUSZ_STRIP_ROW_STRIDE_PX;
    const strokeEntry = strokeData[ch];
    const count = strokeEntry?.strokes.length ?? 0;
    const countLabel = count > 0 ? `${count}画` : "";
    if (layout.showStrokeCount && countLabel) {
      parts.push(
        `<text x="${countLabelX}" y="${rowY + countLabelDy}" text-anchor="middle" dominant-baseline="central" font-size="16" fill="${layout.sampleColor}" font-family="${escapeXml(layout.fontFamily)}">${escapeXml(countLabel)}</text>`
      );
    }
    if (strokeEntry) {
      parts.push(
        renderHorizontalStrokeStrip(strokeEntry, stripX, rowY, layout, stripMaxW, stripOpts)
      );
    }
  }

  return parts.join("\n");
}

/** 整行 12 格：词位填字，右侧空格 */
function renderCiyuszCharRow(
  word: string,
  y: number,
  margin: number,
  cell: number,
  gap: number,
  cols: number,
  layout: LayoutConfig,
  strokeData: Record<string, HanziStrokeData>,
  gridStroke: string,
  mode: "sample" | "trace"
): string {
  const chars = [...word.replace(/\s/g, "")];
  const parts: string[] = [];
  for (let col = 0; col < cols; col++) {
    const x = ciyuszColX(margin, col, cell, gap);
    parts.push(ciyuszGridSvg(layout, x, y, cell, gridStroke));
    if (col >= chars.length) continue;
    const ch = chars[col]!;
    const strokeEntry = strokeData[ch];
    const strokeCount = strokeEntry?.strokes.length ?? 0;
    if (strokeEntry && strokeCount > 0) {
      const opacity = mode === "sample" ? 1 : 0.35;
      const fill = mode === "sample" ? layout.sampleColor : layout.traceColor;
      parts.push(
        renderHanziStrokesLayered(strokeEntry, x, y, cell, strokeCount, {
          priorFill: fill,
          priorOpacity: opacity,
          lastFill: fill,
          lastOpacity: opacity,
          uniform: true,
          nqezTzg56: true,
        })
      );
    } else {
      parts.push(fallbackText(ch, x, y, cell, layout, mode === "sample" ? 1 : 0.35));
    }
  }
  return parts.join("\n");
}

function renderCiyuszWordBlankRow(
  wordLen: number,
  y: number,
  margin: number,
  cell: number,
  gap: number,
  layout: LayoutConfig,
  gridStroke: string
): string {
  const parts: string[] = [];
  for (let i = 0; i < wordLen; i++) {
    const x = ciyuszColX(margin, i, cell, gap);
    parts.push(ciyuszGridSvg(layout, x, y, cell, gridStroke));
  }
  return parts.join("\n");
}

function renderCiyuszWordBand(
  word: string,
  bandTopY: number,
  margin: number,
  layout: LayoutConfig,
  strokeData: Record<string, HanziStrokeData>,
  metrics: ReturnType<typeof ciyuszMetrics>
): string {
  const { gap, cols, cell, rowGap, innerW, charGap } = metrics;
  const gridStroke = layout.gridColor;
  const chars = [...word.replace(/\s/g, "")];
  const parts: string[] = [];
  let y = bandTopY;
  const step = rowStep(cell, rowGap);

  const bandContentH =
    metaRowHeight(chars.length) +
    rowStep(cell, rowGap) * (1 + Math.max(1, layout.traceRows) + Math.max(0, layout.blankRows));
  if (chars.length) {
    parts.push(
      `<rect x="${margin}" y="${bandTopY}" width="${innerW}" height="${bandContentH}" fill="none" stroke="${gridStroke}" stroke-width="0.6"/>`
    );
    parts.push(
      renderCiyuszMetaRow(
        word,
        y,
        margin,
        cell,
        gap,
        cols,
        innerW,
        rowGap,
        layout,
        strokeData,
        gridStroke
      )
    );
    y += metaRowHeight(chars.length);
  }

  parts.push(
    renderCiyuszCharRow(
      word,
      y,
      margin,
      cell,
      gap,
      cols,
      layout,
      strokeData,
      gridStroke,
      "sample"
    )
  );
  y += step;

  const traceRows = Math.max(1, layout.traceRows);
  for (let t = 0; t < traceRows; t++) {
    parts.push(
      renderCiyuszCharRow(
        word,
        y,
        margin,
        cell,
        gap,
        cols,
        layout,
        strokeData,
        gridStroke,
        "trace"
      )
    );
    y += step;
  }

  const blankRows = Math.max(0, layout.blankRows);
  for (let b = 0; b < blankRows; b++) {
    parts.push(
      renderCiyuszWordBlankRow(chars.length, y, margin, cell, gap, layout, gridStroke)
    );
    y += step;
  }

  return parts.join("\n");
}

export function buildCiyuszPage(
  layout: LayoutConfig,
  pageWords: string[],
  pageIndex: number,
  strokeData: Record<string, HanziStrokeData>,
  paperKey: keyof typeof PAPER_MM,
  title?: string
): string {
  const metrics = ciyuszMetrics(layout, paperKey, !!title);
  const { box, width, height, contentX, cell, rowGap, charGap } = metrics;
  const gridStroke = layout.gridColor;
  const fillTail = layout.fillPageTail !== false;

  const glyphSvg: string[] = [];
  if (layout.showPinyin) glyphSvg.push(svgPyfontDefs());

  let bandTopY = metrics.startY;
  for (const word of pageWords) {
    glyphSvg.push(
      renderCiyuszWordBand(word, bandTopY, contentX, layout, strokeData, metrics)
    );
    bandTopY += wordBandHeightPx(word, layout, metrics);
  }

  if (fillTail) {
    glyphSvg.push(
      fillBandPageTail(
        bandTopY - charGap * 0.5,
        contentX,
        cell,
        metrics.gap,
        layout.colsPerRow,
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
    borderHtml: renderNqezPageBorderHtml(box, width, layout.gridColor),
    titleHtml: title
      ? renderPageTitleHtml(width, box.marginT * 0.5, title)
      : undefined,
    footHtml: renderPageFootHtml(
      width,
      box.marginR,
      box.marginB,
      height,
      pageIndex
    ),
  });
}