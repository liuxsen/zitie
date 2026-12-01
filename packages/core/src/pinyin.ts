import { pinyin } from "pinyin-pro";

/** nqez `pytype=dz`：单字带声调拼音（首选读音） */
export function hanziPinyinTone(ch: string): string {
  if (ch.length !== 1) return "";
  try {
    return pinyin(ch, { toneType: "symbol", type: "array" })[0] ?? "";
  } catch {
    return "";
  }
}

/**
 * 词语生字帖：按整词取每个字的拼音（含「不」变调等；对标 nqez 预览）。
 * 勿用单字 `hanziPinyinTone`，否则会得 不客气 → bù kè qì。
 */
export function hanziPinyinToneInWord(word: string): string[] {
  const text = word.replace(/\s/g, "");
  if (!text) return [];
  try {
    const syllables = pinyin(text, { toneType: "symbol", type: "array" }) as string[];
    if (syllables.length === [...text].length) return syllables;
  } catch {
    /* fallback below */
  }
  return [...text].map((ch) => hanziPinyinTone(ch));
}

/** dyzszt 等多音标注：cháng,zhǎng */
export function hanziPinyinAllTones(ch: string): string {
  if (ch.length !== 1) return "";
  try {
    const readings = pinyin(ch, { toneType: "symbol", type: "array", multiple: true }) as string[];
    const unique = [...new Set(readings.filter(Boolean))];
    if (unique.length <= 1) return unique[0] ?? hanziPinyinTone(ch);
    return unique.join(",");
  } catch {
    return hanziPinyinTone(ch);
  }
}