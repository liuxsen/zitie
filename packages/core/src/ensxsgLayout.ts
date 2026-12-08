import { mmToPx } from "./grid.js";
import { parseNqezHeadSlots, renderNqezPageHeadHtml } from "./pageHead.js";
import {
  gridStartY,
  headReservePxForContent,
  pageContentBox,
  renderNqezPageBorderHtml,
  strokeBandContentBottomY,
} from "./pageBorder.js";
import {
  renderPageFootHtml,
  renderPageTitleHtml,
  wrapNqezPageHtml,
} from "./pageHtml.js";
import { nqezEnglishFontFamily, resolveNqezEnglishFont } from "./nqezEnglishFonts.js";
import { paperCssPixels, PAPER_MM } from "./paper.js";
import type { LayoutConfig } from "./types.js";

export interface EnsxsgLine {
  english: string;
  chinese?: string;
}

const CN_SPLIT = /[\u4E00-\u9FFF\u3400-\u4DBF　（《〖【『「〈|]/;
const HGLRNJ_PX = 10;
const XTCX = 2;
const NXTCX = 0.5;
const CN_NOTE_FONT_PX = 18;
const CN_NOTE_EXTRA_PX = 4;

/** 对标 nqez `ensxsg.js` 行尾中文提取 */
export function parseEnsxsgLines(words: string): EnsxsgLine[] {
  const raw = words.replace(/\r\n/g, "\n").trim();
  if (!raw) return [{ english: " " }];
  return raw.split("\n").map((line) => {
    const t = line.trim();
    if (!t || t === "@@") return { english: " " };
    const idx = t.search(CN_SPLIT);
    if (idx < 0) return { english: t };
    const english = t.slice(0, idx).trimEnd();
    const chinese = t.slice(idx).replace(/\u3000/g, "").trim();
    return { english: english || " ", chinese: chinese || undefined };
  });
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** nqez `engezi.js` → `enGeZi`：顶底粗线、中线/基线细线（`fgxxx:solid`，无左右内缩） */
export function enFourLineGridSvg(
  widthPx: number,
  gridHeightPx: number,
  opts: {
    gridColor: string;
    baselineColor: string;
    outerStroke?: number;
    midStroke?: number;
  }
): string {
  const xtcx = opts.outerStroke ?? XTCX;
  const nxtcx = opts.midStroke ?? NXTCX;
  const h = gridHeightPx;
  const totalH = h + 2 * xtcx;
  const y1 = Math.round((h / 3) * 100) / 100;
  const y2 = Math.round(((2 * h) / 3) * 100) / 100;
  const w = widthPx;
  const gc = opts.gridColor;
  const jx = opts.baselineColor;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${totalH}" viewBox="0 0 ${w} ${totalH}" style="position:absolute;left:0;top:0;display:block">`,
    `<path d="M0 ${xtcx / 2} H${w} M0 ${totalH - xtcx / 2} H${w}" stroke="${gc}" stroke-width="${xtcx}" fill="none"/>`,
    `<path d="M0 ${y1} H${w}" stroke="${gc}" stroke-width="${nxtcx}" fill="none"/>`,
    `<path d="M0 ${y2} H${w}" stroke="${jx}" stroke-width="${nxtcx}" fill="none"/>`,
    `</svg>`,
  ].join("");
}

function ensxsgMetrics(
  layout: LayoutConfig,
  paperKey: keyof typeof PAPER_MM,
  hasTitle: boolean,
  headContent?: string
) {
  const { width, height } = paperCssPixels(paperKey);
  const headReserve = headReservePxForContent(headContent);
  const box = pageContentBox(layout, width, height, { headReservePx: headReserve });
  const startY = gridStartY(box, hasTitle ? 6 : 0);
  const bottomY = strokeBandContentBottomY(box);
  const contentH = bottomY - startY;
  return {
    width,
    height,
    box,
    marginR: box.marginR,
    marginB: box.marginB,
    contentX: box.contentX,
    innerW: box.innerW,
    startY,
    contentH,
    hglrnj: HGLRNJ_PX,
  };
}

function englishFontSizePx(
  gridMm: number,
  fontFile: string | undefined,
  scalePct = 100
): number {
  const gz = mmToPx(gridMm);
  const { sizeRatio } = resolveNqezEnglishFont(fontFile);
  return Math.round((gz / 3) * sizeRatio * (scalePct / 100) * 100) / 100;
}

