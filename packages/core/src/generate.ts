import { gridLinesSvg, mmToPx } from "./grid.js";
import { paperCssPixels, PAPER_MM } from "./paper.js";
import {
  buildArticleGridPage,
  paginateArticleChars,
} from "./articleGridLayout.js";
import {
  buildBihuajializiPage,
  bihuajializiStrokeChars,
  expandBihuajializiItems,
  paginateBihuajializiItems,
  parseBihuajializiWords,
} from "./bihuajializiLayout.js";
import {
  buildCiyuszPage,
  ciyuszAllChars,
  paginateCiyuszWords,
  parseCiyuszWords,
} from "./ciyuszLayout.js";
import {
  buildPyzdyszlxPage,
  paginatePyzdyszlxChars,
  parsePyzdyszlxWords,
} from "./pyzdyszlxLayout.js";
import { buildStrokeBandPage, paginateStrokeBandChars } from "./strokeBandLayout.js";
import {
  buildEnsxsgPage,
  paginateEnsxsgBlocks,
  parseEnsxsgLines,
} from "./ensxsgLayout.js";
import {
  buildMathFillPage,
  ensureMathProblemList,
  mathProblemsPerPage,
  paginateMathProblems,
} from "./mathFillLayout.js";
import {
  buildCsfjsfPage,
  csfjsfContentMetrics,
  ensureCsfjsfProblems,
  paginateCsfjsfProblems,
} from "./csfjsfLayout.js";
import {
  buildSsjsProblemList,
  buildSsjslxtPage,
  layoutSsjslxtPages,
  ssjslxtContentMetrics,
} from "./ssjslxtLayout.js";
import { buildJiujiuPages } from "./jiujiukoujueLayout.js";
import { parseSxydsztWords } from "./sxydsztWords.js";
import { renderHanziStrokesSvg, type HanziStrokeData } from "./stroke.js";
import type { GenerateInput, GenerateResult, LayoutConfig } from "./types.js";

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function charsFromWords(words: string): string[] {
  return [...words.replace(/\s/g, "")];
}

function renderCharInCell(
  ch: string,
  x: number,
  gy: number,
  cell: number,
  layout: LayoutConfig,
  traceIndex: number,
  strokeEntry?: HanziStrokeData
): string {
  const useStroke =
    layout.showStrokeOrder && strokeEntry && ch.length === 1 && ch !== " ";

  if (useStroke && strokeEntry) {
    const opacity = traceIndex === 0 ? 1 : traceIndex === 1 ? 0.45 : 0.25;
    const fill = traceIndex === 0 ? layout.sampleColor : layout.traceColor;
    return renderHanziStrokesSvg(strokeEntry, x, gy, cell, {
      fill,
      opacity,
      showStrokeNumbers: traceIndex === 0,
    });
  }

  const opacity = traceIndex === 0 ? 1 : 0.35;
  const fill = traceIndex === 0 ? layout.sampleColor : layout.traceColor;
  return `<text x="${x + cell / 2}" y="${gy + cell * 0.72}" text-anchor="middle" font-size="${layout.fontSizePt}" font-family="${escapeXml(layout.fontFamily)}" fill="${fill}" fill-opacity="${opacity}">${escapeXml(ch)}</text>`;
}

