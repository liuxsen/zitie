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
import { paperCssPixels, PAPER_MM } from "./paper.js";
import type { LayoutConfig, MathOperator } from "./types.js";

export type CsfjsfProblem = { kind: "add" | "sub"; a: number; b: number };

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeHtmlAttr(text: string): string {
  return escapeXml(text).replace(/'/g, "&#39;");
}

/** 原站 moban.css：预览内 text 为 middle + central，x/y 即视觉中心 */
const CSFJSF_SVG_TEXT_STYLE =
  "<style><![CDATA[svg.csfjsf-prob text{text-anchor:middle;dominant-baseline:central}]]></style>";

function nqezSvgText(x: number, y: number, content: string, fill?: string): string {
  const style = fill ? ` style="fill:${escapeHtmlAttr(fill)}"` : "";
  return `<text x="${x}" y="${y}"${style}>${escapeXml(content)}</text>`;
}

function csfSvgPads(fs: number): { padTop: number; padBottom: number } {
  return { padTop: Math.ceil(fs * 0.55), padBottom: Math.ceil(fs * 0.35) };
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/** nqez `csfround` */
export function makeCsfAddPair(): [number, number] {
  const sjs1 = randomInt(2, 9);
  let sjs2 = 0;
  while (sjs1 + sjs2 < 11) {
    sjs2 = randomInt(10 - sjs1, 9);
  }
  return [sjs1, sjs2];
}

/** nqez `jsfround` */
export function makeCsfSubPair(borrowMax: number): [number, number] {
  const max = Math.min(99, Math.max(12, borrowMax));
  const sjs1 = randomInt(11, max);
  const ones = sjs1 % 10;
  const sjs2 = randomInt(ones + 1, 9);
  return [sjs1, sjs2];
}

function parseProblemToken(token: string): CsfjsfProblem | null {
  const t = token.trim();
  if (t.includes("+")) {
    const [a, b] = t.split("+");
    const na = parseInt(a!, 10);
    const nb = parseInt(b!, 10);
    if (Number.isNaN(na) || Number.isNaN(nb)) return null;
    return { kind: "add", a: na, b: nb };
  }
  if (t.includes("-")) {
    const [a, b] = t.split("-");
    const na = parseInt(a!, 10);
    const nb = parseInt(b!, 10);
    if (Number.isNaN(na) || Number.isNaN(nb)) return null;
    return { kind: "sub", a: na, b: nb };
  }
  return null;
}

/** 首段纯数字为借十法被减数上限（默认 99） */
export function parseCsfjsfWords(words: string): {
  borrowMax: number;
  custom: string[];
} {
  let borrowMax = 99;
  const parts = words
    .replace(/[；]/g, ";")
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);

  if (parts.length && /^\d+$/.test(parts[0]!)) {
    const n = parseInt(parts[0]!, 10);
    if (n >= 12 && n < 100) {
      borrowMax = n;
      parts.shift();
    }
  }

  return { borrowMax, custom: parts };
}

function pickCsfOperator(op: MathOperator): "+" | "-" {
  if (op === "+-") return randomInt(1, 2) === 1 ? "-" : "+";
  if (op === "-") return "-";
  return "+";
}

function makeRandomProblem(borrowMax: number, op: MathOperator): CsfjsfProblem {
  const jj = pickCsfOperator(op);
  if (jj === "-") {
    const [a, b] = makeCsfSubPair(borrowMax);
    return { kind: "sub", a, b };
  }
  const [a, b] = makeCsfAddPair();
  return { kind: "add", a, b };
}

function problemMetrics(layout: LayoutConfig, contentW: number) {
  const cols = layout.mathProblemsPerRow ?? 3;
  const gapTenths = layout.mathColGapTenthsMm ?? 120;
  const tjj = mmToPx(gapTenths / 10);
  const size = Math.floor((contentW - tjj * (cols - 1)) / cols);
  const fscale = (layout.mathFontScale ?? 100) / 100;
  const fs = Math.round((size / 8) * fscale);
  const fgsize = Math.round(fs * 1.2);
  const innerH = Math.ceil(fgsize * 1.5 + fgsize * 3);
  const { padTop, padBottom } = csfSvgPads(fs);
  const height = innerH + padTop + padBottom;
  return { cols, tjj, size, fs, fgsize, height, innerH, padTop, padBottom };
}

interface SvgStyle {
  sampleColor: string;
  traceColor: string;
  gridColor: string;
  fsizePct: number;
}

/** 对标 nqez `csfsvg`：坐标与 moban 一致，整体 translate 防裁切 */
function renderCsfAddSvg(
  a: number,
  b: number,
  size: number,
  fs: number,
  colors: SvgStyle
): { html: string; h: number } {
  const js1 = a;
  const js2 = b;
  const fgsize = Math.round(fs * 1.2);
  let sx1 = fs / 2;
  const ty = fgsize / 2 + 1;
  const fgy = fgsize * 1.5;
  if (js1 < js2) sx1 += fgsize;
  const xbj = (size - fgsize - sx1 - fs) / 3;
  let sss = 0;
  if (js1 >= js2) sss = xbj * 2;
  const innerH = Math.ceil(fgy + fgsize * 3);
  const { padTop, padBottom } = csfSvgPads(fs);
  const height = innerH + padTop + padBottom;
  const xx1 = sx1 + fgsize * 0.75 + sss;
  const xx2 = sx1 + xbj * 2;
  const xx3 = sx1 - fgsize * 0.75 + sss;
  const ybzc = escapeHtmlAttr(colors.sampleColor);
  const tc = colors.traceColor;
  const gc = escapeHtmlAttr(colors.gridColor);

  let resvg = `<svg class="csfjsf-prob" width="${size}" height="${height}" viewBox="0 0 ${size} ${height}" overflow="visible" xmlns="http://www.w3.org/2000/svg" style="margin:0;display:block;overflow:visible">`;
  resvg += CSFJSF_SVG_TEXT_STYLE;
  resvg += `<g transform="translate(0,${padTop})">`;
  resvg += `<g style="font-size:${fs}px;fill:${ybzc};stroke-width:0;font-family:KaiTi,STKaiti,serif">`;
  resvg += nqezSvgText(sx1, ty, String(js1));
  resvg += nqezSvgText(sx1 + xbj, ty, "+");
  resvg += nqezSvgText(xx2, ty, String(js2));
  resvg += nqezSvgText(sx1 + xbj * 3, ty, "=");
  if (js1 < js2) {
    resvg += nqezSvgText((xx1 + xx2) / 2, innerH - 1 - fgsize * 0.5, "10", tc);
    resvg += nqezSvgText((xx1 + xx2) / 2, fgy + fgsize + fs * 0.5, "+");
    resvg += nqezSvgText(sx1 + sss, innerH - 1 - fgsize * 0.5 - fs / 2, "+");
  } else {
    resvg += nqezSvgText((sx1 + xx3) / 2, innerH - 1 - fgsize * 0.5, "10", tc);
    resvg += nqezSvgText((sx1 + xx3) / 2, fgy + fgsize + fs * 0.5, "+");
    resvg += nqezSvgText(sx1 + sss, innerH - 1 - fgsize * 0.5 - fs / 2, "+");
  }
  resvg += "</g>";
  resvg += `<g fill="none" stroke="${gc}" stroke-width="1">`;
  resvg += `<rect x="${size - fgsize - 1}" y="1" width="${fgsize}" height="${fgsize}" />`;
  resvg += `<path d="M${xx3} ${fgy} L${sx1 + sss} ${ty + fs / 2} L${xx1} ${fgy}" />`;
  resvg += `<rect x="${sx1 - fgsize * 1.25 + sss}" y="${fgy}" width="${fgsize}" height="${fgsize}" />`;
  resvg += `<rect x="${sx1 + fgsize * 0.25 + sss}" y="${fgy}" width="${fgsize}" height="${fgsize}" />`;

  if (js1 < js2) {
    resvg += `<rect x="${(xx1 + xx2) / 2 - fgsize * 0.5}" y="${innerH - 1 - fgsize}" width="${fgsize}" height="${fgsize}" />`;
    resvg += `<path d="M${xx1} ${fgy + fgsize} L${xx1} ${fgy + fgsize + fs} L${xx2} ${fgy + fgsize + fs} L${xx2} ${ty + fs / 2}" />`;
    resvg += `<path d="M${xx3} ${fgy + fgsize} L${xx3} ${innerH - 1 - fgsize * 0.5} L${(xx1 + xx2) / 2 - fgsize * 0.5} ${innerH - 1 - fgsize * 0.5}" />`;
  } else {
    resvg += `<rect x="${(sx1 + xx3) / 2 - fgsize * 0.5}" y="${innerH - 1 - fgsize}" width="${fgsize}" height="${fgsize}" />`;
    resvg += `<path d="M${sx1} ${ty + fs / 2} L${sx1} ${fgy + fgsize + fs} L${xx3} ${fgy + fgsize + fs} L${xx3} ${fgy + fgsize}" />`;
    resvg += `<path d="M${(sx1 + xx3) / 2 + fgsize * 0.5} ${innerH - 1 - fgsize * 0.5} L${xx1} ${innerH - 1 - fgsize * 0.5} L${xx1} ${fgy + fgsize}" />`;
  }
  resvg += "</g></g></svg>";
  return { html: resvg, h: height };
}

/** 对标 nqez `jsfsvg` */
function renderCsfSubSvg(
  a: number,
  b: number,
  size: number,
  fs: number,
  colors: SvgStyle
): { html: string; h: number } {
  const js1 = a;
  const js2 = b;
  const fgsize = Math.round(fs * 1.2);
  const sx1 = fs / 2 + fgsize;
  const ty = fgsize / 2 + 1;
  const fgy = fgsize * 1.5;
  const xbj = (size - fgsize - sx1 - fs) / 3;
  const sss = 0;
  const innerH = Math.ceil(fgy + fgsize * 3);
  const { padTop, padBottom } = csfSvgPads(fs);
  const height = innerH + padTop + padBottom;
  const xx1 = sx1 + fgsize * 0.75 + sss;
  const xx2 = sx1 + xbj * 2;
  const xx3 = sx1 - fgsize * 0.75 + sss;
  const ybzc = escapeHtmlAttr(colors.sampleColor);
  const tc = colors.traceColor;
  const gc = escapeHtmlAttr(colors.gridColor);

  let resvg = `<svg class="csfjsf-prob" width="${size}" height="${height}" viewBox="0 0 ${size} ${height}" overflow="visible" xmlns="http://www.w3.org/2000/svg" style="margin:0;display:block;overflow:visible">`;
  resvg += CSFJSF_SVG_TEXT_STYLE;
  resvg += `<g transform="translate(0,${padTop})">`;
  resvg += `<g style="font-size:${fs}px;fill:${ybzc};stroke-width:0;font-family:KaiTi,STKaiti,serif">`;
  resvg += nqezSvgText(sx1, ty, String(js1));
  resvg += nqezSvgText(sx1 + xbj, ty, "-");
  resvg += nqezSvgText(xx2, ty, String(js2));
  resvg += nqezSvgText(sx1 + xbj * 3, ty, "=");
  resvg += nqezSvgText(xx1, fgy + fgsize * 0.5, "10", tc);
  resvg += nqezSvgText((xx1 + xx2) / 2, fgy + fgsize + fs * 0.5, "-");
  resvg += nqezSvgText(sx1 + sss, innerH - fs - 1, "+");
  resvg += "</g>";
  resvg += `<g fill="none" stroke="${gc}" stroke-width="1">`;
  resvg += `<rect x="${size - fgsize - 1}" y="1" width="${fgsize}" height="${fgsize}" />`;
  resvg += `<path d="M${xx3} ${fgy} L${sx1 + sss} ${ty + fs / 2} L${xx1} ${fgy}" />`;
  resvg += `<rect x="${sx1 - fgsize * 1.25 + sss}" y="${fgy}" width="${fgsize}" height="${fgsize}" />`;
  resvg += `<rect x="${sx1 + fgsize * 0.25 + sss}" y="${fgy}" width="${fgsize}" height="${fgsize}" />`;
  resvg += `<rect x="${(xx1 + xx2) / 2 - fs / 2}" y="${innerH - fgsize - 1}" width="${fgsize}" height="${fgsize}" />`;
  resvg += `<path d="M${xx1} ${fgy + fgsize} L${xx1} ${fgy + fgsize + fs} L${xx2} ${fgy + fgsize + fs} L${xx2} ${ty + fs / 2}" />`;
  resvg += `<path d="M${xx3} ${fgy + fgsize} L${xx3} ${fgy + fgsize + fs * 1.75} L${(xx1 + xx2) / 2 - fs / 2} ${fgy + fgsize + fs * 1.75}" />`;
  resvg += "</g></g></svg>";
  return { html: resvg, h: height };
}

function renderProblemSvg(
  problem: CsfjsfProblem,
  metrics: ReturnType<typeof problemMetrics>,
  colors: SvgStyle
): { html: string; h: number } {
  if (problem.kind === "add") {
    return renderCsfAddSvg(problem.a, problem.b, metrics.size, metrics.fs, colors);
  }
  return renderCsfSubSvg(problem.a, problem.b, metrics.size, metrics.fs, colors);
}

export function csfjsfContentMetrics(
  layout: LayoutConfig,
  paperKey: keyof typeof PAPER_MM,
  hasTitle: boolean,
  headContent?: string
) {
  const { width, height } = paperCssPixels(paperKey);
  const headReserve = headReservePxForContent(headContent);
  const box = pageContentBox(layout, width, height, { headReservePx: headReserve });
  const startY = gridStartY(box, hasTitle ? 8 : 0);
  const bottomY = strokeBandContentBottomY(box);
  const contentH = Math.max(40, bottomY - startY);
  const pad = box.border ? box.border.borderPx + box.border.padding.left : 0;
  const contentX = box.contentX;
  const innerW = box.innerW - pad * 2;
  return { width, height, box, startY, contentH, contentX, innerW, marginR: box.marginR, marginB: box.marginB };
}

export function estimateCsfjsfCapacity(layout: LayoutConfig, innerW: number, contentH: number): number {
  const pm = problemMetrics(layout, innerW);
  const rowGap = mmToPx((layout.mathRowGapTenthsMm ?? 140) / 10);
  const rowH = pm.height;
  const rows = Math.max(1, Math.floor((contentH + rowGap) / (rowH + rowGap)));
  return rows * pm.cols;
}

export function csfjsfProblemsNeeded(
  layout: LayoutConfig,
  innerW: number,
  contentH: number
): number {
  const pages = Math.max(1, layout.mathPageCount ?? 1);
  const perPage = estimateCsfjsfCapacity(layout, innerW, contentH);
  return perPage * pages;
}

export function ensureCsfjsfProblems(
  words: string,
  layout: LayoutConfig,
  innerW: number,
  contentH: number
): CsfjsfProblem[] {
  const parsed = parseCsfjsfWords(words);
  const borrowMax = layout.mathBorrowMax ?? parsed.borrowMax;
  const op = layout.mathOperator ?? "+-";
  const needed = csfjsfProblemsNeeded(layout, innerW, contentH);

  const out: CsfjsfProblem[] = [];
  for (const token of parsed.custom) {
    const p = parseProblemToken(token);
    if (p) out.push(p);
  }

  while (out.length < needed) {
    out.push(makeRandomProblem(borrowMax, op));
  }
  return out.slice(0, needed);
}

export function paginateCsfjsfProblems(
  problems: CsfjsfProblem[],
  layout: LayoutConfig,
  innerW: number,
  contentH: number
): CsfjsfProblem[][] {
  const pm = problemMetrics(layout, innerW);
  const rowGap = mmToPx((layout.mathRowGapTenthsMm ?? 140) / 10);
  const maxRows = Math.max(1, Math.floor((contentH + rowGap) / (pm.height + rowGap)));
  const cols = pm.cols;
  const pages: CsfjsfProblem[][] = [];
  const pageCount = Math.max(1, layout.mathPageCount ?? 1);
  let idx = 0;

  for (let p = 0; p < pageCount; p++) {
    const slice: CsfjsfProblem[] = [];
    const slots = maxRows * cols;
    for (let s = 0; s < slots && idx < problems.length; s++) {
      slice.push(problems[idx]!);
      idx++;
    }
    while (slice.length < slots && idx >= problems.length) {
      break;
    }
    pages.push(slice);
    if (idx >= problems.length && p + 1 < pageCount) {
      break;
    }
  }
  if (!pages.length) pages.push([]);
  return pages;
}

function renderCsfjsfPageHtml(
  problems: CsfjsfProblem[],
  layout: LayoutConfig,
  metrics: ReturnType<typeof csfjsfContentMetrics>
): string {
  const pm = problemMetrics(layout, metrics.innerW);
  const rowGap = mmToPx((layout.mathRowGapTenthsMm ?? 140) / 10);
  const colors: SvgStyle = {
    sampleColor: layout.sampleColor ?? "#000000",
    traceColor: layout.traceColor ?? "#f7b3b3",
    gridColor: layout.gridColor ?? "#555555",
    fsizePct: layout.mathFontScale ?? 100,
  };
  const cols = pm.cols;
  const rows: string[] = [];

  for (let r = 0; r < problems.length; r += cols) {
    const chunk = problems.slice(r, r + cols);
  const svgs = chunk.map((prob) => {
      const { html } = renderProblemSvg(prob, pm, colors);
      return html;
    });
    const rowH = pm.height;
    rows.push(
      `<div class="fc sb" style="display:flex;justify-content:space-between;align-items:flex-start;width:100%;min-height:${rowH}px;column-gap:${pm.tjj}px;overflow:visible">${svgs.join("")}</div>`
    );
  }

  const colStyle = [
    "display:flex",
    "flex-direction:column",
    `row-gap:${rowGap}px`,
    "width:100%",
    "height:100%",
    "box-sizing:border-box",
    "overflow:visible",
  ].join(";");

  return `<div style="${colStyle}">${rows.join("")}</div>`;
}

export function buildCsfjsfPage(
  layout: LayoutConfig,
  pageProblems: CsfjsfProblem[],
  pageIndex: number,
  paperKey: keyof typeof PAPER_MM,
  title?: string,
  headContent?: string
): string {
  const metrics = csfjsfContentMetrics(layout, paperKey, !!title, headContent);
  const headSlots = parseNqezHeadSlots(headContent);
  const bodyInner = renderCsfjsfPageHtml(pageProblems, layout, metrics);
  const bodyHtml = [
    `<div class="cont csfjsf-band" style="position:absolute;left:${metrics.contentX}px;top:${metrics.startY}px;width:${metrics.innerW}px;height:${metrics.contentH}px;overflow:visible;z-index:3">`,
    bodyInner,
    `</div>`,
  ].join("");

  return wrapNqezPageHtml({
    width: metrics.width,
    height: metrics.height,
    bodyHtml,
    bodySvgInner: "",
    headHtml: headSlots
      ? renderNqezPageHeadHtml(metrics.box, metrics.width, layout.gridColor, headSlots)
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

/** 仅写入借十上限；预览时由 `ensureCsfjsfProblems` 按凑十/借十规则随机补足 */
export function generateCsfjsfWordsString(layout: LayoutConfig): string {
  const borrowMax = layout.mathBorrowMax ?? 29;
  return String(borrowMax);
}