function rowBandHeightPx(gridMm: number): number {
  const gz = mmToPx(gridMm);
  return gz + 2 * XTCX;
}

/** nqez `mkhtml` → `margin:${h}px 0`，`h = round(gzSize/3*10)/10 + xtcx` */
function textBandMarginPx(gridMm: number): number {
  const gz = mmToPx(gridMm);
  return Math.round((gz / 3) * 10) / 10 + XTCX;
}

function textBandInnerHeightPx(bandH: number): number {
  return Math.round((bandH / 3) * 10) / 10;
}

function englishFontStack(layout: LayoutConfig): string {
  return layout.fontFamily?.includes("nqez-en-")
    ? layout.fontFamily
    : nqezEnglishFontFamily(layout.englishFontFile);
}

/** nqez `engezi.js` → `enptop`（同行 inline-block 垂直微调） */
function englishEnpTopPx(gridMm: number, fontFile: string | undefined): number {
  const gz = mmToPx(gridMm);
  const { topDivisor } = resolveNqezEnglishFont(fontFile);
  return Math.round((-gz / topDivisor) * 100) / 100;
}

/** 相邻四线格共用顶/底粗线，避免叠成「双线」 */
function withBandJoinTop(html: string, joinTop: boolean): string {
  if (!joinTop) return html;
  return html.replace(
    "<div style=\"position:relative;",
    `<div style="position:relative;margin-top:-${XTCX}px;`
  );
}

function bandStackStepPx(bandH: number, joinTop: boolean): number {
  return joinTop ? bandH - XTCX : bandH;
}

function renderEnglishBandShell(
  widthPx: number,
  gridMm: number,
  layout: LayoutConfig,
  innerHtml: string,
  joinTop = false
): string {
  const bandH = rowBandHeightPx(gridMm);
  const marginV = textBandMarginPx(gridMm);
  const textH = textBandInnerHeightPx(bandH);
  const gridSvg = enFourLineGridSvg(widthPx, mmToPx(gridMm), {
    gridColor: layout.gridColor,
    baselineColor: layout.strokeHighlightColor || "#ff3d00",
  });
  const html = [
    `<div style="position:relative;text-align:left;overflow:hidden;width:${widthPx}px;height:${bandH}px;">`,
    gridSvg,
    `<div style="line-height:1;white-space:nowrap;padding:0 ${HGLRNJ_PX}px;height:${textH}px;margin:${marginV}px 0">`,
    innerHtml,
    `</div></div>`,
  ].join("");
  return withBandJoinTop(html, joinTop);
}

function renderEnglishBlankBand(
  widthPx: number,
  gridMm: number,
  layout: LayoutConfig,
  joinTop = false
): string {
  return renderEnglishBandShell(widthPx, gridMm, layout, "", joinTop);
}

/**
 * nqez `ensxsg.js` → `makezitie` / `x()`：样字 + `mzcs` 遍描字在同一四线格内横向排列（`cgjj` 词间距）。
 */
function renderEnglishPracticeBand(
  english: string,
  widthPx: number,
  gridMm: number,
  layout: LayoutConfig,
  traceCount: number
): string {
  const fs = englishFontSizePx(gridMm, layout.englishFontFile, layout.mathFontScale ?? 100);
  const font = escapeXml(englishFontStack(layout));
  const enptop = englishEnpTopPx(gridMm, layout.englishFontFile);
  const wordGapPx = mmToPx(10);
  const esc = escapeXml(english);
  const base =
    `display:inline-block;white-space:nowrap;position:relative;top:${enptop}px;font-size:${fs}px;font-family:${font};line-height:1`;
  const parts: string[] = [
    `<div style="${base};color:${layout.sampleColor}">${esc}</div>`,
  ];
  for (let i = 0; i < traceCount; i++) {
    parts.push(
      `<div style="${base};padding-left:${wordGapPx}px;color:${layout.traceColor}">${esc}</div>`
    );
  }
  return renderEnglishBandShell(widthPx, gridMm, layout, parts.join(""), false);
}

function renderCnNoteHtml(text: string, widthPx: number): string {
  const esc = escapeXml(text);
  return `<div class="kaiti moretext-sxsg" style="box-sizing:border-box;line-height:1;white-space:pre-wrap;width:${widthPx}px;padding:2px ${HGLRNJ_PX}px;font-size:${CN_NOTE_FONT_PX}px;text-align:left;color:#333">${esc}</div>`;
}

