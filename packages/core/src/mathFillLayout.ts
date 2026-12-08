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
import type { LayoutConfig, MathBlankPosition, MathOperator } from "./types.js";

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

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickOperator(op: MathOperator): "+" | "-" | "×" | "÷" {
  if (op === "+-") return randomInt(0, 1) === 0 ? "+" : "-";
  if (op === "×÷") return randomInt(0, 1) === 0 ? "×" : "÷";
  return op;
}

function pickChainOperator(op: MathOperator): "+" | "-" {
  if (op === "+-") return randomInt(0, 1) === 0 ? "+" : "-";
  if (op === "+" || op === "-") return op;
  return "+";
}

function pickChainOperatorPair(op: MathOperator): ["+" | "-", "+" | "-"] {
  if (op === "+-") {
    return [pickChainOperator("+-"), pickChainOperator("+-")];
  }
  const single = pickChainOperator(op);
  return [single, single];
}

/** nqez sxlstklxt 页内 `makegs`：三数连算，无等号与结果 */
export function makeChainMathExpr(
  minNum: number,
  maxNum: number,
  ops: ["+" | "-", "+" | "-"]
): string {
  let n0 = randomInt(minNum, maxNum);
  while (n0 < 1) n0 = randomInt(minNum, maxNum);

  let n2: number;
  let running = n0;
  if (ops[0] === "+") {
    n2 = randomInt(minNum, maxNum);
    running = n0 + n2;
  } else {
    n2 = randomInt(minNum, n0);
    running = n0 - n2;
  }

  let n4: number;
  if (ops[1] === "+") {
    n4 = randomInt(minNum, maxNum);
    running += n4;
  } else {
    n4 = randomInt(minNum, running);
    running -= n4;
  }
  void running;

  return `${n0}${ops[0]}${n2}${ops[1]}${n4}`;
}

export function isChainMathLayout(layout: LayoutConfig): boolean {
  return layout.mathFillStyle === "chain" || layout.templateId === "sxlstklxt";
}

/** 对标 nqez `makegs` */
export function makeMathExpr(
  minNum: number,
  maxNum: number,
  op: MathOperator,
  resultLessThan = 0,
  resultGreaterThan = 0
): string {
  let min = minNum;
  let max = maxNum;
  if (min >= max) min = 1;
  if (max <= min) max = 99;

  const sf = pickOperator(op);
  let left = 0;
  let right = 0;

  switch (sf) {
    case "+": {
      let isjg = resultLessThan;
      let jsdy = resultGreaterThan;
      if (!isjg || isjg < min * 2) isjg = max * 2;
      if (!jsdy || jsdy >= isjg) jsdy = min * 2;
      do {
        left = randomInt(min, max);
        right = randomInt(min, max);
      } while (left + right <= jsdy || left + right >= isjg);
      break;
    }
    case "-": {
      const jsdy = resultGreaterThan;
      do {
        left = randomInt(min, max);
        right = randomInt(min, left);
      } while (right < 1 || left - right <= jsdy);
      break;
    }
    case "×": {
      let isjg = resultLessThan;
      let jsdy = resultGreaterThan;
      if (!isjg) isjg = max * max;
      if (!jsdy) jsdy = min * min;
      do {
        left = randomInt(min, max);
        right = randomInt(min, max);
      } while (left * right <= jsdy || left * right >= isjg);
      break;
    }
    case "÷": {
      do {
        left = randomInt(min, max);
        right = randomInt(min, max);
      } while (left < 1 || right < 1 || Math.floor(left / right) < 1);
      left = Math.floor(left / right) * right;
      break;
    }
  }

  return `${left}${sf}${right}`;
}