function buildPageSvg(
  layout: LayoutConfig,
  pageChars: string[],
  pageIndex: number,
  strokeData: Record<string, HanziStrokeData>,
  title?: string
): string {
  const paperMm = PAPER_MM[layout.paper];
  const { width, height } = paperCssPixels(layout.paper);
  const margin = mmToPx(12);
  const cell = mmToPx(layout.cellMm);
  const cols = layout.colsPerRow;
  const traceRows = Math.max(1, layout.traceRows);
  const gridStroke = layout.gridColor;

  const parts: string[] = [];
  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">`
  );
  parts.push(`<rect width="100%" height="100%" fill="#fff"/>`);

  if (title) {
    parts.push(
      `<text x="${width / 2}" y="${margin * 0.7}" text-anchor="middle" font-size="16" fill="#333">${escapeXml(title)}</text>`
    );
  }

  const startY = margin + (title ? mmToPx(8) : 0);
  let charIdx = 0;

  for (
    let row = 0;
    row < layout.blankRows + Math.ceil(pageChars.length / cols) && charIdx < pageChars.length;
    row++
  ) {
    for (let col = 0; col < cols && charIdx < pageChars.length; col++) {
      const ch = pageChars[charIdx++];
      const x = margin + col * (cell + mmToPx(2));
      const y = startY + row * (cell * traceRows + mmToPx(4));
      const strokeEntry = strokeData[ch];

      for (let t = 0; t < traceRows; t++) {
        const gy = y + t * cell;
        parts.push(gridLinesSvg(layout.grid, x, gy, cell, gridStroke));
        parts.push(renderCharInCell(ch, x, gy, cell, layout, t, strokeEntry));
      }
    }
  }

  parts.push(
    `<text x="${width - margin}" y="${height - mmToPx(6)}" text-anchor="end" font-size="10" fill="#999">第 ${pageIndex + 1} 页</text>`
  );
  parts.push("</svg>");
  return parts.join("\n");
}

