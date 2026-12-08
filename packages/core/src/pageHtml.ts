/**
 * nqez 页级 DOM：页眉/边框/标题用 HTML；格子与笔顺才放在 SVG 层。
 */

export interface NqezPageWrapOptions {
  width: number;
  height: number;
  /** 无根 `<svg>` 标签，仅格子/笔顺等矢量片段 */
  bodySvgInner: string;
  /** ensxsg 等：对标 nqez `.cont` HTML 字带（勿塞 foreignObject） */
  bodyHtml?: string;
  headHtml?: string;
  titleHtml?: string;
  borderHtml?: string;
  footHtml?: string;
}

export function wrapNqezPageHtml(opts: NqezPageWrapOptions): string {
  const { width, height, bodySvgInner } = opts;
  return [
    `<div class="nqez-page paper page" style="position:relative;width:${width}px;height:${height}px;background:#fff;overflow:hidden">`,
    opts.headHtml ?? "",
    opts.borderHtml ?? "",
    opts.titleHtml ?? "",
    opts.bodyHtml ?? "",
    bodySvgInner
      ? [
          `<svg xmlns="http://www.w3.org/2000/svg" class="nqez-glyphs" style="position:absolute;left:0;top:0;display:block;z-index:3" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">`,
          bodySvgInner,
          `</svg>`,
        ].join("\n")
      : "",
    opts.footHtml ?? "",
    `</div>`,
  ].join("\n");
}

export function renderPageTitleHtml(
  pageWidth: number,
  topPx: number,
  title: string,
  color = "#333",
  fontSizePx = 14
): string {
  const esc = title
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  return `<div class="pagetitle" style="position:absolute;left:0;top:${topPx}px;width:${pageWidth}px;text-align:center;font-size:${fontSizePx}px;color:${color};font-family:KaiTi,serif;z-index:2;line-height:1.2">${esc}</div>`;
}

export function renderPageFootHtml(
  pageWidth: number,
  marginR: number,
  marginB: number,
  pageHeight: number,
  pageIndex: number
): string {
  const bottom = marginB * 0.4;
  return `<div class="footcont page-num" style="position:absolute;right:${marginR}px;bottom:${bottom}px;font-size:9px;color:#aaa;font-family:KaiTi,serif;z-index:2;background:transparent">第 ${pageIndex + 1} 页</div>`;
}