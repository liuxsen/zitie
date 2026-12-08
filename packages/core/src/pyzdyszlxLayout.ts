import { gridLinesSvg, gridLinesSvgNqezTzg56, mmToPx, nqezPyZiSvg } from "./grid.js";
import { NQEZ_GRID_CELL_PX, NQEZ_PYG_28_H_PX, svgPyfontDefs } from "./fonts.js";
import { lookupHanziMeta } from "./hanziMeta.js";
import { gridStartY, pageContentBox, renderNqezPageBorderHtml } from "./pageBorder.js";
import { renderPageFootHtml, renderPageTitleHtml, wrapNqezPageHtml } from "./pageHtml.js";
import { paperCssPixels, PAPER_MM } from "./paper.js";
import { hanziPinyinTone, hanziPinyinToneInWord } from "./pinyin.js";
import { renderHanziStrokesLayered, type HanziStrokeData } from "./stroke.js";
import { fillBandPageTail, renderHorizontalStrokeStrip } from "./strokeBandLayout.js";
import type { LayoutConfig, PyzdContentMode } from "./types.js";

const PY_H = NQEZ_PYG_28_H_PX;
const PY_TZ_OVERLAP_PX = 1;
const ROW_IN_BLOCK_GAP_PX = 2;
/** nqez 拼音+田字列：格与格左右贴边，无列缝（与 #tzg-56 / #pyg-56 横排一致） */
const PYZDYSZLX_COL_GAP_PX = 0;
/** nqez `makehtmlbox` 词眉（部首/笔画 + 无格笔顺条） */
const PYZD_META_HEADER_H_PX = 32;
const PYZD_META_FONT_PX = 14;
const PYZD_META_LABEL_COLOR = "#999999";
const PYZD_META_STRIP_CELL_PX = 26;
const PYZD_META_STRIP_STRIDE_PX = 24;

export type PyzdWordCol = {
  ch: string;
  midPy: string;
  /** 练格列（词块内第几字），笔画临摹用 */
  colIndex: number;
  /** 词组首行自定义拼音（仅词首列） */
  topPy?: string;
  isSpacer?: boolean;
};

export type PyzdPracticeCell = { ch: string; colIndex: number };

export type PyzdLine =
  | { kind: "wordRow"; cols: PyzdWordCol[]; tracePass: number }
  | {
      kind: "charBand";
      ch: string;
      charIndex: number;
      cells: PyzdPracticeCell[];
      practiceRowCount: number;
      blankRowCount: number;
    }
  | { kind: "practice"; ch: string; charIndex: number; cells: PyzdPracticeCell[] }
  | { kind: "blank"; cols: number };

export interface PyzdParsed {
  /** 与 `words[i]` 一一对应的自定义首行拼音 */
  topPyByWord: string[];
  /** 词语成语模式：仅逗号分组 + 描红临摹，无笔画步进 */
  words: string[];
  chars: string[];
}

