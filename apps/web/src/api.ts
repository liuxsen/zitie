export interface TemplateItem {
  id: string;
  slug: string;
  name: string;
  category: string;
  path: string;
  description: string;
  /** 模板卡片缩略图，本地 /template-thumbs/{slug}.png */
  previewImage?: string;
  wordsPlaceholder: string;
  defaultWords?: string;
  defaultHeadContent?: string;
  defaultLayout?: Record<string, unknown> & {
    colsPerRow?: number;
    traceRows?: number;
    blankRows?: number;
    cellMm?: number;
    showStrokeOrder?: boolean;
    showPinyin?: boolean;
    grid?: string;
    strokeOrderMode?: "grid" | "band";
    strokeBandStyle?:
      | "gezi"
      | "nogezi"
      | "qianghua"
      | "bihuajializi"
      | "jdszt"
      | "ciyusz"
      | "pyzdyszlx";
    pyCharBreak?: "newline" | "inline";
    pyzdContentMode?: "normal" | "word" | "idiom";
    showStrokeCount?: boolean;
    fillPageTail?: boolean;
    pageLayout?: "default" | "article" | "mathFill" | "ensxsg" | "csfjsf" | "ssjslxt" | "jiujiu";
    jiujiuMode?: "combined" | "table" | "koujue";
    jiujiuBlankTable?: boolean;
    jiujiuBlankProduct?: "empty" | "question";
    jiujiuShowAxisLines?: boolean;
    englishFontFile?: string;
  };
}

export type LayoutPayload = {
  paper?: string;
  grid?: string;
  colsPerRow?: number;
  traceRows?: number;
  blankRows?: number;
  cellMm?: number;
  sampleColor?: string;
  traceColor?: string;
  showPinyin?: boolean;
  showStrokeOrder?: boolean;
  strokeOrderMode?: "grid" | "band";
  strokeBandStyle?:
    | "gezi"
    | "nogezi"
    | "qianghua"
    | "bihuajializi"
    | "jdszt"
    | "ciyusz"
    | "sxydszt"
    | "pyzdyszlx";
  pyCharBreak?: "newline" | "inline";
  pyzdContentMode?: "normal" | "word" | "idiom";
  showStrokeCount?: boolean;
  gridColor?: string;
  strokeHighlightColor?: string;
  cborder?: string;
  paperMarginsMm?: { top: number; right: number; bottom: number; left: number };
  fillPageTail?: boolean;
  pageLayout?: "default" | "article" | "mathFill" | "ensxsg" | "csfjsf" | "ssjslxt" | "jiujiu";
  jiujiuMode?: "combined" | "table" | "koujue";
  jiujiuBlankTable?: boolean;
  jiujiuBlankProduct?: "empty" | "question";
  jiujiuShowAxisLines?: boolean;
  englishFontFile?: string;
  mathOperator?: string;
  mathBorrowMax?: number;
  mathColGapTenthsMm?: number;
  mathRowGapTenthsMm?: number;
  mathBlankPosition?: number;
  mathRowsPerPage?: number;
  mathProblemsPerRow?: number;
  mathMin?: number;
  mathMax?: number;
  mathResultMax?: number;
  mathResultMin?: number;
  mathJustify?: string;
  mathColGapPx?: number;
  mathFontScale?: number;
  mathBoxRadiusPx?: number;
  mathPageCount?: number;
  mathFillStyle?: "binary" | "chain";
  mathProblemCount?: number;
  mathCellGapHalfPx?: number;
};

export async function fetchTemplates(): Promise<TemplateItem[]> {
  const r = await fetch("/api/templates");
  const data = await r.json();
  return data.items;
}

export async function fetchTemplate(id: string): Promise<TemplateItem> {
  const r = await fetch(`/api/templates/${id}`);
  if (!r.ok) throw new Error("not_found");
  return r.json();
}

export async function previewSheet(body: {
  templateId: string;
  words: string;
  layout?: LayoutPayload;
  titleStr?: string;
  headContent?: string;
}) {
  const r = await fetch("/api/preview", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error("preview_failed");
  return r.json() as Promise<{
    pages: string[];
    meta: {
      pageCount: number;
      charCount: number;
      strokeMissing?: string[];
    };
  }>;
}

export async function createSheet(body: {
  templateId: string;
  words: string;
  layout?: LayoutPayload;
  titleStr?: string;
  headContent?: string;
}) {
  const r = await fetch("/api/sheets", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error("generate_failed");
  return r.json() as Promise<{ id: string; viewUrl: string; meta: { pageCount: number } }>;
}

export async function fetchSheet(id: string) {
  const r = await fetch(`/api/sheets/${id}`);
  if (!r.ok) throw new Error("not_found");
  return r.json() as Promise<{
    id: string;
    templateName: string;
    pages: string[];
    meta: { pageCount: number; charCount: number };
  }>;
}