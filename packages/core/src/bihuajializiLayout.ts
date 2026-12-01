import { gridLinesSvg, mmToPx } from "./grid.js";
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
import {
  bandHeightPx,
  fillBandPageTail,
  renderGeziCharBand,
} from "./strokeBandLayout.js";
import type { LayoutConfig } from "./types.js";

/** nqez 图形笔画 → 从例字中取 1-based 笔画序号（可渐进补全） */
const STROKE_EXEMPLARS: Record<string, { from: string; strokeIndex: number }> = {
  提: { from: "刁", strokeIndex: 2 },
  戈钩: { from: "戈", strokeIndex: 4 },
  横钩: { from: "买", strokeIndex: 5 },
  竖钩: { from: "水", strokeIndex: 5 },
  卧钩: { from: "心", strokeIndex: 2 },
  弯钩: { from: "猫", strokeIndex: 4 },
  斜钩: { from: "戈", strokeIndex: 4 },
};

export interface BihuajializiSegment {
  strokeLabel: string;
  chars: string[];
}

export interface BihuajializiItem {
  type: "stroke";
  label: string;
}

export interface BihuajializiCharItem {
  type: "char";
  ch: string;
}

export type BihuajializiPageItem = BihuajializiItem | BihuajializiCharItem;

/** 解析「（笔画提）刁习（戈钩）戈成」；括号内可含或省略「笔画」前缀 */
const SEGMENT_RE = /（(?:笔画)?([^）]+)）([^（]*)/g;

/** 解析带笔画标记的例字输入 */
export function parseBihuajializiWords(words: string): BihuajializiSegment[] {
  const text = words.trim();
  if (!text) return [];

  const segments: BihuajializiSegment[] = [];
  let matched = false;
  for (const m of text.matchAll(SEGMENT_RE)) {
    matched = true;
    const strokeLabel = m[1]!.trim();
    const chars = [...m[2]!.replace(/\s/g, "")].filter((c) => c !== " ");
    if (strokeLabel || chars.length) {
      segments.push({ strokeLabel, chars });
    }
  }

  if (!matched) {
    const chars = [...text.replace(/\s/g, "")];
    if (chars.length) segments.push({ strokeLabel: "", chars });
  }
  return segments;
}

export function expandBihuajializiItems(segments: BihuajializiSegment[]): BihuajializiPageItem[] {
  const items: BihuajializiPageItem[] = [];
  for (const seg of segments) {
    if (seg.strokeLabel) items.push({ type: "stroke", label: seg.strokeLabel });
    for (const ch of seg.chars) items.push({ type: "char", ch });
  }
  return items.length ? items : [{ type: "char", ch: " " }];
}

/** 笔画数据需加载的汉字：例字 + 笔画来源字 */
export function bihuajializiStrokeChars(segments: BihuajializiSegment[]): string[] {
  const set = new Set<string>();
  for (const seg of segments) {
    for (const ch of seg.chars) set.add(ch);
    const ex = STROKE_EXEMPLARS[seg.strokeLabel];
    if (ex) set.add(ex.from);
  }
  return [...set];
}

export function extractSingleStroke(
  data: HanziStrokeData,
  strokeIndex: number
): HanziStrokeData | undefined {
  const i = strokeIndex - 1;
  if (i < 0 || i >= data.strokes.length) return undefined;
  return {
    strokes: [data.strokes[i]!],
    medians: data.medians[i] ? [data.medians[i]!] : [],
  };
}

function strokeGraphicForLabel(
  label: string,
  strokeData: Record<string, HanziStrokeData>
): HanziStrokeData | undefined {
  const ex = STROKE_EXEMPLARS[label];
  if (ex && strokeData[ex.from]) {
    return extractSingleStroke(strokeData[ex.from]!, ex.strokeIndex);
  }
  return undefined;
}

function renderStrokePracticeBand(
  label: string,
  bandTopY: number,
  margin: number,
  cell: number,
  gap: number,
  cols: number,
  layout: LayoutConfig,
  strokeEntry: HanziStrokeData | undefined,
  gridStroke: string
): string {
  const parts: string[] = [];
  for (let col = 0; col < cols; col++) {
    const x = margin + col * (cell + gap);
    parts.push(gridLinesSvg(layout.grid, x, bandTopY, cell, gridStroke));

    if (strokeEntry) {
      let fill = layout.traceColor;
      let opacity = 0.35;
      if (col === 0) {
        fill = layout.sampleColor;
        opacity = 1;
      } else if (col === 1) {
        fill = layout.strokeHighlightColor;
        opacity = 1;
      }
      parts.push(
        renderHanziStrokesSvg(strokeEntry, x, bandTopY, cell, {
          fill,
          opacity,
        })
      );
    } else if (col === 0 && label) {
      parts.push(
        `<text x="${x + cell / 2}" y="${bandTopY + cell * 0.72}" text-anchor="middle" font-size="${cell * 0.45}" font-family="${escapeXml(layout.fontFamily)}" fill="${layout.sampleColor}">${escapeXml(label)}</text>`
      );
    }
  }
  return parts.join("\n");
}

