import cnchar from "cnchar";
import radical from "cnchar-radical";

/** nqez 强化帖左侧「部首 / 结构」；随接入扩充 */
const HANZI_META: Record<string, { radical: string; structure: string }> = {
  长: { radical: "长", structure: "独体结构" },
  背: { radical: "月", structure: "上下结构" },
  单: { radical: "丷", structure: "上下结构" },
  省: { radical: "目", structure: "上下结构" },
  兴: { radical: "八", structure: "上下结构" },
  诗: { radical: "讠", structure: "左右结构" },
  童: { radical: "立", structure: "上下结构" },
  趁: { radical: "走", structure: "半包围结构" },
  碧: { radical: "石", structure: "上下结构" },
  妆: { radical: "女", structure: "左右结构" },
  绿: { radical: "纟", structure: "左右结构" },
};

type CncharRadical = typeof cnchar & {
  radical: (s: string) => { radical?: string; struct?: string }[] | undefined;
  use: (p: unknown) => void;
};

(cnchar as CncharRadical).use(radical);

function metaFromCnchar(ch: string): { radical: string; structure: string } | undefined {
  try {
    const rows = (cnchar as CncharRadical).radical(ch) as
      | { radical?: string; struct?: string }[]
      | undefined;
    const row = rows?.[0];
    if (!row) return undefined;
    const radical = row.radical ?? "—";
    const structure = row.struct?.includes("结构")
      ? row.struct
      : row.struct
        ? `${row.struct}结构`
        : "—";
    return { radical, structure };
  } catch {
    return undefined;
  }
}

export function lookupHanziMeta(ch: string): { radical: string; structure: string } | undefined {
  if (ch.length !== 1) return undefined;
  return HANZI_META[ch] ?? metaFromCnchar(ch);
}