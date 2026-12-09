import { mmToPx } from "./grid.js";
import { allKoujuePhrases } from "./jiujiukoujue.js";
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
import type { JiujiuBlankProduct, JiujiuMode, LayoutConfig } from "./types.js";

/** 积留空开启时的占位；未开启则返回 null（显示乘积数值） */
export function resolveJiujiuBlankProduct(layout: LayoutConfig): JiujiuBlankProduct | null {
  if (!layout.jiujiuBlankTable) return null;
  return layout.jiujiuBlankProduct ?? "empty";
}

function productCellLabel(product: number, blank: JiujiuBlankProduct | null): string {
  if (blank === null) return String(product);
  if (blank === "question") return "?";
  return "";
}

const CARTOON_FONT =
  '"Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", KaiTi, sans-serif';

interface JiujiuFactorSwatch {
  header: string;
  headerShadow: string;
  headerText: string;
  band: string;
  bandShadow: string;
  guide: string;
}

/** 因数 1～9：固定高辨识度色板（红→橙→黄→绿→青→蓝→紫→玫红，互不相近） */
const JIUJIU_FACTOR_SWATCHES: JiujiuFactorSwatch[] = [
  {
    header: "#000",
    headerShadow: "#000",
    headerText: "#fff",
    band: "#eee",
    bandShadow: "#999",
    guide: "#999",
  },
  {
    header: "#E03131",
    headerShadow: "#C22525",
    headerText: "#ffffff",
    band: "#FF6B6B",
    bandShadow: "#C92A2A",
    guide: "#C92A2A",
  },
  {
    header: "#E8590C",
    headerShadow: "#D9480F",
    headerText: "#ffffff",
    band: "#FF922B",
    bandShadow: "#E8590C",
    guide: "#D9480F",
  },
  {
    header: "#F08C00",
    headerShadow: "#E67700",
    headerText: "#ffffff",
    band: "#FFC078",
    bandShadow: "#E67700",
    guide: "#E67700",
  },
  {
    header: "#5C940D",
    headerShadow: "#4C7A0A",
    headerText: "#ffffff",
    band: "#94D82D",
    bandShadow: "#5C940D",
    guide: "#4C7A0A",
  },
  {
    header: "#099268",
    headerShadow: "#087F5B",
    headerText: "#ffffff",
    band: "#38D9A9",
    bandShadow: "#099268",
    guide: "#087F5B",
  },
  {
    header: "#0C8599",
    headerShadow: "#0B7285",
    headerText: "#ffffff",
    band: "#3BC9DB",
    bandShadow: "#0B7285",
    guide: "#0B7285",
  },
  {
    header: "#1971C2",
    headerShadow: "#1864AB",
    headerText: "#ffffff",
    band: "#4DABF7",
    bandShadow: "#1864AB",
    guide: "#1864AB",
  },
  {
    header: "#6741D9",
    headerShadow: "#5F3DC4",
    headerText: "#ffffff",
    band: "#9775FA",
    bandShadow: "#5F3DC4",
    guide: "#5F3DC4",
  },
  {
    header: "#C2255C",
    headerShadow: "#A61E4D",
    headerText: "#ffffff",
    band: "#F783AC",
    bandShadow: "#A61E4D",
    guide: "#A61E4D",
  },
];

function factorSwatch(factor: number): JiujiuFactorSwatch {
  const f = Math.max(1, Math.min(9, Math.round(factor)));
  return JIUJIU_FACTOR_SWATCHES[f]!;
}

interface JiujiuPaint {
  bg: string;
  text: string;
  shadow: string;
  cellExtra?: string;
}

/** 表头：高饱和纯色块 */
function paintForFactorHeader(factor: number): JiujiuPaint {
  const s = factorSwatch(factor);
  const cellExtra =
    factor === 3
      ? "text-shadow:0 0 2px rgba(0,0,0,0.5),0 1px 2px rgba(0,0,0,0.45)"
      : undefined;
  return { bg: s.header, text: s.headerText, shadow: s.headerShadow, cellExtra };
}