function splitPyGroups(line: string): string[] {
  return line
    .split(/[,，]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function pyzdContentMode(layout: LayoutConfig): PyzdContentMode {
  return layout.pyzdContentMode ?? "normal";
}

/** 普通：连续汉字；词语/成语：逗号分组，首行 `#` 与词组一一对应 */
export function parsePyzdyszlxWords(
  raw: string,
  mode: PyzdContentMode = "normal"
): PyzdParsed {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  let topPyByWord: string[] = [];
  let bodyLines = lines;
  if (lines[0]?.startsWith("#")) {
    topPyByWord = splitPyGroups(lines[0].slice(1));
    bodyLines = lines.slice(1);
  }
  const body = bodyLines.join("\n").trim();

  if (mode === "normal") {
    const chars = [...body.replace(/[,，\s]/g, "")].filter((c) => c.trim());
    return {
      topPyByWord,
      words: [],
      chars: chars.length ? chars : [" "],
    };
  }

  const wordParts = splitPyGroups(body).map((s) => s.replace(/\s/g, "")).filter(Boolean);
  const words =
    wordParts.length > 0
      ? wordParts
      : body.replace(/\s/g, "")
        ? [body.replace(/\s/g, "")]
        : [" "];
  return {
    topPyByWord,
    words,
    chars: [...words.join("")],
  };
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
  y: number,
  cell: number,
  layout: LayoutConfig,
  opacity: number
): string {
  const fill = opacity >= 0.9 ? layout.sampleColor : layout.traceColor;
  return `<text x="${x + cell / 2}" y="${y + cell * 0.72}" text-anchor="middle" font-size="${layout.fontSizePt || cell * 0.55}" font-family="${escapeXml(layout.fontFamily)}" fill="${fill}" fill-opacity="${opacity}">${escapeXml(ch)}</text>`;
}

function bandCellPx(layout: LayoutConfig, innerW: number, cols: number, gap: number): number {
  const cellAuto = (innerW - (cols - 1) * gap) / cols;
  if (layout.cellMm > 0) return mmToPx(layout.cellMm);
  if (cols === 12) return Math.min(cellAuto, NQEZ_GRID_CELL_PX);
  return cellAuto;
}

function tzgGrid(layout: LayoutConfig, x: number, y: number, cell: number, stroke: string): string {
  return layout.grid === "tian"
    ? gridLinesSvgNqezTzg56(x, y, cell, stroke)
    : gridLinesSvg(layout.grid, x, y, cell, stroke);
}

/** 词语/成语：首行自定义 + 自动拼音；普通：仅一行四线三格 */
function useDoublePyRow(layout: LayoutConfig): boolean {
  if (layout.showPyTopRow === false) return false;
  return pyzdContentMode(layout) !== "normal";
}

function pyRowCount(layout: LayoutConfig): number {
  return useDoublePyRow(layout) ? 2 : 1;
}

function tzBaseY(rowTopY: number, pyRows: number): number {
  return rowTopY + pyRows * PY_H - PY_TZ_OVERLAP_PX;
}

function renderTzColumnGlyphs(
  ch: string,
  colIndex: number,
  x: number,
  tzY: number,
  cell: number,
  layout: LayoutConfig,
  strokeEntry: HanziStrokeData | undefined,
  gridStroke: string,
  opts: { tracePass: number; phraseMode: boolean }
): string {
  const parts: string[] = [];
  parts.push(tzgGrid(layout, x, tzY, cell, gridStroke));
  const strokeCount = strokeEntry?.strokes.length ?? 0;

  if (!ch.trim()) return parts.join("\n");

  if (!strokeEntry) {
    const opacity =
      opts.phraseMode && opts.tracePass === 0 && colIndex === 0
        ? 1
        : opts.phraseMode
          ? 0.35
          : colIndex === 0
            ? 1
            : 0.35;
    parts.push(fallbackText(ch, x, tzY, cell, layout, opacity));
    return parts.join("\n");
  }

  if (!opts.phraseMode && layout.showStrokeOrder) {
    if (colIndex === 0) {
      parts.push(
        renderHanziStrokesLayered(strokeEntry, x, tzY, cell, strokeCount, {
          priorFill: layout.sampleColor,
          priorOpacity: 1,
          lastFill: layout.sampleColor,
          lastOpacity: 1,
          uniform: true,
        })
      );
    } else if (colIndex <= strokeCount) {
      parts.push(
        renderHanziStrokesLayered(strokeEntry, x, tzY, cell, colIndex, {
          priorFill: layout.traceColor,
          priorOpacity: 1,
          lastFill: layout.strokeHighlightColor,
          lastOpacity: 1,
        })
      );
    } else {
      parts.push(
        renderHanziStrokesLayered(strokeEntry, x, tzY, cell, strokeCount, {
          priorFill: layout.traceColor,
          priorOpacity: 0.35,
          lastFill: layout.traceColor,
          lastOpacity: 0.35,
          uniform: true,
        })
      );
    }
    return parts.join("\n");
  }

  const sample = opts.tracePass === 0 && colIndex === 0;
  const fill = sample ? layout.sampleColor : layout.traceColor;
  const opacity = sample ? 1 : 0.35;
  parts.push(
    renderHanziStrokesLayered(strokeEntry, x, tzY, cell, strokeCount, {
      priorFill: fill,
      priorOpacity: opacity,
      lastFill: fill,
      lastOpacity: opacity,
      uniform: true,
    })
  );
  return parts.join("\n");
}

/** 单列：可选首行自定义拼音 + 自动拼音 + 田字格 */
export function renderPyTzColumn(
  ch: string,
  colIndex: number,
  x: number,
  rowTopY: number,
  cell: number,
  layout: LayoutConfig,
  strokeEntry: HanziStrokeData | undefined,
  gridStroke: string,
  blank: boolean,
  opts?: {
    topPy?: string;
    midPy?: string;
    topPyByCol?: string[];
    tracePass?: number;
    phraseMode?: boolean;
  }
): string {
  const topPyByCol = opts?.topPyByCol ?? [];
  const pyRows = pyRowCount(layout);
  const parts: string[] = [];
  const tzY = tzBaseY(rowTopY, pyRows);

  if (pyRows >= 2 && layout.showPinyin) {
    const topLabel = blank ? "" : (opts?.topPy ?? "");
    parts.push(
      nqezPyZiSvg(x, rowTopY, cell, PY_H, gridStroke, layout.sampleColor, escapeXml(topLabel))
    );
    const midY = rowTopY + PY_H;
    const midLabel =
      blank ? "" : (opts?.midPy ?? (layout.showPinyin ? hanziPinyinTone(ch) : ""));
    if (midLabel || !blank) {
      parts.push(
        nqezPyZiSvg(x, midY, cell, PY_H, gridStroke, layout.sampleColor, escapeXml(midLabel))
      );
    } else {
      parts.push(nqezPyZiSvg(x, midY, cell, PY_H, gridStroke, layout.sampleColor, ""));
    }
  } else if (layout.showPinyin) {
    const label = blank
      ? ""
      : (opts?.topPy || opts?.midPy || (layout.showPinyin ? hanziPinyinTone(ch) : ""));
    if (label || !blank) {
      parts.push(
        nqezPyZiSvg(x, rowTopY, cell, PY_H, gridStroke, layout.sampleColor, escapeXml(label))
      );
    }
  }

  if (!blank) {
    parts.push(
      renderTzColumnGlyphs(ch, colIndex, x, tzY, cell, layout, strokeEntry, gridStroke, {
        tracePass: opts?.tracePass ?? 0,
        phraseMode: opts?.phraseMode ?? pyzdContentMode(layout) !== "normal",
      })
    );
  } else {
    parts.push(tzgGrid(layout, x, tzY, cell, gridStroke));
  }
  return parts.join("\n");
}

function buildWordRowCols(
  words: string[],
  topPyByWord: string[],
  layout: LayoutConfig
): PyzdWordCol[] {
  const spacerGap = pyzdContentMode(layout) === "idiom" ? 2 : 1;
  const cols: PyzdWordCol[] = [];
  for (let wi = 0; wi < words.length; wi++) {
    const word = words[wi]!;
    const chars = [...word.replace(/\s/g, "")];
    const pinyin = hanziPinyinToneInWord(word);
    const wordTopPy = topPyByWord[wi] ?? "";
    for (let i = 0; i < chars.length; i++) {
      cols.push({
        ch: chars[i]!,
        midPy: pinyin[i] ?? "",
        colIndex: i,
        topPy: i === 0 && wordTopPy ? wordTopPy : undefined,
      });
    }
    if (wi < words.length - 1) {
      for (let s = 0; s < spacerGap; s++) {
        cols.push({ ch: " ", midPy: "", colIndex: 0, isSpacer: true });
      }
    }
  }
  return cols;
}

function charPracticeCells(ch: string, cols: number): PyzdPracticeCell[] {
  return Array.from({ length: cols }, (_, i) => ({ ch, colIndex: i }));
}

/** 按模式展开练格行 */
export function layoutPyzdyszlxLines(parsed: PyzdParsed, layout: LayoutConfig): PyzdLine[] {
  const cols = layout.colsPerRow;
  const mode = pyzdContentMode(layout);
  const blankRows = Math.max(0, layout.blankRows);
  const lines: PyzdLine[] = [];

  if (mode === "normal") {
    const inline = layout.pyCharBreak === "inline";
    const traceRows = layout.showStrokeOrder
      ? 0
      : Math.max(0, layout.traceRows);
    let current: PyzdPracticeCell[] = [];

    const flushPractice = (charIndex: number, ch: string) => {
      if (current.length === 0) return;
      lines.push({ kind: "practice", ch, charIndex, cells: [...current] });
      current = [];
    };

    for (let ci = 0; ci < parsed.chars.length; ci++) {
      const ch = parsed.chars[ci]!;
      const block = charPracticeCells(ch, cols);
      if (!inline) {
        const practiceRowCount = layout.showStrokeOrder
          ? 1
          : Math.max(1, traceRows);
        lines.push({
          kind: "charBand",
          ch,
          charIndex: ci,
          cells: block,
          practiceRowCount,
          blankRowCount: blankRows,
        });
      } else {
        for (const cell of block) {
          if (current.length >= cols) {
            flushPractice(ci, ch);
          }
          current.push(cell);
        }
      }
    }
    if (current.length) {
      const ch = current[0]?.ch ?? " ";
      lines.push({ kind: "practice", ch, charIndex: 0, cells: current });
    }
    return lines;
  }

  const traceRows = Math.max(0, layout.traceRows);
  const wordCols = buildWordRowCols(parsed.words, parsed.topPyByWord, layout);
  lines.push({ kind: "wordRow", cols: wordCols, tracePass: 0 });
  for (let t = 0; t < traceRows; t++) {
    lines.push({ kind: "wordRow", cols: wordCols, tracePass: t + 1 });
  }
  for (let b = 0; b < blankRows; b++) {
    lines.push({ kind: "blank", cols });
  }
  return lines;
}

function lineHeightPx(cell: number, rowGap: number, pyRows: number): number {
  return pyRows * PY_H + cell - PY_TZ_OVERLAP_PX + rowGap;
}

function bandOuterWidth(cols: number, cell: number, gap: number): number {
  return cols * cell + Math.max(0, cols - 1) * gap;
}

function pyzdLineStridePx(
  line: PyzdLine,
  cell: number,
  rowGap: number,
  pyRows: number
): number {
  const lh = lineHeightPx(cell, rowGap, pyRows);
  if (line.kind === "charBand") {
    const headerH = PYZD_META_HEADER_H_PX;
    return headerH + (line.practiceRowCount + line.blankRowCount) * lh;
  }
  return lh;
}

/** 词眉：部首、笔画 + 横条笔顺（对标 `pyzdyszlx.js` → `makehtmlbox` + `wuGebs`） */
function renderPyzdMetaHeader(
  ch: string,
  y: number,
  margin: number,
  bandW: number,
  layout: LayoutConfig,
  strokeEntry: HanziStrokeData | undefined,
  gridStroke: string
): string {
  const parts: string[] = [];
  const meta = lookupHanziMeta(ch);
  const strokeCount = strokeEntry?.strokes.length ?? 0;
  const baselineY = y + PYZD_META_HEADER_H_PX / 2 + 5;
  let textX = margin + 5;

  parts.push(
    `<text x="${textX}" y="${baselineY}" font-size="${PYZD_META_FONT_PX}" fill="${PYZD_META_LABEL_COLOR}" font-family="${escapeXml(layout.fontFamily)}">部首:</text>`
  );
  textX += 40;
  parts.push(
    `<text x="${textX}" y="${baselineY}" font-size="${PYZD_META_FONT_PX}" fill="${layout.sampleColor}" font-family="${escapeXml(layout.fontFamily)}">${escapeXml(meta?.radical ?? "—")}</text>`
  );
  textX += 44;
  parts.push(
    `<text x="${textX}" y="${baselineY}" font-size="${PYZD_META_FONT_PX}" fill="${PYZD_META_LABEL_COLOR}" font-family="${escapeXml(layout.fontFamily)}">笔画:</text>`
  );
  textX += 40;
  parts.push(
    `<text x="${textX}" y="${baselineY}" font-size="${PYZD_META_FONT_PX}" fill="${layout.sampleColor}" font-family="${escapeXml(layout.fontFamily)}">${strokeCount || "—"}</text>`
  );

  if (layout.showStrokeOrder && strokeEntry) {
    const stripX = textX + 16;
    const stripMaxW = Math.max(40, bandW - (stripX - margin) - 4);
    let cellStride = PYZD_META_STRIP_STRIDE_PX;
    let stepPx = PYZD_META_STRIP_CELL_PX;
    const n = strokeEntry.strokes.length;
    if (n > 0 && n * cellStride > stripMaxW) {
      cellStride = Math.max(18, Math.floor(stripMaxW / n));
      stepPx = Math.min(PYZD_META_STRIP_CELL_PX, cellStride + 2);
    }
    parts.push(
      renderHorizontalStrokeStrip(strokeEntry, stripX, y, layout, stripMaxW, {
        stepPx,
        cellStridePx: cellStride,
        rowBandPx: PYZD_META_HEADER_H_PX,
        nqezStrip26Cell: true,
      })
    );
  }

  return parts.join("\n");
}

export function paginatePyzdyszlxLines(
  lines: PyzdLine[],
  layout: LayoutConfig,
  paperKey: keyof typeof PAPER_MM,
  topPyByCol: string[],
  hasTitle?: boolean
): PyzdLine[][] {
  if (lines.length === 0) {
    return [
      [
        {
          kind: "wordRow",
          cols: [{ ch: " ", midPy: "", colIndex: 0 }],
          tracePass: 0,
        },
      ],
    ];
  }

  const { width, height } = paperCssPixels(paperKey);
  const box = pageContentBox(layout, width, height);
  const cols = layout.colsPerRow;
  const gap = PYZDYSZLX_COL_GAP_PX;
  const cell = bandCellPx(layout, box.innerW, cols, gap);
  const rowGap = ROW_IN_BLOCK_GAP_PX;
  const pyRows = pyRowCount(layout);
  const startY = gridStartY(box, hasTitle ? 4 : 0);
  const bottomY = box.frameBottomY;
  const usable = bottomY - startY;

  const pages: PyzdLine[][] = [];
  let page: PyzdLine[] = [];
  let used = 0;

  for (const line of lines) {
    const stride = pyzdLineStridePx(line, cell, rowGap, pyRows);
    if (used + stride > usable && page.length > 0) {
      pages.push(page);
      page = [];
      used = 0;
    }
    page.push(line);
    used += stride;
  }
  if (page.length) pages.push(page);
  return pages;
}

function renderPracticeLine(
  line: Extract<PyzdLine, { kind: "practice" }>,
  y: number,
  margin: number,
  cell: number,
  gap: number,
  cols: number,
  layout: LayoutConfig,
  strokeData: Record<string, HanziStrokeData>,
  gridStroke: string,
  topPyByWord: string[]
): string {
  const parts: string[] = [];
  const customTop = topPyByWord[line.charIndex] ?? "";
  for (let i = 0; i < line.cells.length; i++) {
    const { ch, colIndex } = line.cells[i]!;
    const x = margin + i * (cell + gap);
    const strokeEntry = strokeData[ch];
    parts.push(
      renderPyTzColumn(ch, colIndex, x, y, cell, layout, strokeEntry, gridStroke, false, {
        topPy: i === 0 ? customTop : "",
        tracePass: 0,
        phraseMode: false,
      })
    );
  }
  for (let i = line.cells.length; i < cols; i++) {
    const x = margin + i * (cell + gap);
    parts.push(
      renderPyTzColumn(" ", 0, x, y, cell, layout, undefined, gridStroke, true, {
        topPy: "",
      })
    );
  }
  return parts.join("\n");
}

function renderCharBandLine(
  line: Extract<PyzdLine, { kind: "charBand" }>,
  y: number,
  margin: number,
  cell: number,
  gap: number,
  cols: number,
  layout: LayoutConfig,
  strokeData: Record<string, HanziStrokeData>,
  gridStroke: string,
  topPyByWord: string[]
): string {
  const pyRows = pyRowCount(layout);
  const rowGap = ROW_IN_BLOCK_GAP_PX;
  const lh = lineHeightPx(cell, rowGap, pyRows);
  const bandW = bandOuterWidth(cols, cell, gap);
  const headerH = PYZD_META_HEADER_H_PX;
  const blockH = headerH + (line.practiceRowCount + line.blankRowCount) * lh;
  const strokeEntry = strokeData[line.ch];

  const parts: string[] = [];
  parts.push(
    `<rect x="${margin}" y="${y}" width="${bandW}" height="${blockH}" fill="none" stroke="${gridStroke}" stroke-width="1"/>`
  );
  parts.push(`<line x1="${margin}" y1="${y + headerH}" x2="${margin + bandW}" y2="${y + headerH}" stroke="${gridStroke}" stroke-width="1"/>`);
  parts.push(renderPyzdMetaHeader(line.ch, y, margin, bandW, layout, strokeEntry, gridStroke));

  let rowY = y + headerH;
  const practice: Extract<PyzdLine, { kind: "practice" }> = {
    kind: "practice",
    ch: line.ch,
    charIndex: line.charIndex,
    cells: line.cells,
  };
  for (let t = 0; t < line.practiceRowCount; t++) {
    parts.push(
      renderPracticeLine(practice, rowY, margin, cell, gap, cols, layout, strokeData, gridStroke, topPyByWord)
    );
    rowY += lh;
  }
  for (let b = 0; b < line.blankRowCount; b++) {
    parts.push(renderBlankLine(rowY, margin, cell, gap, cols, layout, gridStroke));
    rowY += lh;
  }
  return parts.join("\n");
}

function renderWordRowLine(
  line: Extract<PyzdLine, { kind: "wordRow" }>,
  y: number,
  margin: number,
  cell: number,
  gap: number,
  cols: number,
  layout: LayoutConfig,
  strokeData: Record<string, HanziStrokeData>,
  gridStroke: string
): string {
  const parts: string[] = [];
  for (let i = 0; i < cols; i++) {
    const x = margin + i * (cell + gap);
    const col = line.cols[i];
    if (!col || !col.ch.trim() || col.isSpacer) {
      parts.push(
        renderPyTzColumn(" ", 0, x, y, cell, layout, undefined, gridStroke, true, {
          topPy: "",
        })
      );
      continue;
    }
    const strokeEntry = strokeData[col.ch];
    const showTopPy = line.tracePass === 0;
    parts.push(
      renderPyTzColumn(col.ch, col.colIndex, x, y, cell, layout, strokeEntry, gridStroke, false, {
        topPy: showTopPy ? (col.topPy ?? "") : "",
        midPy: col.midPy,
        tracePass: line.tracePass,
        phraseMode: true,
      })
    );
  }
  return parts.join("\n");
}

function renderBlankLine(
  y: number,
  margin: number,
  cell: number,
  gap: number,
  cols: number,
  layout: LayoutConfig,
  gridStroke: string
): string {
  const parts: string[] = [];
  for (let i = 0; i < cols; i++) {
    const x = margin + i * (cell + gap);
    parts.push(
      renderPyTzColumn(" ", 0, x, y, cell, layout, undefined, gridStroke, true, {
        topPy: "",
      })
    );
  }
  return parts.join("\n");
}

export function buildPyzdyszlxPage(
  layout: LayoutConfig,
  pageLines: PyzdLine[],
  pageIndex: number,
  strokeData: Record<string, HanziStrokeData>,
  paperKey: keyof typeof PAPER_MM,
  _topPyByWord: string[],
  title?: string
): string {
  const { width, height } = paperCssPixels(paperKey);
  const box = pageContentBox(layout, width, height);
  const cols = layout.colsPerRow;
  const gap = PYZDYSZLX_COL_GAP_PX;
  const cell = bandCellPx(layout, box.innerW, cols, gap);
  const rowGap = ROW_IN_BLOCK_GAP_PX;
  const pyRows = pyRowCount(layout);
  const gridStroke = layout.gridColor;
  const margin = box.contentX;
  const startY = gridStartY(box, title ? 4 : 0);

  const parts: string[] = [svgPyfontDefs()];
  let y = startY;
  for (const line of pageLines) {
    if (line.kind === "charBand") {
      parts.push(
        renderCharBandLine(
          line,
          y,
          margin,
          cell,
          gap,
          cols,
          layout,
          strokeData,
          gridStroke,
          _topPyByWord
        )
      );
      y += pyzdLineStridePx(line, cell, rowGap, pyRows);
    } else if (line.kind === "practice") {
      parts.push(
        renderPracticeLine(
          line,
          y,
          margin,
          cell,
          gap,
          cols,
          layout,
          strokeData,
          gridStroke,
          _topPyByWord
        )
      );
      y += lineHeightPx(cell, rowGap, pyRows);
    } else if (line.kind === "wordRow") {
      parts.push(
        renderWordRowLine(
          line,
          y,
          margin,
          cell,
          gap,
          cols,
          layout,
          strokeData,
          gridStroke
        )
      );
      y += lineHeightPx(cell, rowGap, pyRows);
    } else {
      parts.push(renderBlankLine(y, margin, cell, gap, cols, layout, gridStroke));
      y += lineHeightPx(cell, rowGap, pyRows);
    }
  }

  const fillTail = layout.fillPageTail !== false;
  if (fillTail) {
    parts.push(
      fillBandPageTail(
        y - rowGap,
        margin,
        cell,
        gap,
        cols,
        layout,
        gridStroke,
        box.frameBottomY,
        rowGap + pyRows * PY_H
      )
    );
  }

  return wrapNqezPageHtml({
    width,
    height,
    bodySvgInner: parts.join("\n"),
    borderHtml: renderNqezPageBorderHtml(box, width, layout.gridColor),
    titleHtml: title ? renderPageTitleHtml(width, box.marginT * 0.5, title) : undefined,
    footHtml: renderPageFootHtml(width, box.marginR, box.marginB, height, pageIndex),
  });
}

export function paginatePyzdyszlxChars(
  parsed: PyzdParsed,
  layout: LayoutConfig,
  paperKey: keyof typeof PAPER_MM,
  hasTitle?: boolean
): PyzdLine[][] {
  const lines = layoutPyzdyszlxLines(parsed, layout);
  return paginatePyzdyszlxLines(lines, layout, paperKey, parsed.topPyByWord, hasTitle);
}