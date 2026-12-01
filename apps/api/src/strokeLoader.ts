import { createRequire } from "node:module";
import type { HanziStrokeData } from "@nqez/core";

const require = createRequire(import.meta.url);

export async function loadStrokeData(chars: string[]): Promise<Record<string, HanziStrokeData>> {
  const unique = [...new Set(chars)].filter((c) => c.length === 1 && !/\s/.test(c));
  const out: Record<string, HanziStrokeData> = {};

  for (const ch of unique) {
    try {
      const data = require(`hanzi-writer-data/${ch}`) as HanziStrokeData;
      if (data?.strokes?.length) out[ch] = data;
    } catch {
      // 缺字：生成时回退为字体描红
    }
  }

  return out;
}