export function parseMathProblems(words: string): string[] {
  return words
    .replace(/;/g, "；")
    .split("；")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function mathProblemsPerPage(layout: LayoutConfig): number {
  const rows = layout.mathRowsPerPage ?? layout.blankRows ?? 10;
  const cols = layout.mathProblemsPerRow ?? layout.colsPerRow ?? 3;
  return Math.max(1, rows * cols);
}

export function totalMathProblemCount(layout: LayoutConfig): number {
  const pages = layout.mathPageCount ?? 1;
  return mathProblemsPerPage(layout) * Math.max(1, pages);
}

export function generateMathWordsString(layout: LayoutConfig): string {
  const min = layout.mathMin ?? 1;
  const max = layout.mathMax ?? 20;
  const op = layout.mathOperator ?? "+";
  const less = layout.mathResultMax ?? 0;
  const greater = layout.mathResultMin ?? 0;
  const count = totalMathProblemCount(layout);
  const parts: string[] = [];
  const chain = isChainMathLayout(layout);
  for (let i = 0; i < count; i++) {
    if (chain) {
      parts.push(makeChainMathExpr(min, max, pickChainOperatorPair(op)));
    } else {
      parts.push(makeMathExpr(min, max, op, less, greater));
    }
  }
  return parts.join("；");
}

export function ensureMathProblemList(
  words: string,
  layout: LayoutConfig
): string[] {
  const needed = totalMathProblemCount(layout);
  const existing = parseMathProblems(words).filter(isValidMathExpr);
  const out = [...existing];
  const min = layout.mathMin ?? 1;
  const max = layout.mathMax ?? 20;
  const op = layout.mathOperator ?? "+";
  const less = layout.mathResultMax ?? 0;
  const greater = layout.mathResultMin ?? 0;
  const chain = isChainMathLayout(layout);
  while (out.length < needed) {
    if (chain) {
      out.push(makeChainMathExpr(min, max, pickChainOperatorPair(op)));
    } else {
      out.push(makeMathExpr(min, max, op, less, greater));
    }
  }
  return out.slice(0, needed);
}

export function paginateMathProblems(
  problems: string[],
  layout: LayoutConfig
): string[][] {
  const perPage = mathProblemsPerPage(layout);
  const pages: string[][] = [];
  for (let i = 0; i < problems.length; i += perPage) {
    pages.push(problems.slice(i, i + perPage));
  }
  if (!pages.length) pages.push([]);
  return pages;
}

interface ParsedExpr {
  left: number;
  op: string;
  right: number;
  result: number;
}

/** 与 nqez 输入校验一致：仅保留可解析算式 */
export function isValidMathExpr(expr: string): boolean {
  const t = expr.trim();
  if (/^(\d+)([\+\-×÷])(\d+)$/.test(t)) return true;
  return /^(\d+)([\+\-])(\d+)([\+\-])(\d+)$/.test(t);
}

function parseExpr(expr: string): ParsedExpr | null {
  const m = expr.trim().match(/^(\d+)([\+\-×÷])(\d+)$/);
  if (!m) return null;
  const left = parseInt(m[1]!, 10);
  const op = m[2]!;
  const right = parseInt(m[3]!, 10);
  let result = 0;
  if (op === "+") result = left + right;
  else if (op === "-") result = left - right;
  else if (op === "×") result = left * right;
  else if (op === "÷") result = right ? left / right : 0;
  return { left, op, right, result };
}

function resolveBlankPosition(
  config: MathBlankPosition,
  problemIndex: number
): 1 | 2 | 3 {
  if (config === 4 || config === 6) return ((problemIndex % 2) + 1) as 1 | 2;
  if (config === 5) return ((problemIndex % 3) + 1) as 1 | 2 | 3;
  if (config === 3) return 3;
  return config;
}

interface ParsedChainExpr {
  a: number;
  op1: string;
  b: number;
  op2: string;
  c: number;
  result: number;
}

function parseChainExpr(expr: string): ParsedChainExpr | null {
  const parts = expr
    .trim()
    .replace(/\s+/g, "")
    .split(/([+\-])/)
    .filter(Boolean);
  if (parts.length !== 5) return null;
  const a = parseInt(parts[0]!, 10);
  const b = parseInt(parts[2]!, 10);
  const c = parseInt(parts[4]!, 10);
  const op1 = parts[1]!;
  const op2 = parts[3]!;
  if ([a, b, c].some((n) => Number.isNaN(n))) return null;
  let result = a;
  result = op1 === "+" ? result + b : result - b;
  result = op2 === "+" ? result + c : result - c;
  return { a, op1, b, op2, c, result };
}

function displayResult(expr: ParsedExpr): number {
  if (expr.op === "÷") return Math.floor(expr.left / expr.right);
  return expr.result;
}

function estimateMathRowWidth(
  expr: ParsedExpr,
  blankPos: 1 | 2 | 3,
  fontSizePx: number,
  boxSizePx: number
): number {
  const boxW = boxSizePx * 1.3;
  const numW = (n: number) => String(Math.abs(Math.floor(n))).length * fontSizePx * 0.58 + 4;
  let w = 6;
  if (blankPos !== 1) w += numW(expr.left);
  w += fontSizePx * 0.5;
  if (blankPos !== 2) w += numW(expr.right);
  w += fontSizePx * 0.45;
  if (blankPos === 3) w += boxW + 4;
  else w += numW(displayResult(expr));
  return w;
}

function mathFillMetrics(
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
  const pad = box.border
    ? box.border.borderPx + box.border.padding.left
    : 0;
  const contentX = box.contentX;
  const innerW = box.innerW - pad * 2;
  return { width, height, box, startY, contentH, contentX, innerW, marginR: box.marginR, marginB: box.marginB };
}

function renderMathProblemHtml(
  expr: ParsedExpr,
  blankPos: 1 | 2 | 3,
  boxSizePx: number,
  textColor: string,
  boxBorderColor: string,
  boxRadiusPx: number,
  fontSizePx: number,
  justify: string,
  colWidthPx: number
): string {
  const boxW = boxSizePx * 1.3;
  const blank = `<div style="width:${boxW}px;height:${boxSizePx}px;border:1px solid ${escapeHtmlAttr(
    boxBorderColor
  )};display:inline-block;margin:0 1px;border-radius:${boxRadiusPx}px;flex-shrink:0"></div>`;
  const part = (t: string | number) =>
    `<div style="margin:0 1px;flex-shrink:1;white-space:nowrap">${escapeXml(String(t))}</div>`;

  const shownResult = displayResult(expr);
  let inner = "";
  switch (blankPos) {
    case 1:
      inner = `${blank}${part(expr.op)}${part(expr.right)}${part("=")}${part(shownResult)}`;
      break;
    case 2:
      inner = `${part(expr.left)}${part(expr.op)}${blank}${part("=")}${part(shownResult)}`;
      break;
    case 3:
      inner = `${part(expr.left)}${part(expr.op)}${part(expr.right)}${part("=")}${blank}`;
      break;
  }

  const estW = estimateMathRowWidth(expr, blankPos, fontSizePx, boxSizePx);
  const fitScale = Math.min(1, (colWidthPx - 4) / Math.max(estW, 1));
  const rowJustify = fitScale < 0.92 ? "flex-start" : justify;

  const rowStyle = [
    fitScale >= 0.92 ? "display:flex" : "display:inline-flex",
    "align-items:center",
    `justify-content:${rowJustify}`,
    "line-height:1",
    `font-size:${fontSizePx}px`,
    `color:${textColor}`,
    "font-family:KaiTi,serif",
    "white-space:nowrap",
    "transform-origin:left center",
    fitScale >= 0.92 ? "width:100%" : "",
    fitScale < 1 ? `transform:scale(${fitScale.toFixed(4)})` : "",
  ]
    .filter(Boolean)
    .join(";");

  const shellStyle = [
    "display:flex",
    "align-items:center",
    "width:100%",
    "height:100%",
    "min-width:0",
    "overflow:hidden",
    "box-sizing:border-box",
    "padding:0 2px",
  ].join(";");

  return `<div style="${shellStyle}"><div style="${rowStyle}">${inner}</div></div>`;
}

function estimateChainRowWidth(
  expr: ParsedChainExpr,
  blankPos: 1 | 2 | 3,
  middleVariant: 0 | 1,
  fontSizePx: number,
  boxSizePx: number
): number {
  const boxW = boxSizePx * 1.3;
  const numW = (n: number) => String(Math.abs(Math.floor(n))).length * fontSizePx * 0.58 + 4;
  let w = 6;
  if (blankPos === 1) w += boxW;
  else w += numW(expr.a);
  w += fontSizePx * 0.5 + numW(expr.b) + fontSizePx * 0.45;
  if (blankPos === 2 && middleVariant === 0) w += boxW;
  else w += fontSizePx * 0.5;
  if (blankPos === 2 && middleVariant === 1) w += boxW;
  else w += numW(expr.c);
  w += fontSizePx * 0.45 + fontSizePx * 0.35;
  if (blankPos === 3) w += boxW;
  else w += numW(expr.result);
  return w;
}

function renderChainMathProblemHtml(
  expr: ParsedChainExpr,
  blankPos: 1 | 2 | 3,
  problemIndex: number,
  boxSizePx: number,
  textColor: string,
  boxBorderColor: string,
  boxRadiusPx: number,
  fontSizePx: number,
  justify: string,
  colWidthPx: number
): string {
  const boxW = boxSizePx * 1.3;
  const blank = `<div style="width:${boxW}px;height:${boxSizePx}px;border:1px solid ${escapeHtmlAttr(
    boxBorderColor
  )};display:inline-block;margin:0 1px;border-radius:${boxRadiusPx}px;flex-shrink:0"></div>`;
  const part = (t: string | number) =>
    `<div style="margin:0 1px;flex-shrink:1;white-space:nowrap">${escapeXml(String(t))}</div>`;

  const middleVariant: 0 | 1 = problemIndex % 2 === 0 ? 0 : 1;
  let inner = "";
  switch (blankPos) {
    case 1:
      inner =
        blank +
        part(expr.op1) +
        part(expr.b) +
        part(expr.op2) +
        part(expr.c) +
        part("=") +
        part(expr.result);
      break;
    case 2:
      if (middleVariant === 0) {
        inner =
          part(expr.a) +
          part(expr.op1) +
          blank +
          part(expr.op2) +
          part(expr.c) +
          part("=") +
          part(expr.result);
      } else {
        inner =
          part(expr.a) +
          part(expr.op1) +
          part(expr.b) +
          part(expr.op2) +
          blank +
          part("=") +
          part(expr.result);
      }
      break;
    case 3:
      inner =
        part(expr.a) +
        part(expr.op1) +
        part(expr.b) +
        part(expr.op2) +
        part(expr.c) +
        part("=") +
        blank;
      break;
  }

  const estW = estimateChainRowWidth(expr, blankPos, middleVariant, fontSizePx, boxSizePx);
  const fitScale = Math.min(1, (colWidthPx - 4) / Math.max(estW, 1));
  const rowJustify = fitScale < 0.92 ? "flex-start" : justify;

  const rowStyle = [
    fitScale >= 0.92 ? "display:flex" : "display:inline-flex",
    "align-items:center",
    `justify-content:${rowJustify}`,
    "line-height:1",
    `font-size:${fontSizePx}px`,
    `color:${textColor}`,
    "font-family:KaiTi,serif",
    "white-space:nowrap",
    "transform-origin:left center",
    fitScale >= 0.92 ? "width:100%" : "",
    fitScale < 1 ? `transform:scale(${fitScale.toFixed(4)})` : "",
  ]
    .filter(Boolean)
    .join(";");

  const shellStyle = [
    "display:flex",
    "align-items:center",
    "width:100%",
    "height:100%",
    "min-width:0",
    "overflow:hidden",
    "box-sizing:border-box",
    "padding:0 2px",
  ].join(";");

  return `<div style="${shellStyle}"><div style="${rowStyle}">${inner}</div></div>`;
}

function renderMathPageBody(
  problems: string[],
  layout: LayoutConfig,
  metrics: ReturnType<typeof mathFillMetrics>,
  globalProblemOffset: number
): string {
  const rows = layout.mathRowsPerPage ?? layout.blankRows ?? 10;
  const cols = layout.mathProblemsPerRow ?? layout.colsPerRow ?? 3;
  const fscale = (layout.mathFontScale ?? 100) / 100;
  let boxSize = Math.floor(((metrics.contentH / rows - 12) * fscale));
  if (boxSize > 40) boxSize = 40;
  boxSize = Math.floor(boxSize * fscale);
  if (boxSize < 18) boxSize = 18;
  const fontSize = Math.max(12, boxSize - 10);
  let gapPx = Math.max(0, layout.mathColGapPx ?? 50);
  const blankPosCfg: MathBlankPosition = layout.mathBlankPosition ?? 3;
  const justify = layout.mathJustify ?? "space-between";
  const colWidthBase = metrics.innerW / Math.max(1, cols);
  const maxGap = Math.max(8, Math.floor(colWidthBase * 0.22));
  if (gapPx > maxGap) gapPx = maxGap;
  const colWidthPx = (metrics.innerW - gapPx * Math.max(0, cols - 1)) / Math.max(1, cols);
  const textColor = layout.traceColor || "#333333";
  const boxColor = layout.gridColor || "#999999";
  const radius = layout.mathBoxRadiusPx ?? 4;

  const chain = isChainMathLayout(layout);
  const cells: string[] = [];
  const slotCount = rows * cols;
  for (let i = 0; i < slotCount; i++) {
    const raw = problems[i];
    if (!raw) {
      cells.push(`<div style="width:100%;height:100%"></div>`);
      continue;
    }
    const problemIndex = globalProblemOffset + i;
    const pos = resolveBlankPosition(blankPosCfg, problemIndex);
    if (chain) {
      const parsed = parseChainExpr(raw);
      if (!parsed) {
        cells.push(`<div style="width:100%;height:100%"></div>`);
        continue;
      }
      cells.push(
        renderChainMathProblemHtml(
          parsed,
          pos,
          problemIndex,
          boxSize,
          textColor,
          boxColor,
          radius,
          fontSize,
          justify,
          colWidthPx
        )
      );
      continue;
    }
    const parsed = parseExpr(raw);
    if (!parsed) {
      cells.push(`<div style="width:100%;height:100%"></div>`);
      continue;
    }
    cells.push(
      renderMathProblemHtml(
        parsed,
        pos,
        boxSize,
        textColor,
        boxColor,
        radius,
        fontSize,
        justify,
        colWidthPx
      )
    );
  }

  const gridStyle = [
    "display:grid",
    `grid-template-columns:repeat(${cols},minmax(0,1fr))`,
    `grid-template-rows:repeat(${rows},minmax(0,1fr))`,
    `column-gap:${gapPx}px`,
    "width:100%",
    "max-width:100%",
    "height:100%",
    "box-sizing:border-box",
    "overflow:hidden",
  ].join(";");

  const inner = `<div xmlns="http://www.w3.org/1999/xhtml" style="${gridStyle}">${cells.join("")}</div>`;

  return `<foreignObject x="${metrics.contentX}" y="${metrics.startY}" width="${metrics.innerW}" height="${metrics.contentH}">${inner}</foreignObject>`;
}

export function buildMathFillPage(
  layout: LayoutConfig,
  pageProblems: string[],
  pageIndex: number,
  paperKey: keyof typeof PAPER_MM,
  title?: string,
  headContent?: string,
  globalProblemOffset = 0
): string {
  const metrics = mathFillMetrics(layout, paperKey, !!title, headContent);
  const headSlots = parseNqezHeadSlots(headContent);
  const body = renderMathPageBody(pageProblems, layout, metrics, globalProblemOffset);

  return wrapNqezPageHtml({
    width: metrics.width,
    height: metrics.height,
    bodySvgInner: body,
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