/** 乘积格：上＝行（顶边横行 col），下＝列（左侧竖列 row），与边头 header 同色。 */
function paintForProductFactors(row: number, col: number): JiujiuPaint {
  const rowPaint = factorSwatch(row);
  const colPaint = factorSwatch(col);
  const rowHeaderOnTop = colPaint.header;
  const colHeaderOnBottom = rowPaint.header;
  const bg = `linear-gradient(180deg,${rowHeaderOnTop} 0%,${rowHeaderOnTop} 50%,${colHeaderOnBottom} 50%,${colHeaderOnBottom} 100%)`;
  const shadow = row >= col ? rowPaint.headerShadow : colPaint.headerShadow;
  return {
    bg,
    text: "#ffffff",
    shadow,
    cellExtra:
      "text-shadow:0 0 2px #000,0 0 4px rgba(0,0,0,0.55),0 1px 2px rgba(0,0,0,0.75)",
  };
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function jiujiuContentMetrics(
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
  return {
    width,
    height,
    box,
    startY,
    contentH,
    contentX,
    innerW,
    marginR: box.marginR,
    marginB: box.marginB,
  };
}

export type JiujiuPagePart = "table" | "koujue";

function baseFontPx(layout: LayoutConfig, koujuePage = false): number {
  const scale = (layout.mathFontScale ?? 100) / 100;
  return Math.round((koujuePage ? 14 : 11) * scale);
}

function jiujiuCardPadX(): number {
  return mmToPx(2) + 2;
}

function jiujiuCardPadY(): number {
  return mmToPx(2);
}

/** 外框阴影、描边与亚像素取整留白，避免预览/打印右侧裁切 */
const JIUJIU_LAYOUT_SAFETY_PX = 8;

function tableMetrics(
  layout: LayoutConfig,
  innerW: number,
  contentH: number,
  fullPage: boolean
): { cell: number; gap: number; fontPx: number; gridW: number } {
  const scale = (layout.mathFontScale ?? 100) / 100;
  const gap = Math.round((fullPage ? 6 : 5) * scale);
  const cols = 10;
  const rows = 10;
  const widthBudget =
    innerW - jiujiuCardPadX() * 2 - JIUJIU_LAYOUT_SAFETY_PX;
  const maxByWidth = Math.floor((widthBudget - gap * (cols - 1)) / cols);
  const cardPadY = jiujiuCardPadY() * 2;
  const heightBudget = contentH * (fullPage ? 0.94 : 0.88) - cardPadY - JIUJIU_LAYOUT_SAFETY_PX;
  const maxByHeight = Math.floor((heightBudget - gap * (rows - 1)) / rows);
  const cap = fullPage ? 72 : 56;
  const floor = fullPage ? 40 : 36;
  const cell = Math.max(floor, Math.min(cap, maxByWidth, maxByHeight));
  const fontPx = Math.round(cell * 0.46 * scale);
  const gridW = cell * cols + gap * (cols - 1);
  return { cell, gap, fontPx, gridW };
}

const JIUJIU_CELL_STYLE_TAG = `<style>.jiujiu-table-cartoon .jiujiu-cell{display:grid!important;place-items:center!important;box-sizing:border-box;padding:0;margin:0;text-align:center!important}.jiujiu-table-cartoon .jiujiu-cell-inner{display:block;width:100%;margin:0;padding:0;text-align:center!important;line-height:1;font-variant-numeric:tabular-nums}.jiujiu-table-cartoon .jiujiu-axis{position:absolute;pointer-events:none;z-index:12;border-radius:999px;box-sizing:border-box}.jiujiu-table-cartoon .jiujiu-axis-v{background:linear-gradient(180deg,#b197fc 0%,#7950f2 38%,#6741d9 100%);box-shadow:0 1px 4px rgba(95,61,196,0.42),inset 0 1px 0 rgba(255,255,255,0.55)}.jiujiu-table-cartoon .jiujiu-axis-h{background:linear-gradient(90deg,#b197fc 0%,#7950f2 38%,#6741d9 100%);box-shadow:0 1px 4px rgba(95,61,196,0.42),inset 0 0 1px rgba(255,255,255,0.5)}.jiujiu-table-cartoon .jiujiu-axis-joint{border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff 0%,#b197fc 22%,#6741d9 70%,#5f3dc4 100%);box-shadow:0 1px 5px rgba(95,61,196,0.5),0 0 0 2px rgba(255,255,255,0.9)}</style>`;

function cellStyle(opts: {
  w: number;
  h: number;
  bg: string;
  color: string;
  shadow: string;
  fontPx: number;
  bold?: boolean;
  radius?: number;
  extra?: string;
}): string {
  const r = opts.radius ?? Math.max(8, Math.round(opts.w * 0.22));
  return [
    `width:${opts.w}px`,
    `height:${opts.h}px`,
    `min-width:${opts.w}px`,
    `min-height:${opts.h}px`,
    `border-radius:${r}px`,
    `background:${opts.bg}`,
    `color:${opts.color}`,
    `font-size:${opts.fontPx}px`,
    `font-weight:${opts.bold !== false ? 700 : 600}`,
    `font-family:${CARTOON_FONT}`,
    `display:grid`,
    `place-items:center`,
    `place-content:center`,
    `text-align:center`,
    `box-sizing:border-box`,
    `box-shadow:0 ${Math.max(2, Math.round(opts.w * 0.06))}px 0 ${opts.shadow}`,
    `border:2px solid rgba(255,255,255,0.95)`,
    `padding:0`,
    `margin:0`,
    `overflow:hidden`,
    opts.extra ?? "",
  ].join(";");
}

function renderJiujiuCell(label: string, opts: Parameters<typeof cellStyle>[0]): string {
  const innerFs = opts.fontPx;
  return `<div class="jiujiu-cell" style="${cellStyle(opts)}"><span class="jiujiu-cell-inner" style="font-size:${innerFs}px;line-height:${innerFs}px;color:inherit;font-weight:inherit">${escapeHtml(label)}</span></div>`;
}

function renderNumericTable(
  layout: LayoutConfig,
  productBlank: JiujiuBlankProduct | null,
  innerW: number,
  contentH: number,
  fullPage: boolean
): string {
  const { cell, gap, fontPx, gridW } = tableMetrics(layout, innerW, contentH, fullPage);
  const headerFont = Math.round(fontPx * 0.95);
  const cells: string[] = [];

  // 左上角 ×
  cells.push(
    renderJiujiuCell("×", {
      w: cell,
      h: cell,
      bg: `linear-gradient(145deg,${factorSwatch(3).header},${factorSwatch(1).header})`,
      color: "#fff",
      shadow: factorSwatch(1).headerShadow,
      fontPx: Math.round(fontPx * 1.1),
      radius: Math.round(cell * 0.3),
    })
  );

  for (let c = 1; c <= 9; c++) {
    const hdr = paintForFactorHeader(c);
    cells.push(
      renderJiujiuCell(String(c), {
        w: cell,
        h: cell,
        bg: hdr.bg,
        color: hdr.text,
        shadow: hdr.shadow,
        fontPx: headerFont,
        extra: hdr.cellExtra,
      })
    );
  }

  for (let row = 1; row <= 9; row++) {
    const rowHdr = paintForFactorHeader(row);
    cells.push(
      renderJiujiuCell(String(row), {
        w: cell,
        h: cell,
        bg: rowHdr.bg,
        color: rowHdr.text,
        shadow: rowHdr.shadow,
        fontPx: headerFont,
        extra: rowHdr.cellExtra,
      })
    );
    for (let col = 1; col <= 9; col++) {
      if (col > row) {
        cells.push(
          `<div aria-hidden="true" style="width:${cell}px;height:${cell}px;min-width:${cell}px;min-height:${cell}px;border-radius:${Math.round(cell * 0.2)}px;background:repeating-linear-gradient(-45deg,#eef1f4,#eef1f4 4px,#dde2e8 4px,#dde2e8 8px);opacity:0.85;box-sizing:border-box"></div>`
        );
        continue;
      }
      const product = row * col;
      const paint = paintForProductFactors(row, col);
      const inner = productCellLabel(product, productBlank);
      const isSquare = row === col;
      const squareOutline = isSquare ? `outline:3px solid #14191f;outline-offset:-1px` : "";
      const extra = [paint.cellExtra ?? "", squareOutline].filter(Boolean).join(";");
      cells.push(
        renderJiujiuCell(inner, {
          w: cell,
          h: cell,
          bg: paint.bg,
          color: paint.text,
          shadow: paint.shadow,
          fontPx,
          extra: extra || undefined,
        })
      );
    }
  }

  const wrapPadY = jiujiuCardPadY();
  const wrapPadX = jiujiuCardPadX();
  const rows = 10;
  const gridH = cell * rows + gap * (rows - 1);
  const cardW = gridW + wrapPadX * 2;
  /** 表头 / 乘积区分界：落在行、列间隙正中（CSS grid gap 中线） */
  const gapMidX = cell + gap / 2;
  const gapMidY = cell + gap / 2;
  const lineW = Math.max(2, Math.min(Math.round(gap * 0.42), 4));
  const jointD = Math.max(lineW + 3, Math.round(gap * 0.72));
  const lineHalf = lineW / 2;
  const jointHalf = jointD / 2;
  const showAxisLines = layout.jiujiuShowAxisLines !== false;
  const dividerHtml = showAxisLines
    ? [
        `<div aria-hidden="true" class="jiujiu-axis jiujiu-axis-v" style="left:${gapMidX - lineHalf}px;top:${gapMidY}px;width:${lineW}px;height:${gridH - gapMidY}px"></div>`,
        `<div aria-hidden="true" class="jiujiu-axis jiujiu-axis-h" style="left:${gapMidX}px;top:${gapMidY - lineHalf}px;width:${gridW - gapMidX}px;height:${lineW}px"></div>`,
        `<div aria-hidden="true" class="jiujiu-axis jiujiu-axis-joint" style="left:${gapMidX - jointHalf}px;top:${gapMidY - jointHalf}px;width:${jointD}px;height:${jointD}px"></div>`,
      ].join("")
    : "";
  return [
    JIUJIU_CELL_STYLE_TAG,
    `<div class="jiujiu-table-cartoon" style="margin:0 auto;padding:${wrapPadY}px ${wrapPadX}px;border-radius:${Math.round(cell * 0.35)}px;background:#ffffff;box-shadow:0 4px 14px rgba(0,0,0,0.1);width:${cardW}px;max-width:100%;box-sizing:border-box">`,
    `<div class="jiujiu-grid-wrap" style="position:relative;width:${gridW}px;height:${gridH}px;margin:0 auto">`,
    `<div style="display:grid;grid-template-columns:repeat(10,${cell}px);gap:${gap}px;width:${gridW}px;max-width:100%">`,
    cells.join(""),
    `</div>`,
    dividerHtml,
    `</div></div>`,
  ].join("");
}

function renderPhraseLine(
  text: string,
  layout: LayoutConfig,
  traceIndex: number,
  koujuePage: boolean
): string {
  const fs = baseFontPx(layout, koujuePage);
  const isSample = traceIndex === 0;
  const color = isSample
    ? (layout.sampleColor ?? "#495057")
    : (layout.traceColor ?? "#cccccc");
  const opacity = isSample ? 1 : 0.85;
  return `<div style="width:100%;font-size:${fs}px;line-height:1.6;color:${escapeHtml(color)};opacity:${opacity};font-family:${CARTOON_FONT};text-align:center;white-space:nowrap">${escapeHtml(text)}</div>`;
}

function renderKoujueColumns(
  layout: LayoutConfig,
  traceRows: number,
  koujuePage: boolean
): string {
  const phrases = allKoujuePhrases();
  const cols = 3;
  const perCol = Math.ceil(phrases.length / cols);
  const colChunks: string[][] = [];
  for (let c = 0; c < cols; c++) {
    colChunks.push(phrases.slice(c * perCol, (c + 1) * perCol));
  }
  const colAccents = [
    factorSwatch(1).header,
    factorSwatch(5).header,
    factorSwatch(8).header,
  ];
  const colHtml = colChunks.map((chunk, ci) => {
    const accent = colAccents[ci] ?? "#888";
    const lines: string[] = [];
    for (const phrase of chunk) {
      const repeats = Math.max(1, traceRows + 1);
      for (let t = 0; t < repeats; t++) {
        lines.push(renderPhraseLine(phrase, layout, t, koujuePage));
      }
    }
    return `<div style="flex:1;min-width:0;padding:10px 12px;box-sizing:border-box;background:rgba(255,255,255,0.65);border-radius:12px;border-left:4px solid ${accent};text-align:center">${lines.join("")}</div>`;
  });
  return `<div style="display:flex;width:100%;align-items:flex-start;justify-content:center;gap:10px">${colHtml.join("")}</div>`;
}

function renderBody(
  layout: LayoutConfig,
  innerW: number,
  contentH: number,
  part: JiujiuPagePart
): string {
  const productBlank = resolveJiujiuBlankProduct(layout);
  const traceRows = Math.max(0, layout.traceRows ?? 0);
  const blocks: string[] = [];

  if (part === "table") {
    blocks.push(
      `<div data-jiujiu-table style="flex-shrink:0;display:flex;justify-content:center;width:100%">${renderNumericTable(layout, productBlank, innerW, contentH, true)}</div>`
    );
  } else {
    blocks.push(
      `<div style="width:100%;max-width:100%;flex:1;min-height:0;overflow:auto;text-align:center">${renderKoujueColumns(layout, traceRows, true)}</div>`
    );
  }

  const justify = part === "table" ? "center" : "flex-start";
  return `<div class="jiujiu-sheet" style="display:flex;flex-direction:column;align-items:center;justify-content:${justify};width:100%;height:100%;box-sizing:border-box;overflow:hidden">${blocks.join("")}</div>`;
}

export function buildJiujiuPage(
  layout: LayoutConfig,
  pageIndex: number,
  paperKey: keyof typeof PAPER_MM,
  title: string | undefined,
  headContent: string | undefined,
  part: JiujiuPagePart
): string {
  const metrics = jiujiuContentMetrics(layout, paperKey, !!title, headContent);
  const headSlots = parseNqezHeadSlots(headContent);
  const bodyInner = renderBody(layout, metrics.innerW, metrics.contentH, part);
  const bodyHtml = [
    `<div class="cont jiujiu-band" style="position:absolute;left:${metrics.contentX}px;top:${metrics.startY}px;width:${metrics.innerW}px;height:${metrics.contentH}px;overflow:hidden;z-index:3">`,
    bodyInner,
    `</div>`,
  ].join("");

  const titleFs = part === "table" ? 18 : 16;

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
      ? renderPageTitleHtml(
          metrics.width,
          metrics.box.marginT * 0.5,
          title,
          layout.sampleColor ?? factorSwatch(9).header,
          titleFs
        )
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

/** `combined`：第 1 页大表、第 2 页口诀；`table` / `koujue` 各单页 */
export function buildJiujiuPages(
  layout: LayoutConfig,
  paperKey: keyof typeof PAPER_MM,
  titles?: string[],
  headContent?: string
): string[] {
  const mode: JiujiuMode = layout.jiujiuMode ?? "combined";
  const mainTitle = titles?.[0] ?? "九九乘法口诀表";
  if (mode === "combined") {
    const koujueTitle = titles?.[1] ?? "乘法口诀（45句）";
    return [
      buildJiujiuPage(layout, 0, paperKey, mainTitle, headContent, "table"),
      buildJiujiuPage(layout, 1, paperKey, koujueTitle, headContent, "koujue"),
    ];
  }
  const part: JiujiuPagePart = mode === "table" ? "table" : "koujue";
  return [buildJiujiuPage(layout, 0, paperKey, mainTitle, headContent, part)];
}