export type EnsxsgSegment =
  | { type: "band" }
  | { type: "cn" }
  | { type: "gap" };

export interface EnsxsgBlock {
  line: EnsxsgLine;
  segments: EnsxsgSegment[];
  heightPx: number;
}

function blockEndsJoinable(segments: EnsxsgSegment[]): boolean {
  for (let i = segments.length - 1; i >= 0; i--) {
    const seg = segments[i];
    if (seg.type === "gap") return false;
    if (seg.type === "cn") return false;
    if (seg.type === "band") return true;
  }
  return false;
}

function measureEnsxsgSegments(
  segments: EnsxsgSegment[],
  gridMm: number,
  joinLeadingBand: boolean,
  blockGapPx: number
): number {
  const bandH = rowBandHeightPx(gridMm);
  const cnNoteH = CN_NOTE_FONT_PX + CN_NOTE_EXTRA_PX;
  let join = joinLeadingBand;
  let h = 0;
  for (const seg of segments) {
    if (seg.type === "band") {
      h += bandStackStepPx(bandH, join);
      join = true;
    } else if (seg.type === "cn") {
      h += cnNoteH;
      join = false;
    } else if (seg.type === "gap") {
      h += blockGapPx;
      join = false;
    }
  }
  return h;
}

function gridMmFromLayout(layout: LayoutConfig): number {
  return layout.cellMm > 0 ? layout.cellMm : 12;
}

function blockGapPx(layout: LayoutConfig): number {
  return mmToPx((layout.blockGapMm ?? 55) / 10);
}

function renderRowGapSpacer(gapPx: number): string {
  if (gapPx <= 0) return "";
  return `<div style="height:${gapPx}px;width:1px" aria-hidden="true"></div>`;
}

/** 生成一词句块结构（不含 joinTop，由页级组装） */
export function buildEnsxsgBlock(
  line: EnsxsgLine,
  widthPx: number,
  layout: LayoutConfig,
  opts: { cnBelow?: boolean }
): EnsxsgBlock {
  const kh = Math.max(0, layout.blankRows ?? 0);
  const gridMm = layout.cellMm > 0 ? layout.cellMm : 12;
  const cnBelow = opts.cnBelow !== false;
  const gap = blockGapPx(layout);

  const segments: EnsxsgSegment[] = [];

  if (line.chinese && !cnBelow) {
    segments.push({ type: "cn" });
  }

  segments.push({ type: "band" });
  for (let i = 0; i < kh; i++) {
    if (gap > 0) segments.push({ type: "gap" });
    segments.push({ type: "band" });
  }

  if (line.chinese && cnBelow) {
    segments.push({ type: "cn" });
  }

  if (gap > 0) segments.push({ type: "gap" });

  const heightPx = measureEnsxsgSegments(segments, gridMm, false, gap);
  return { line, segments, heightPx };
}

function buildEnsxsgBlockHtml(
  line: EnsxsgLine,
  widthPx: number,
  layout: LayoutConfig,
  segments: EnsxsgSegment[],
  joinLeadingBand: boolean,
  gap: number
): string {
  const gridMm = layout.cellMm > 0 ? layout.cellMm : 12;
  const mzcs = Math.max(0, layout.traceRows ?? 3);
  const parts: string[] = [];
  let join = joinLeadingBand;
  let bandIndex = 0;

  for (const seg of segments) {
    if (seg.type === "cn") {
      if (line.chinese) parts.push(renderCnNoteHtml(line.chinese, widthPx));
      join = false;
    } else if (seg.type === "gap") {
      if (gap > 0) parts.push(renderRowGapSpacer(gap));
      join = false;
    } else if (seg.type === "band") {
      if (bandIndex === 0) {
        parts.push(
          withBandJoinTop(
            renderEnglishPracticeBand(line.english, widthPx, gridMm, layout, mzcs),
            join
          )
        );
      } else {
        parts.push(renderEnglishBlankBand(widthPx, gridMm, layout, join));
      }
      bandIndex++;
      join = false;
    }
  }
  return parts.join("");
}

