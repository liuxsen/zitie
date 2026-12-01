export type GridType =
  | "tian"
  | "mi"
  | "cross"
  | "square"
  | "huigong"
  | "pinyin"
  | "hline"
  | "none";

export type PaperSize = "A4-portrait" | "A4-landscape" | "A5-portrait";

/** band：每字两行（笔顺步进 + 描红行），对齐 E字帖「格子笔顺」 */
export type StrokeOrderMode = "grid" | "band";

/** `gezi` 格子笔顺；`nogezi` zdyszlx；`qianghua` dyzszt；`bihuajializi`；`jdszt` 纯描红生字（无笔顺条）；`sxydszt` 书写要点生字帖 */
export type StrokeBandStyle =
  | "gezi"
  | "nogezi"
  | "qianghua"
  | "bihuajializi"
  | "jdszt"
  | "ciyusz"
  | "sxydszt";

/** nqez 字段 ppd：上-右-下-左（mm） */
export interface PaperMarginsMm {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface LayoutConfig {
  templateId: string;
  paper: PaperSize;
  grid: GridType;
  colsPerRow: number;
  traceRows: number;
  blankRows: number;
  cellMm: number;
  sampleColor: string;
  traceColor: string;
  gridColor: string;
  strokeHighlightColor: string;
  paperMarginsMm: PaperMarginsMm;
  fontFamily: string;
  fontSizePt: number;
  showPinyin: boolean;
  showStrokeOrder: boolean;
  strokeOrderMode: StrokeOrderMode;
  strokeBandStyle?: StrokeBandStyle;
  /** nqez `xsxm=bhs` */
  showStrokeCount?: boolean;
  /** nqez `cborder`，如 `3-3`（3px 实线 + 内容区内缩）；`0-0` 关闭 */
  cborder?: string;
  /** nqez `tcwy`：页底剩余高度用空格练 (band 模式默认 true) */
  fillPageTail?: boolean;
  /** `article`：文章流式满页格子（wenzlx / wzlz 等） */
  pageLayout?: "default" | "article";
}

import type { HanziStrokeData } from "./stroke.js";

/** sxydszt 单字附加列（组词 / 书写要点） */
export interface SxydsztCharExtra {
  char: string;
  zuCi?: string;
  writingTip?: string;
}

export interface GenerateInput {
  words: string;
  titleLines?: string[];
  headContent?: string;
  layout: LayoutConfig;
  /** 键为单个汉字；缺省则仅字体描红 */
  strokeData?: Record<string, HanziStrokeData>;
  /** sxydszt：与 {@link parseSxydsztWords} 一致，可由 words TSV/`#` 解析 */
  sxydsztExtras?: Record<string, SxydsztCharExtra>;
}

export interface GenerateResult {
  pages: string[];
  meta: {
    pageCount: number;
    charCount: number;
    strokeCovered?: number;
    strokeMissing?: string[];
  };
}