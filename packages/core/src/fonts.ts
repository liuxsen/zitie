import { HWY_PINYIN_WOFF_BASE64 } from "./hwyPinyinFontBase64.js";

/**
 * nqez `/class/zitie/css/fonts.css`：
 * `.kaiti { font-family: '文鼎ＰＬ简中楷'; }`
 * 编辑区预览栈：Kaiti SC, STKaiti, KaiTi, AR PL UKai CN, …
 *
 * 带笔顺描红主字形应使用 hanzi-writer-data 矢量（源自 Arphic AR PL KaitiM GB，
 * 与「文鼎 PL 简中楷」同源），勿用 CSS 字体替代笔顺 path。
 */
export const NQEZ_KAITI_FONT_STACK =
  "'文鼎ＰＬ简中楷', 'AR PL UKai CN', 'AR PL KaitiM GB', 'Kaiti SC', STKaiti, KaiTi, 'LXGW WenKai', serif";

/** nqez 格子 SVG 符号边长约 56px（#tzg-56）；默认 `gzSize` 常为 57 */
export const NQEZ_GRID_CELL_PX = 56;

/** `gezi.js` → `gettransform` 内固定系数 `h = .82 * zoom * zi` */
export const NQEZ_HANZI_FILL_RATIO = 0.82;
export const NQEZ_HANZI_DEFAULT_ZOOM = 1;

export interface NqezHanziTransformOpts {
  sizeh?: number;
  zoom?: number;
  xpyn?: number;
  height?: number;
}

/**
 * 对标 nqez `gezi.js` → `gettransform`（练格内 `<g transform>`，非手写 padding 估算）。
 * size=56 → translate(5.04, 45.54) scale(0.045)；size=57 依式四舍五入。
 */
export function nqezHanziTransform(
  size: number,
  opts?: NqezHanziTransformOpts
): { dx: number; dy: number; scale: number } {
  const sizeh = opts?.sizeh ?? size;
  const xpyn = opts?.xpyn ?? 0;
  let zi = 1;
  let e = 0;
  if (opts?.height !== undefined) {
    zi = Math.round((opts.height / size) * 100) / 100;
    e = Math.round(((1 - zi) * sizeh) / 2 * 100) / 100;
  }
  const zoom = opts?.zoom ?? NQEZ_HANZI_DEFAULT_ZOOM;
  const h = NQEZ_HANZI_FILL_RATIO * zoom * zi;
  const l = Math.round(((size - size * h) / 2) * 1000) / 1000;
  const n = Math.round((size / 1024) * h * 1000) / 1000;
  const o = Math.round((900 * n + l - e + (sizeh - size)) * 1000) / 1000;
  return { dx: l + xpyn, dy: o, scale: n };
}

/** 56px 练格实测值，与 {@link nqezHanziTransform}(56) 一致 */
export const NQEZ_TZG_56_TRANSFORM = nqezHanziTransform(NQEZ_GRID_CELL_PX);

/** nqez 横条笔顺 `svg 26×26`（`wuGebs` / ciyusz 词眉，ego 从 DOM 抓取） */
export const NQEZ_STRIP_26_TRANSFORM = { dx: 2.34, dy: 21.24, scale: 0.021 } as const;

/** nqez `#pyg-56-*-28` 拼音四线三格（`gezi.js` → `pyZi` / `pinYinGeZi`） */
export const NQEZ_PYG_28_H_PX = 28;
/** 与 nqez `.pyfont` 一致；预览页需加载 `/fonts/HwyPinyin.woff` */
export const NQEZ_PYFONT_STACK = "hy-py, Arial, sans-serif";
/** 无 hy-py 时相对原站 y 略下移（约 4px）；预览已内置 HwyPinyin.woff 时为 0 */
export const NQEZ_PYG_FALLBACK_Y_NUDGE_PX = 0;

/** nqez `pyZi`：`parseInt(l/3*1.85)` → 28px 格为 17px */
export function nqezPyg28FontPx(heightPx = NQEZ_PYG_28_H_PX): number {
  return parseInt(String((heightPx / 3) * 1.85), 10);
}

/**
 * nqez `pyZi` 基线（相对格顶）：`Math.round(l/2*86)/100` → 28px 为 12.04。
 * 与 hy-py 配套，实现四线三格占格规范，勿改用 CSS 垂直居中。见 docs/PINYIN_FOUR_LINE_SPEC.md。
 */
export function nqezPyg28TextDy(heightPx = NQEZ_PYG_28_H_PX, yNudgePx = NQEZ_PYG_FALLBACK_Y_NUDGE_PX): number {
  return Math.round((heightPx / 2) * 86) / 100 + yNudgePx;
}

/** 28px 拼音格横坐标：`10*size/20` → 56 宽为 28 */
export function nqezPyg28TextDx(widthPx: number): number {
  return (10 * widthPx) / 20;
}

/** 页内 SVG 嵌入 hy-py，避免仅外链 CSS 时拼音基线回落 Arial */
export function svgPyfontDefs(): string {
  const src = `url(data:font/woff;base64,${HWY_PINYIN_WOFF_BASE64}) format("woff")`;
  return [
    `<defs>`,
    `<style type="text/css"><![CDATA[`,
    `@font-face{font-family:hy-py;src:${src};font-display:swap;}`,
    `.pyfont{font-family:hy-py,Arial,sans-serif;text-anchor:middle;dominant-baseline:central;}`,
    `]]></style>`,
    `</defs>`,
  ].join("");
}