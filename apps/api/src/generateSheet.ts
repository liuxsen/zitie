import {
  bihuajializiStrokeChars,
  ciyuszAllChars,
  generateCopybook,
  NQEZ_KAITI_FONT_STACK,
  parseBihuajializiWords,
  parseCiyuszWords,
  type LayoutConfig,
  type GenerateResult,
} from "@nqez/core";
import { getTemplate } from "@nqez/templates";
import { loadStrokeData } from "./strokeLoader.js";

export function defaultLayout(
  templateId: string,
  overrides?: Partial<LayoutConfig>
): LayoutConfig {
  const t = getTemplate(templateId);
  const base: LayoutConfig = {
    templateId,
    paper: "A4-portrait",
    grid: t?.defaultLayout.grid ?? "tian",
    colsPerRow: t?.defaultLayout.colsPerRow ?? 10,
    traceRows: t?.defaultLayout.traceRows ?? 2,
    blankRows: t?.defaultLayout.blankRows ?? 8,
    cellMm: t?.defaultLayout.cellMm ?? 16,
    sampleColor: t?.defaultLayout.sampleColor ?? "#000000",
    traceColor: t?.defaultLayout.traceColor ?? "#cccccc",
    gridColor: t?.defaultLayout.gridColor ?? "#13b061",
    strokeHighlightColor: t?.defaultLayout.strokeHighlightColor ?? "#ff9999",
    paperMarginsMm: t?.defaultLayout.paperMarginsMm ?? {
      top: 15,
      right: 15,
      bottom: 17,
      left: 15,
    },
    fontFamily: NQEZ_KAITI_FONT_STACK,
    fontSizePt: 28,
    showPinyin: t?.defaultLayout.showPinyin ?? false,
    showStrokeOrder: t?.defaultLayout.showStrokeOrder ?? false,
    strokeOrderMode: t?.defaultLayout.strokeOrderMode ?? "grid",
    strokeBandStyle: t?.defaultLayout.strokeBandStyle,
    showStrokeCount: t?.defaultLayout.showStrokeCount ?? false,
    cborder: t?.defaultLayout.cborder ?? "0-0",
    fillPageTail: t?.defaultLayout.fillPageTail ?? true,
    pageLayout: t?.defaultLayout.pageLayout ?? "default",
  };
  return { ...base, ...(overrides ?? {}) };
}

export async function buildSheet(body: {
  templateId: string;
  words: string;
  layout?: Partial<LayoutConfig>;
  titleLines?: string[];
  headContent?: string;
}): Promise<{ templateId: string; result: GenerateResult }> {
  const templateId = String(body.templateId);
  const t = getTemplate(templateId);
  const merged = defaultLayout(templateId, body.layout);

  const useBihuajializi = merged.strokeBandStyle === "bihuajializi";
  const useCiyusz = merged.strokeBandStyle === "ciyusz";
  const chars = useBihuajializi
    ? bihuajializiStrokeChars(parseBihuajializiWords(body.words))
    : useCiyusz
      ? ciyuszAllChars(parseCiyuszWords(body.words))
      : [...body.words.replace(/\s/g, "")];
  const strokeData =
    merged.showStrokeOrder ||
    useBihuajializi ||
    useCiyusz ||
    merged.strokeBandStyle === "jdszt"
      ? await loadStrokeData(chars)
      : {};
  const headContent =
    body.headContent !== undefined && body.headContent !== ""
      ? body.headContent
      : t?.defaultHeadContent;

  const result = generateCopybook({
    words: body.words,
    titleLines: body.titleLines,
    headContent,
    layout: merged,
    strokeData,
  });

  return { templateId, result };
}