function bihuajializiMetrics(
  layout: LayoutConfig,
  paperKey: keyof typeof PAPER_MM,
  hasTitle?: boolean,
  headContent?: string
) {
  const { width, height } = paperCssPixels(paperKey);
  const gap = bandGap(layout);
  const cols = layout.colsPerRow;
  const headSlots = parseNqezHeadSlots(headContent);
  const box = pageContentBox(layout, width, height, {
    headReservePx: headReservePxForContent(headContent),
  });
  const bandMetrics = bandHeightPx(layout, box.innerW, cols, gap);
  const extraMm = hasTitle ? 8 : 0;
  const startY = gridStartY(box, extraMm);
  const bottomY = box.frameBottomY;
  const strokeBandH = bandMetrics.cell + bandMetrics.charGap;
  const charBandH = bandMetrics.contentH + bandMetrics.charGap;
  return {
    box,
    width,
    height,
    gap,
    cols,
    contentX: box.contentX,
    startY,
    bottomY,
    headSlots,
    ...bandMetrics,
    strokeBandH,
    charBandH,
  };
}

function bandGap(layout: LayoutConfig): number {
  return mmToPx(0.8);
}

function itemHeight(
  item: BihuajializiPageItem,
  metrics: ReturnType<typeof bihuajializiMetrics>
): number {
  return item.type === "stroke" ? metrics.strokeBandH : metrics.charBandH;
}

export function paginateBihuajializiItems(
  items: BihuajializiPageItem[],
  layout: LayoutConfig,
  paperKey: keyof typeof PAPER_MM,
  hasTitle?: boolean,
  headContent?: string
): BihuajializiPageItem[][] {
  if (!items.length) return [[{ type: "char", ch: " " }]];

  const metrics = bihuajializiMetrics(layout, paperKey, hasTitle, headContent);
  const pages: BihuajializiPageItem[][] = [];
  let page: BihuajializiPageItem[] = [];
  let cursorY = metrics.startY;

  for (const item of items) {
    const h = itemHeight(item, metrics);
    if (cursorY + h - (item.type === "stroke" ? metrics.charGap : 0) > metrics.bottomY && page.length > 0) {
      pages.push(page);
      page = [];
      cursorY = metrics.startY;
    }
    page.push(item);
    cursorY += h;
  }
  if (page.length) pages.push(page);
  return pages;
}

export function buildBihuajializiPage(
  layout: LayoutConfig,
  pageItems: BihuajializiPageItem[],
  pageIndex: number,
  strokeData: Record<string, HanziStrokeData>,
  paperKey: keyof typeof PAPER_MM,
  title?: string,
  headContent?: string
): string {
  const metrics = bihuajializiMetrics(layout, paperKey, !!title, headContent);
  const {
    box,
    width,
    height,
    cell,
    gap,
    cols,
    contentX,
    traceRows,
    blankRows,
    rowGap,
    charGap,
    headSlots,
    startY,
  } = metrics;
  const gridStroke = layout.gridColor;
  const fillTail = layout.fillPageTail !== false;

  const glyphSvg: string[] = [];

  let bandTopY = startY;
  for (const item of pageItems) {
    if (item.type === "stroke") {
      const strokeEntry = strokeGraphicForLabel(item.label, strokeData);
      glyphSvg.push(
        renderStrokePracticeBand(
          item.label,
          bandTopY,
          contentX,
          cell,
          gap,
          cols,
          layout,
          strokeEntry,
          gridStroke
        )
      );
      bandTopY += metrics.strokeBandH;
    } else {
      glyphSvg.push(
        renderGeziCharBand(
          item.ch,
          bandTopY,
          contentX,
          cell,
          gap,
          cols,
          layout,
          strokeData[item.ch],
          gridStroke,
          traceRows,
          blankRows,
          rowGap
        )
      );
      bandTopY += metrics.charBandH;
    }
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
      ? renderNqezPageHeadHtml(box, width, layout.gridColor, headSlots)
      : undefined,
    borderHtml: renderNqezPageBorderHtml(box, width, layout.gridColor),
    titleHtml: title
      ? renderPageTitleHtml(
          width,
          box.marginT + 22,
          title,
          layout.gridColor,
          15
        )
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

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}