/** nqez `fonttype` 与 `engezi.js` → `sxsg` 度量系数 */
export const NQEZ_ENGLISH_FONTS = [
  {
    file: "HengShuiTi1.woff",
    label: "舒窈衡水体",
    family: "nqez-en-HengShuiTi1",
    topDivisor: 3.9,
    sizeRatio: 2.2,
  },
  {
    file: "hwyHengShuiTi.woff",
    label: "海无涯衡水体",
    family: "nqez-en-hwyHengShuiTi",
    topDivisor: 3.9,
    sizeRatio: 2.2,
  },
  {
    file: "SegoeUIItalic.woff",
    label: "衡水体",
    family: "nqez-en-SegoeUIItalic",
    topDivisor: 3.7,
    sizeRatio: 2.05,
  },
  {
    file: "xuminH.woff",
    label: "xuminH手写体",
    family: "nqez-en-xuminH",
    topDivisor: 3.9,
    sizeRatio: 2.4,
  },
  {
    file: "HengShuiTi.woff",
    label: "意大利体",
    family: "nqez-en-HengShuiTi",
    topDivisor: 3.3,
    sizeRatio: 2.8,
  },
  {
    file: "Alibaba Sans.woff",
    label: "阿里西文体",
    family: "nqez-en-AlibabaSans",
    topDivisor: 4,
    sizeRatio: 1.9,
  },
  {
    file: "nxbbt.woff",
    label: "南翔棒棒体",
    family: "nqez-en-nxbbt",
    topDivisor: 2.8,
    sizeRatio: 2.8,
  },
  {
    file: "mgt.woff",
    label: "木棍体",
    family: "nqez-en-mgt",
    topDivisor: 2.3,
    sizeRatio: 3.1,
  },
] as const;

export type NqezEnglishFontFile = (typeof NQEZ_ENGLISH_FONTS)[number]["file"];

export const NQEZ_DEFAULT_ENGLISH_FONT_FILE: NqezEnglishFontFile = "HengShuiTi1.woff";

export function resolveNqezEnglishFont(file?: string) {
  return (
    NQEZ_ENGLISH_FONTS.find((f) => f.file === file) ??
    NQEZ_ENGLISH_FONTS.find((f) => f.file === NQEZ_DEFAULT_ENGLISH_FONT_FILE)!
  );
}

export function nqezEnglishFontFamily(file?: string): string {
  const { family } = resolveNqezEnglishFont(file);
  return `'${family}', 'Segoe UI', Helvetica, Arial, sans-serif`;
}

/** 静态资源路径（`apps/web/public/fonts/english/`） */
export function nqezEnglishFontUrl(file?: string): string {
  const f = resolveNqezEnglishFont(file).file;
  return `/fonts/english/${encodeURI(f)}`;
}