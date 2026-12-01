import type { SxydsztCharExtra } from "./types.js";

export type { SxydsztCharExtra };

/** 书写要点帖附加列：字 / 组词 / 书写要点（对标 okwords.title） */
export function parseSxydsztWords(raw: string): {
  chars: string[];
  extras: Record<string, SxydsztCharExtra>;
} {
  const text = raw.trim();
  if (!text) return { chars: [" "], extras: {} };

  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const hasTab = lines.some((l) => l.includes("\t"));
  const extras: Record<string, SxydsztCharExtra> = {};
  const chars: string[] = [];

  if (hasTab) {
    for (const line of lines) {
      const [ch, zuCi, tip] = line.split("\t");
      const c = pickHan(ch);
      if (!c) continue;
      chars.push(c);
      const row: SxydsztCharExtra = { char: c };
      if (zuCi?.trim()) row.zuCi = zuCi.trim();
      if (tip?.trim()) row.writingTip = tip.trim().replace(/<br\s*\/?>/gi, "\n");
      extras[c] = row;
    }
    if (chars.length) return { chars, extras };
  }

  const hashParts = lines.flatMap((l) => l.split(/\s+/));
  if (hashParts.some((p) => p.includes("#"))) {
    for (const part of hashParts) {
      const segs = part.split("#");
      const c = pickHan(segs[0]);
      if (!c) continue;
      chars.push(c);
      const row: SxydsztCharExtra = { char: c };
      if (segs[1]?.trim()) row.zuCi = segs[1].trim();
      if (segs[2]?.trim()) row.writingTip = segs[2].trim().replace(/<br\s*\/?>/gi, "\n");
      extras[c] = row;
    }
    if (chars.length) return { chars, extras };
  }

  for (const ch of text.replace(/\s+/g, "")) {
    if (ch.length === 1 && !/\s/.test(ch)) chars.push(ch);
  }
  return { chars: chars.length ? chars : [" "], extras };
}

function pickHan(s?: string): string | undefined {
  if (!s) return undefined;
  const m = s.match(/[\u4e00-\u9fff]/);
  return m?.[0];
}