export function paginateEnsxsgBlocks(
  lines: EnsxsgLine[],
  layout: LayoutConfig,
  paperKey: keyof typeof PAPER_MM,
  hasTitle?: boolean,
  headContent?: string
): EnsxsgLine[][] {
  const metrics = ensxsgMetrics(layout, paperKey, !!hasTitle, headContent);
  const pages: EnsxsgLine[][] = [];
  let current: EnsxsgLine[] = [];
  let used = 0;

  const gap = blockGapPx(layout);
  let join = false;
  for (const line of lines) {
    const block = buildEnsxsgBlock(line, metrics.innerW, layout, {});
    const blockH = measureEnsxsgSegments(block.segments, gridMmFromLayout(layout), join, gap);
    if (used + blockH > metrics.contentH && current.length > 0) {
      pages.push(current);
      current = [];
      used = 0;
      join = false;
    }
    current.push(line);
    used += blockH;
    join = blockEndsJoinable(block.segments);
  }
  if (current.length > 0 || pages.length === 0) pages.push(current);
  return pages;
}

/** nqez `tcwy`：页内剩余高度铺空四线格；行间 `gzhjj` 留空（不叠线） */
function fillEnsxsgPageTailHtml(
  usedPx: number,
  contentHPx: number,
  widthPx: number,
  gridMm: number,
  layout: LayoutConfig,
  joinLeadingBand: boolean
): { html: string; usedPx: number } {
  const bandH = rowBandHeightPx(gridMm);
  const rowGap = blockGapPx(layout);
  const chunks: string[] = [];
  let used = usedPx;
  let first = true;
  while (true) {
    if (first && joinLeadingBand) {
      const step = bandStackStepPx(bandH, true);
      if (used + step > contentHPx + 0.01) break;
      chunks.push(renderEnglishBlankBand(widthPx, gridMm, layout, true));
      used += step;
    } else {
      const step = bandH + (first || rowGap <= 0 ? 0 : rowGap);
      if (used + step > contentHPx + 0.01) break;
      if (!first && rowGap > 0) {
        chunks.push(renderRowGapSpacer(rowGap));
        used += rowGap;
      }
      chunks.push(renderEnglishBlankBand(widthPx, gridMm, layout, false));
      used += bandH;
    }
    first = false;
  }
  return { html: chunks.join(""), usedPx: used };
}

export function buildEnsxsgPage(
  lines: EnsxsgLine[],
  layout: LayoutConfig,
  pageIndex: number,
  paperKey: keyof typeof PAPER_MM,
  title?: string,
  headContent?: string
): string {
  const metrics = ensxsgMetrics(layout, paperKey, !!title, headContent);
  const gridMm = gridMmFromLayout(layout);
  const gap = blockGapPx(layout);
  let join = false;
  let used = 0;
  const parts: string[] = [];
  for (const line of lines) {
    const block = buildEnsxsgBlock(line, metrics.innerW, layout, {});
    const html = buildEnsxsgBlockHtml(
      line,
      metrics.innerW,
      layout,
      block.segments,
      join,
      gap
    );
    parts.push(html);
    used += measureEnsxsgSegments(block.segments, gridMm, join, gap);
    join = blockEndsJoinable(block.segments);
  }
  if (layout.fillPageTail !== false) {
    const tail = fillEnsxsgPageTailHtml(
      used,
      metrics.contentH,
      metrics.innerW,
      gridMm,
      layout,
      join
    );
    if (tail.html) parts.push(tail.html);
    used = tail.usedPx;
  }
  const inner = parts.join("");
  const bodyHtml = [
    `<div class="cont" style="position:absolute;left:${metrics.contentX}px;top:${metrics.startY}px;width:${metrics.innerW}px;height:${metrics.contentH}px;overflow:hidden;z-index:3">`,
    inner,
    `</div>`,
  ].join("");

  const headSlots = parseNqezHeadSlots(headContent);
  return wrapNqezPageHtml({
    width: metrics.width,
    height: metrics.height,
    bodySvgInner: "",
    bodyHtml,
    headHtml: headSlots
      ? renderNqezPageHeadHtml(metrics.box, metrics.width, layout.gridColor, headSlots, {
          leftPx: metrics.contentX,
          widthPx: metrics.innerW,
        })
      : undefined,
    borderHtml: renderNqezPageBorderHtml(metrics.box, metrics.width, layout.gridColor),
    titleHtml: title
      ? renderPageTitleHtml(metrics.width, metrics.box.marginT * 0.5, title)
      : undefined,
    footHtml: renderPageFootHtml(
      metrics.width,
      metrics.marginR,
      metrics.marginB,
      metrics.height,
      pageIndex
    ),
  });
}