export function generateCopybook(input: GenerateInput): GenerateResult {
  const layout = input.layout;
  const useBihuajializi = layout.strokeBandStyle === "bihuajializi";
  const useCiyusz = layout.strokeBandStyle === "ciyusz";
  const useSxydszt = layout.strokeBandStyle === "sxydszt";
  const usePyzdyszlx = layout.strokeBandStyle === "pyzdyszlx";
  const sxydsztParsed = useSxydszt ? parseSxydsztWords(input.words) : null;
  const sxydsztExtras =
    input.sxydsztExtras ?? sxydsztParsed?.extras ?? undefined;
  const bihuajializiSegments = useBihuajializi
    ? parseBihuajializiWords(input.words)
    : null;
  const ciyuszWords = useCiyusz ? parseCiyuszWords(input.words) : null;
  const pyzdParsed = usePyzdyszlx
    ? parsePyzdyszlxWords(input.words, layout.pyzdContentMode ?? "normal")
    : null;
  const chars = useBihuajializi
    ? bihuajializiSegments!.flatMap((s) => s.chars)
    : useCiyusz
      ? ciyuszAllChars(ciyuszWords!)
      : useSxydszt && sxydsztParsed
        ? sxydsztParsed.chars
        : usePyzdyszlx && pyzdParsed
          ? pyzdParsed.chars
          : charsFromWords(input.words);
  const strokeData = input.strokeData ?? {};
  const uniqueHan = useBihuajializi
    ? bihuajializiStrokeChars(bihuajializiSegments!)
    : useCiyusz
      ? ciyuszAllChars(ciyuszWords!)
      : [...new Set(chars.filter((c) => c.length === 1 && !/\s/.test(c)))];
  const useJdsztLayout = layout.strokeBandStyle === "jdszt";
  const strokeMissing = uniqueHan.filter(
    (c) =>
      (input.layout.showStrokeOrder ||
        useBihuajializi ||
        useJdsztLayout ||
        useCiyusz ||
        usePyzdyszlx) &&
      !strokeData[c]
  );
  const pyzdPhrase =
    usePyzdyszlx &&
    (layout.pyzdContentMode === "word" || layout.pyzdContentMode === "idiom");
  const pyzdLayout = usePyzdyszlx
    ? {
        ...layout,
        showStrokeOrder: pyzdPhrase ? false : layout.showStrokeOrder,
        showStrokeCount: pyzdPhrase ? false : layout.showStrokeCount,
      }
    : layout;
  const strokeCovered = uniqueHan.filter((c) => strokeData[c]).length;

  const useJdszt = layout.strokeBandStyle === "jdszt";
  const useBand =
    useJdszt ||
    (!useBihuajializi &&
      !useCiyusz &&
      !usePyzdyszlx &&
      layout.showStrokeOrder &&
      (layout.strokeOrderMode === "band" ||
        layout.strokeBandStyle === "nogezi" ||
        layout.strokeBandStyle === "qianghua" ||
        layout.strokeBandStyle === "sxydszt"));

  const useArticle = layout.pageLayout === "article";
  const useMathFill = layout.pageLayout === "mathFill";
  const useCsfjsf = layout.pageLayout === "csfjsf";
  const useSsjslxt = layout.pageLayout === "ssjslxt";
  const useJiujiu = layout.pageLayout === "jiujiu";
  const useEnsxsg = layout.pageLayout === "ensxsg";
  const ensxsgLines = useEnsxsg ? parseEnsxsgLines(input.words) : null;

  const titles = input.titleLines?.length ? input.titleLines : [];
  const pages: string[] = [];
  let offset = 0;
  let pageIndex = 0;

  if (useEnsxsg) {
    const slices = paginateEnsxsgBlocks(
      ensxsgLines!.length ? ensxsgLines! : [{ english: " " }],
      layout,
      layout.paper,
      !!titles[0],
      input.headContent
    );
    for (const slice of slices) {
      const title = titles[pageIndex] ?? (pageIndex === 0 ? undefined : titles[pageIndex]);
      pages.push(
        buildEnsxsgPage(
          slice.length ? slice : [{ english: " " }],
          layout,
          pageIndex,
          layout.paper,
          title,
          input.headContent
        )
      );
      pageIndex++;
    }
  } else if (useJiujiu) {
    const jiujiuPages = buildJiujiuPages(
      layout,
      layout.paper,
      titles.length ? titles : input.titleLines,
      input.headContent
    );
    for (const html of jiujiuPages) {
      pages.push(html);
      pageIndex++;
    }
  } else if (useSsjslxt) {
    const metrics = ssjslxtContentMetrics(
      layout,
      layout.paper,
      !!titles[0],
      input.headContent
    );
    const problems = buildSsjsProblemList(input.words, layout);
    const pageChunks = layoutSsjslxtPages(
      problems,
      layout,
      metrics.innerW,
      metrics.contentH
    );
    for (const chunk of pageChunks) {
      const title =
        titles[pageIndex] ??
        (pageIndex === 0 ? "随机竖式计算题" : titles[pageIndex]);
      pages.push(
        buildSsjslxtPage(
          layout,
          chunk,
          pageIndex,
          layout.paper,
          title,
          input.headContent
        )
      );
      pageIndex++;
    }
  } else if (useCsfjsf) {
    const metrics = csfjsfContentMetrics(
      layout,
      layout.paper,
      !!titles[0],
      input.headContent
    );
    const problems = ensureCsfjsfProblems(
      input.words,
      layout,
      metrics.innerW,
      metrics.contentH
    );
    const slices = paginateCsfjsfProblems(
      problems,
      layout,
      metrics.innerW,
      metrics.contentH
    );
    for (const slice of slices) {
      const title =
        titles[pageIndex] ??
        (pageIndex === 0 && titles.length === 0 ? "凑十法练习题" : undefined);
      pages.push(
        buildCsfjsfPage(
          layout,
          slice,
          pageIndex,
          layout.paper,
          title,
          input.headContent
        )
      );
      pageIndex++;
    }
  } else if (useMathFill) {
    const problems = ensureMathProblemList(input.words, layout);
    const slices = paginateMathProblems(problems, layout);
    for (const slice of slices) {
      const title =
        titles[pageIndex] ??
        (pageIndex === 0 && titles.length === 0
          ? layout.templateId === "sxlstklxt"
            ? "连数填空练习题"
            : "填空练习题"
          : undefined);
      pages.push(
        buildMathFillPage(
          layout,
          slice,
          pageIndex,
          layout.paper,
          title,
          input.headContent,
          pageIndex * mathProblemsPerPage(layout)
        )
      );
      pageIndex++;
    }
  } else if (useCiyusz) {
    const slices = paginateCiyuszWords(
      ciyuszWords!.length ? ciyuszWords! : [" "],
      layout,
      layout.paper,
      !!titles[0]
    );
    for (const slice of slices) {
      const title = titles[pageIndex] ?? (pageIndex === 0 ? undefined : titles[pageIndex]);
      pages.push(
        buildCiyuszPage(layout, slice, pageIndex, strokeData, layout.paper, title)
      );
      pageIndex++;
    }
  } else if (useBihuajializi) {
    const items = expandBihuajializiItems(bihuajializiSegments!);
    const slices = paginateBihuajializiItems(
      items,
      layout,
      layout.paper,
      !!titles[0],
      input.headContent
    );
    for (const slice of slices) {
      const title = titles[pageIndex] ?? (pageIndex === 0 ? undefined : titles[pageIndex]);
      pages.push(
        buildBihuajializiPage(
          layout,
          slice,
          pageIndex,
          strokeData,
          layout.paper,
          title,
          input.headContent
        )
      );
      pageIndex++;
    }
  } else if (useArticle) {
    const slices = paginateArticleChars(
      chars,
      layout,
      layout.paper,
      !!titles[0],
      input.headContent
    );
    for (const slice of slices) {
      const title = titles[pageIndex] ?? (pageIndex === 0 ? undefined : titles[pageIndex]);
      pages.push(
        buildArticleGridPage(
          layout,
          slice.length ? slice : [" "],
          pageIndex,
          strokeData,
          layout.paper,
          title,
          input.headContent
        )
      );
      pageIndex++;
    }
  } else if (usePyzdyszlx && pyzdParsed) {
    const slices = paginatePyzdyszlxChars(
      pyzdParsed,
      pyzdLayout,
      layout.paper,
      !!titles[0]
    );
    for (const slice of slices) {
      const title = titles[pageIndex] ?? (pageIndex === 0 ? undefined : titles[pageIndex]);
      pages.push(
        buildPyzdyszlxPage(
          pyzdLayout,
          slice,
          pageIndex,
          strokeData,
          layout.paper,
          pyzdParsed.topPyByWord,
          title
        )
      );
      pageIndex++;
    }
  } else if (useBand) {
    const slices = paginateStrokeBandChars(
      chars,
      layout,
      layout.paper,
      !!titles[0],
      input.headContent
    );
    for (const slice of slices) {
      const title = titles[pageIndex] ?? (pageIndex === 0 ? undefined : titles[pageIndex]);
      pages.push(
        buildStrokeBandPage(
          layout,
          slice.length ? slice : [" "],
          pageIndex,
          strokeData,
          layout.paper,
          title,
          input.headContent,
          sxydsztExtras
        )
      );
      pageIndex++;
    }
  } else {
    const perPage =
      Math.max(1, layout.colsPerRow * layout.blankRows) || layout.colsPerRow * 8;

    while (offset < chars.length || pageIndex === 0) {
      const slice = chars.slice(offset, offset + perPage);
      if (slice.length === 0 && pageIndex > 0) break;
      const title = titles[pageIndex] ?? (pageIndex === 0 ? undefined : titles[pageIndex]);
      pages.push(buildPageSvg(layout, slice.length ? slice : [" "], pageIndex, strokeData, title));
      offset += perPage;
      pageIndex++;
      if (slice.length === 0) break;
    }
  }

  return {
    pages,
    meta: {
      pageCount: pages.length,
      charCount: useEnsxsg
        ? ensxsgLines!.length
        : useMathFill
        ? ensureMathProblemList(input.words, layout).length
        : useCiyusz
          ? ciyuszWords!.reduce((n, w) => n + [...w.replace(/\s/g, "")].length, 0)
          : chars.length,
      strokeCovered,
      strokeMissing: strokeMissing.length ? strokeMissing : undefined,
    },
  };
}