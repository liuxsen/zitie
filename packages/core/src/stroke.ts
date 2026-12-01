import {
  nqezHanziTransform,
  NQEZ_STRIP_26_TRANSFORM,
} from "./fonts.js";

/** hanzi-writer-data / Make Me A Hanzi 笔画结构（坐标系 1024×1024） */
export interface HanziStrokeData {
  strokes: string[];
  medians: number[][][];
}

const HANZI_VIEW = 1024;
const CELL_PADDING_RATIO = 0.12;

function resolveHanziCellTransform(
  x: number,
  y: number,
  cellPx: number,
  mode: {
    /** 禁用 nqez `gettransform`，回退为留白缩放 */
    nqezTzg56?: boolean;
    nqezStrip26?: boolean;
    cellPaddingRatio?: number;
  }
): { tx: number; tyFlip: number; pathScale: number } {
  const strip = NQEZ_STRIP_26_TRANSFORM;
  if (mode.nqezStrip26) {
    return {
      tx: x + strip.dx,
      tyFlip: y + strip.dy,
      pathScale: strip.scale,
    };
  }

  if (mode.nqezTzg56 === false) {
    const pad = cellPx * (mode.cellPaddingRatio ?? CELL_PADDING_RATIO);
    const inner = cellPx - pad * 2;
    return {
      tx: x + pad,
      tyFlip: y + pad + inner,
      pathScale: inner / HANZI_VIEW,
    };
  }

  const { dx, dy, scale } = nqezHanziTransform(cellPx);
  return {
    tx: x + dx,
    tyFlip: y + dy,
    pathScale: scale,
  };
}

function medianCenter(median: number[][]): [number, number] | null {
  if (!median?.length) return null;
  const mid = median[Math.floor(median.length / 2)];
  if (!mid || mid.length < 2) return null;
  return [mid[0], mid[1]];
}

/**
 * 在田字格内绘制笔画路径；strokeLimit 为 1-based，表示 cumulative 笔画数。
 */
export function renderHanziStrokesSvg(
  data: HanziStrokeData,
  x: number,
  y: number,
  cellPx: number,
  opts: {
    fill: string;
    opacity: number;
    strokeLimit?: number;
    showStrokeNumbers?: boolean;
    cellPaddingRatio?: number;
    nqezTzg56?: boolean;
  }
): string {
  const { tx, tyFlip, pathScale: scale } = resolveHanziCellTransform(
    x,
    y,
    cellPx,
    opts
  );

  const limit =
    opts.strokeLimit === undefined
      ? data.strokes.length
      : Math.min(opts.strokeLimit, data.strokes.length);

  const parts: string[] = [
    `<g transform="translate(${tx} ${tyFlip}) scale(${scale} ${-scale})">`,
  ];

  for (let i = 0; i < limit; i++) {
    parts.push(
      `<path d="${data.strokes[i]}" fill="${opts.fill}" fill-opacity="${opts.opacity}" stroke="none"/>`
    );
  }
  parts.push("</g>");

  if (opts.showStrokeNumbers) {
    for (let i = 0; i < limit; i++) {
      const center = medianCenter(data.medians[i]);
      if (!center) continue;
      const [px, py] = center;
      const sx = tx + px * scale;
      const sy = tyFlip - py * scale;
      const fs = Math.max(8, cellPx * 0.11);
      parts.push(
        `<text x="${sx}" y="${sy}" font-size="${fs}" text-anchor="middle" dominant-baseline="middle" fill="#c0392b" font-family="Arial,sans-serif">${i + 1}</text>`
      );
    }
  }

  return parts.join("\n");
}

/** 逐笔累加：前 n-1 笔浅色，当前笔高亮（E字帖格子笔顺） */
export function renderHanziStrokesLayered(
  data: HanziStrokeData,
  x: number,
  y: number,
  cellPx: number,
  strokeCount: number,
  styles: {
    priorFill: string;
    priorOpacity: number;
    lastFill: string;
    lastOpacity: number;
    uniform?: boolean;
    cellPaddingRatio?: number;
    /** 默认走 nqez `gettransform`；仅 `false` 时用留白缩放 */
    nqezTzg56?: boolean;
    nqezStrip26?: boolean;
  }
): string {
  const count = Math.min(Math.max(0, strokeCount), data.strokes.length);
  const { tx, tyFlip, pathScale } = resolveHanziCellTransform(x, y, cellPx, styles);

  const parts: string[] = [
    `<g transform="translate(${tx} ${tyFlip}) scale(${pathScale} ${-pathScale})">`,
  ];

  for (let i = 0; i < count; i++) {
    const isLast = !styles.uniform && i === count - 1;
    const fill = isLast ? styles.lastFill : styles.priorFill;
    const opacity = isLast ? styles.lastOpacity : styles.priorOpacity;
    parts.push(
      `<path d="${data.strokes[i]}" fill="${fill}" fill-opacity="${opacity}" stroke="none"/>`
    );
  }
  parts.push("</g>");
  return parts.join("\n");
}