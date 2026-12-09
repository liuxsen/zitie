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
  | "sxydszt"
  | "pyzdyszlx";

/** pyzdyszlx：一字块结束后下一字的排版 */
export type PyCharBreak = "newline" | "inline";

/** pyzdyszlx：普通（单字+笔画）/ 词语 / 成语 */
export type PyzdContentMode = "normal" | "word" | "idiom";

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
  /** `article`：文章流式满页格子（wenzlx / wzlz 等）；`mathFill`：加减乘除填空（sjstklxt）；`csfjsf`：凑十法借十法；`ssjslxt`：随机竖式计算；`jiujiu`：九九乘法口诀单页表 */
  pageLayout?: "default" | "article" | "mathFill" | "ensxsg" | "csfjsf" | "ssjslxt" | "jiujiu";
  /** 九九表版式：数字三角表 / 口诀三列 / 表+口诀合一页 */
  jiujiuMode?: JiujiuMode;
  /** 数字表中积留空（填空练习） */
  jiujiuBlankTable?: boolean;
  /** 积留空时的占位：`empty` 留白；`question` 显示 ？ */
  jiujiuBlankProduct?: JiujiuBlankProduct;
  /** 数字表：表头与乘积区之间的十字辅助线；默认显示 */
  jiujiuShowAxisLines?: boolean;
  /** nqez `fonttype`，如 `HengShuiTi1.woff`（ensxsg / 英文模板） */
  englishFontFile?: string;
  /** nqez ensxsg `gzhjj`：词句块间距，单位为 0.1mm（88 = 8.8mm） */
  blockGapMm?: number;
  /** nqez 三连数加减（sxlstklxt）；默认 binary 为二元算式（sjstklxt） */
  mathFillStyle?: "binary" | "chain";
  /** nqez `jjccysf` */
  mathOperator?: MathOperator;
  /** nqez `tkwz` */
  mathBlankPosition?: MathBlankPosition;
  /** nqez `myhs` */
  mathRowsPerPage?: number;
  /** nqez `yhjt`（与 colsPerRow 二选一，优先生效） */
  mathProblemsPerRow?: number;
  mathMin?: number;
  mathMax?: number;
  /** nqez `jieguo`：加/乘结果须小于此值，0 不限制 */
  mathResultMax?: number;
  /** nqez `jieguo1`：加/乘结果须大于此值，0 不限制 */
  mathResultMin?: number;
  /** nqez `justifyContent` */
  mathJustify?: "flex-start" | "center" | "flex-end" | "space-between";
  /** nqez `ljj`，列间距 px（VIP 默认 50） */
  mathColGapPx?: number;
  /** nqez `fsize`，算式字号百分比 */
  mathFontScale?: number;
  /** nqez `gzyj`，填空框圆角 */
  mathBoxRadiusPx?: number;
  /** nqez `yeshu` */
  mathPageCount?: number;
  /** csfjsf：借十法随机被减数上限（词表首段数字可覆盖） */
  mathBorrowMax?: number;
  /** csfjsf：nqez `zkljj`，列间距 0.1mm */
  mathColGapTenthsMm?: number;
  /** csfjsf：nqez `gzhjj`，行间距 0.1mm */
  mathRowGapTenthsMm?: number;
  /** ssjslxt：nqez `scts`，生成题数 */
  mathProblemCount?: number;
  /** ssjslxt：nqez `ljj/2`，格间距半 px（默认 2） */
  mathCellGapHalfPx?: number;
  /** pyzdyszlx：下一字另起一行 vs 同行继续 */
  pyCharBreak?: PyCharBreak;
  /** pyzdyszlx：显示首行自定义四线格（内容来自练字 `#音1,音2` 行） */
  showPyTopRow?: boolean;
  /** pyzdyszlx 排版模式，默认普通 */
  pyzdContentMode?: PyzdContentMode;
}

export type JiujiuMode = "combined" | "table" | "koujue";
/** 九九表积格填空时的显示方式 */
export type JiujiuBlankProduct = "empty" | "question";

export type MathOperator = "+" | "-" | "+-" | "×" | "÷" | "×÷";
/**
 * 1 等号前·缺第一个数；2 等号前·缺第二个数；3 等号后·缺结果；
 * 4/6 等号前·两项随机缺一项；5 全随机（含等号前后）
 */
export type MathBlankPosition = 1 | 2 | 3 | 4 | 5 | 6;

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