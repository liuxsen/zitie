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

export type SsjsProblem = [
  string,
  string,
  string,
  string,
  string,
  ...string[],
];

function escapeHtmlAttr(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickOperator(op: MathOperator): "+" | "-" | "×" | "÷" {
  if (op === "+-") return randomInt(1, 2) === 2 ? "-" : "+";
  if (op === "×÷") return randomInt(1, 2) === 2 ? "÷" : "×";
  return op;
}

/** nqez `clss` */
export function parseSsjsCustomToken(v: string): SsjsProblem | null {
  const t = v.trim();
  if (t.includes("+")) {
    const [a, b] = t.split("+");
    const na = Number(a);
    const nb = Number(b);
    if (Number.isNaN(na) || Number.isNaN(nb)) return null;
    return [String(na), "+", String(nb), "=", String(na + nb)];
  }
  if (t.includes("-") && !t.startsWith("-")) {
    const idx = t.indexOf("-");
    const a = t.slice(0, idx);
    const b = t.slice(idx + 1);
    const na = Number(a);
    const nb = Number(b);
    if (Number.isNaN(na) || Number.isNaN(nb)) return null;
    return [String(na), "-", String(nb), "=", String(na - nb)];
  }
  if (t.includes("*")) {
    const [a, b] = t.split("*");
    const na = Number(a);
    const nb = Number(b);
    if (Number.isNaN(na) || Number.isNaN(nb)) return null;
    return [String(na), "×", String(nb), "=", String(na * nb)];
  }
  if (t.includes("/")) {
    const [a, b] = t.split("/");
    const na = Number(a);
    const nb = Number(b);
    if (Number.isNaN(na) || Number.isNaN(nb) || nb === 0) return null;
    return [
      String(na),
      "÷",
      String(nb),
      "=",
      String(Math.floor(na / nb)),
      "…",
      String(na % nb),
    ];
  }
  return null;
}

export type SsjsWordsRange = number[];

/** nqez words / cds parsing for ssjslxt */
export function parseSsjsWordsRange(words: string): {
  range: SsjsWordsRange;
  custom: SsjsProblem[];
} {
  const regx = /[;；\n]/;
  const custom: SsjsProblem[] = [];
  let range: SsjsWordsRange = [10, 99];

  const raw = words.trim();
  if (!raw) return { range, custom };

  if (regx.test(raw)) {
    for (const part of raw.split(regx)) {
      const v = part.trim();
      if (!v) continue;
      if (v.includes(",")) {
        range = v.split(",").map((x) => Number(x.trim()));
      } else {
        const p = parseSsjsCustomToken(v.replace(/\*/g, "*").replace(/×/g, "*"));
        if (p) custom.push(p);
      }
    }
  } else if (!Number.isNaN(Number(raw))) {
    range[1] = parseInt(raw, 10);
    if (range[1] <= 10) range[0] = 1;
  } else if (raw.includes(",")) {
    range = raw.split(",").map((x) => Number(x.trim()));
  }

  return { range, custom };
}

/** nqez `makegs` */
export function makeSsjsProblem(range: SsjsWordsRange, sf: "+" | "-" | "×" | "÷"): SsjsProblem {
  const reds: SsjsProblem = ["", sf, "", "=", ""];
  let aMin = range[0] ?? 10;
  let aMax = range[1] ?? 99;
  let bMin = range[0] ?? 10;
  let bMax = range[1] ?? 99;
  let maxTotal = 999_999_999_999;

  if (range.length > 3) {
    bMin = range[2]!;
    bMax = range[3]!;
    if (range[4]) maxTotal = range[4]!;
  } else if (range[2]) {
    maxTotal = range[2] === 1 ? aMax : range[2]!;
  }

  switch (sf) {
    case "+": {
      const left = randomInt(aMin, Math.min(aMax, maxTotal - bMin));
      const right = randomInt(bMin, Math.min(bMax, maxTotal - left));
      reds[0] = String(left);
      reds[2] = String(right);
      reds[4] = String(left + right);
      break;
    }
    case "-": {
      const right = randomInt(bMin, bMax);
      const left = randomInt(Math.max(aMin, right), aMax);
      reds[0] = String(left);
      reds[2] = String(right);
      reds[4] = String(left - right);
      break;
    }
    case "×": {
      const left = randomInt(aMin, Math.min(aMax, Math.floor(maxTotal / Math.max(bMin, 1))));
      const right = randomInt(
        bMin,
        Math.min(bMax, Math.max(1, Math.floor(maxTotal / Math.max(left, 1))))
      );
      reds[0] = String(left);
      reds[2] = String(right);
      reds[4] = String(left * right);
      break;
    }
    case "÷": {
      const left = randomInt(aMin, aMax);
      const right = randomInt(bMin, Math.min(bMax, left));
      reds[0] = String(left);
      reds[2] = String(right);
      reds[4] = String(Math.floor(left / right));
      reds.push("…", String(left % right));
      break;
    }
  }
  return reds;
}

function nqezLjjPx(layout: LayoutConfig): number {
  if (layout.mathCellGapHalfPx != null) return layout.mathCellGapHalfPx;
  return 2;
}

function gzSizePx(layout: LayoutConfig): number {
  const mm = layout.cellMm && layout.cellMm > 0 ? layout.cellMm : 8;
  return Math.max(10, Math.round(mmToPx(mm)));
}

/** nqez `getRolWidth` */
function getRolWidth(cols: number, gzSize: number, ljj: number, extra = 0): number {
  return Math.round(((10 * gzSize + 20 * ljj) * cols + 10 * extra) / 10);
}

function getRowHeight(gzSize: number, znhjj = -1): number {
  return gzSize + znhjj;
}

function fgDefsId(gzSize: number, gridColor: string): string {
  return `fg-${gzSize}${gridColor.replace(/[#(), ]/g, "")}`;
}

function renderFgDefs(gzSize: number, gridColor: string): string {
  const id = fgDefsId(gzSize, gridColor);
  const s = gzSize - 1;
  return `<svg width="0" height="0" style="position:absolute"><defs><g id="${id}" style="fill:${gridColor};stroke:${gridColor};"><rect width="${s}" height="${s}" x="0.5" y="0.5" rx="0" ry="0" style="stroke-width:1;fill:none"/></g></defs></svg>`;
}

type CellStyle = {
  gzSize: number;
  ljj: number;
  sampleColor: string;
  gridColor: string;
  fontPx: number;
};

function cellMargin(style: CellStyle): string {
  return `margin:0 ${style.ljj}px -1px ${style.ljj}px`;
}

function renderGridCell(style: CellStyle): string {
  const id = fgDefsId(style.gzSize, style.gridColor);
  return `<svg width="${style.gzSize}px" height="${style.gzSize}px" style="${cellMargin(style)}"><use xlink:href="#${id}" x="0" y="0"/></svg>`;
}

function renderBlankCell(style: CellStyle): string {
  return `<svg width="${style.gzSize}px" height="${style.gzSize}px" style="${cellMargin(style)}"></svg>`;
}

function renderSampleCell(ch: string, style: CellStyle): string {
  const half = style.gzSize / 2;
  return `<svg width="${style.gzSize}px" height="${style.gzSize}px" style="${cellMargin(style)}"><text x="${half}" y="${half}" stroke-width="0" fill="${escapeHtmlAttr(style.sampleColor)}" style="font-size:${style.fontPx}px;white-space:pre;text-anchor:middle;dominant-baseline:central">${escapeHtmlAttr(ch)}</text></svg>`;
}

function renderDivisionBracket(divisor: string, style: CellStyle): string {
  const w = style.gzSize * 2;
  const h = style.gzSize;
  const xEnd = w - 10;
  return `<svg width="${w}px" height="${h}px" style="${cellMargin(style)}"><text x="${xEnd}" y="${h / 2}" style="fill:${escapeHtmlAttr(style.sampleColor)};font-size:${style.fontPx}px;text-anchor:end;dominant-baseline:central">${escapeHtmlAttr(divisor)}</text><path d="M${w} 0 L${w - 4} ${h - 5} L${w - 7} ${h}" style="fill:none;stroke:${escapeHtmlAttr(style.gridColor)};stroke-width:1px"/></svg>`;
}

function hrLine(margin: string, color: string): string {
  return `<div style="height:1px;margin:${margin};background:${escapeHtmlAttr(color)};"></div>`;
}

function renderSsjsProblemHtml(ds: SsjsProblem, layout: LayoutConfig, innerW: number): string {
  const gzSize = gzSizePx(layout);
  const ljj = nqezLjjPx(layout);
  const ssljj = mmToPx((layout.mathColGapTenthsMm ?? 100) / 10);
  const sampleColor = layout.sampleColor ?? "#000000";
  const gridColor = layout.gridColor ?? "#000000";
  const fontPx = Math.round(gzSize * 0.767 * ((layout.mathFontScale ?? 90) / 90));
  const style: CellStyle = { gzSize, ljj, sampleColor, gridColor, fontPx };

  const mhg = getRowHeight(gzSize);
  ds[0] = String(ds[0]);
  ds[2] = String(ds[2]);
  ds[4] = String(ds[4]);
  if (ds[6]) ds[6] = String(ds[6]);

  let gs = ds[0].length;
  if (ds[1] === "÷") {
    gs = ds[0].length + 2;
  } else {
    if (gs < ds[2].length + 1) gs = ds[2].length + 1;
    if (gs < ds[4].length) gs = ds[4].length;
  }

  let w = getRolWidth(gs, gzSize, ljj);
  if (ds[1] === "÷" && ljj < 0) w -= ljj * 2;

  type MkhOpts = { g?: number; s?: boolean; t?: string };
  const mkh = (v: string, p: MkhOpts = {}): string => {
    const g = p.g ?? gs;
    let re = "";
    for (let i = 0; i < g; i++) {
      const ch = v[i];
      if (ch !== undefined) {
        re += p.s ? renderSampleCell(ch, style) : renderGridCell(style);
      } else {
        re = renderBlankCell(style) + re;
      }
    }
    return re;
  };

  const ssljjR = Math.round(ssljj * 10) / 10;
  let rehtml = `<div class="borderbox" style="width:${w}px;margin:10px ${ssljjR}px 0 ${ssljjR}px;vertical-align:top;">`;

  if (ds[1] === "÷") {
    const d2l = ds[4].length;
    rehtml += mkh(ds[4]);
    let chkdl = getRolWidth(gs - ds[0].length, gzSize, ljj);
    if (ljj > 0) chkdl -= ljj * 2;
    rehtml += hrLine(`5px 0 0 ${chkdl}px`, gridColor);
    rehtml += renderDivisionBracket(ds[2], style) + mkh(ds[0], { s: true, g: gs - 2 });
    rehtml += `<div style="height:5px;"></div>`;
    let f = 0;
    let jfys = ds[0][0]!;
    let dcw = Number(ds[4][0]) * Number(ds[2]);
    rehtml += mkh(String(dcw), { g: gs - ds[4].length + 1 });
    for (let o = d2l - 1; o > 0; o--) rehtml += renderBlankCell(style);

    while (Number(jfys) < dcw && ds[0][f + 1] !== undefined) {
      f++;
      jfys += ds[0][f]!;
    }
    jfys = String(Number(jfys) - dcw);

    for (let l = 1; l < d2l; l++) {
      f++;
      if (ds[0][f] === undefined) break;
      const d2l1 = d2l - l - 1;
      jfys += ds[0][f]!;
      if (Number(jfys) < Number(ds[2])) {
        if (ds[0][f + 1] !== undefined) continue;
        break;
      }
      rehtml += hrLine(
        `5px ${getRolWidth(d2l1, gzSize, ljj)}px 5px ${getRolWidth(gs - jfys.length - d2l1 - 1, gzSize, ljj)}px`,
        gridColor
      );
      rehtml += mkh(jfys, { g: gs - d2l1 });
      for (let o = d2l1; o > 0; o--) rehtml += renderBlankCell(style);
      rehtml += `<div style="height:5px;"></div>`;
      dcw = Number(ds[4][l]) * Number(ds[2]);
      rehtml += mkh(String(dcw), { g: gs - d2l1 });
      for (let o = d2l1; o > 0; o--) rehtml += renderBlankCell(style);
      jfys = String(Number(jfys) - dcw);
    }
    rehtml += hrLine(`5px 0 5px ${getRolWidth(gs - 3, gzSize, ljj)}px`, gridColor);
    rehtml += mkh(ds[6] ?? "");
  } else {
    rehtml += mkh(ds[0], { s: true });
    rehtml += renderSampleCell(ds[1], style) + mkh(ds[2], { s: true, g: gs - 1 });
    rehtml += hrLine("5px 0", gridColor);
    const d2l = ds[2].length;
    if (ds[1] === "×" && d2l > 1) {
      for (let l = 0; l < d2l; l++) {
        const digit = Number(ds[2][d2l - l - 1]);
        const dcw = digit * Number(ds[0]);
        rehtml += mkh(String(dcw), { g: gs - l });
        for (let o = l; o > 0; o--) rehtml += renderBlankCell(style);
        if (l + 1 < d2l) rehtml += `<div style="height:5px;"></div>`;
      }
      rehtml += hrLine("5px 0", gridColor);
    }
    rehtml += mkh(ds[4]);
  }
  rehtml += "</div>";
  void innerW;
  return rehtml;
}

type SsjsRowPack = { html: string; height: number };

function packProblemRows(
  problemHtml: string[],
  layout: LayoutConfig,
  innerW: number
): SsjsRowPack[] {
  const gzSize = gzSizePx(layout);
  const ljj = nqezLjjPx(layout);
  const ssljj = mmToPx((layout.mathColGapTenthsMm ?? 100) / 10);

  const rows: SsjsRowPack[] = [];
  let scrhtml = "";
  let scrw = 0;
  let rowH = 0;

  for (const html of problemHtml) {
    const wMatch = html.match(/width:(\d+(?:\.\d+)?)px/);
    const w = wMatch ? Number(wMatch[1]) : getRolWidth(3, gzSize, ljj);
    if (scrw + w + ssljj * 2 > innerW && scrhtml) {
      rows.push({
        html: `<div class="ssjslxt-row">${scrhtml}</div>`,
        height: rowH,
      });
      scrhtml = "";
      scrw = 0;
      rowH = 0;
    }
    scrhtml += html;
    scrw += w + ssljj * 2;
    const hEst = mhgEstimate(html);
    if (hEst > rowH) rowH = hEst;
  }
  if (scrhtml) {
    rows.push({
      html: `<div class="ssjslxt-row">${scrhtml}</div>`,
      height: rowH,
    });
  }
  return rows;
}

function mhgEstimate(html: string): number {
  const gz = html.match(/width="(\d+)px"/);
  const gzSize = gz ? Number(gz[1]) : 30;
  return gzSize * 3 + 21;
}

function packRowsIntoPages(
  rows: SsjsRowPack[],
  layout: LayoutConfig,
  contentH: number
): string[][] {
  const rowGap = mmToPx((layout.mathRowGapTenthsMm ?? 80) / 10);
  const pages: string[][] = [];
  let page: string[] = [];
  let used = 0;

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i]!;
    const gap = page.length > 0 ? rowGap : 0;
    if (page.length > 0 && used + gap + row.height > contentH) {
      pages.push(page);
      page = [];
      used = 0;
    }
    if (page.length > 0) {
      page.push(`<div style="height:${Math.round(rowGap)}px;clear:both;"></div>`);
      used += gap;
    }
    page.push(row.html);
    used += row.height;
  }
  if (page.length) pages.push(page);
  if (!pages.length) pages.push([]);
  return pages;
}

export function ssjslxtContentMetrics(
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

export function buildSsjsProblemList(words: string, layout: LayoutConfig): SsjsProblem[] {
  const { range, custom } = parseSsjsWordsRange(words);
  const count = Math.max(1, layout.mathProblemCount ?? 30);
  const op = layout.mathOperator ?? "×";
  const out: SsjsProblem[] = [];

  for (let i = 0; i < count; i++) {
    if (custom[i]) {
      out.push(custom[i]!);
      continue;
    }
    out.push(makeSsjsProblem(range, pickOperator(op)));
  }
  return out;
}

function renderSsjslxtBodyInner(
  rowHtmlChunks: string[],
  layout: LayoutConfig
): string {
  const gzSize = gzSizePx(layout);
  const gridColor = layout.gridColor ?? "#000000";
  return `${renderFgDefs(gzSize, gridColor)}${rowHtmlChunks.join("")}`;
}

export function layoutSsjslxtPages(
  problems: SsjsProblem[],
  layout: LayoutConfig,
  innerW: number,
  contentH: number
): string[][] {
  const htmlList = problems.map((p) => renderSsjsProblemHtml(p, layout, innerW));
  const rows = packProblemRows(htmlList, layout, innerW);
  return packRowsIntoPages(rows, layout, contentH);
}

export function buildSsjslxtPage(
  layout: LayoutConfig,
  rowHtmlChunks: string[],
  pageIndex: number,
  paperKey: keyof typeof PAPER_MM,
  title?: string,
  headContent?: string
): string {
  const metrics = ssjslxtContentMetrics(layout, paperKey, !!title, headContent);
  const bodyInner = renderSsjslxtBodyInner(rowHtmlChunks, layout);
  const bodyHtml = [
    `<div class="cont ssjslxt-band kaiti" style="position:absolute;left:${metrics.contentX}px;top:${metrics.startY}px;width:${metrics.innerW}px;height:${metrics.contentH}px;overflow:visible;z-index:100;line-height:normal;font-size:16px">`,
    bodyInner,
    `</div>`,
  ].join("");

  const headSlots = parseNqezHeadSlots(headContent);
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
    footHtml: undefined,
  });
}

export function generateSsjslxtWordsString(layout: LayoutConfig): string {
  const min = layout.mathMin ?? 10;
  const max = layout.mathMax ?? 90;
  const cap = layout.mathResultMax ?? 99;
  if (cap > 0) return `${min},${max},${cap}`;
  return `${min},${max}`;
}