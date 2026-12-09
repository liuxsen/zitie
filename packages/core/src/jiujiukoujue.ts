/** 小学常用九九乘法口诀（45 句，小因子在前） */

const CN_DIGIT = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九"];

export function cnProduct(n: number): string {
  if (n <= 0 || n > 81) return String(n);
  if (n < 10) return CN_DIGIT[n]!;
  if (n < 20) return "十" + (n === 10 ? "" : CN_DIGIT[n - 10]!);
  const tens = Math.floor(n / 10);
  const ones = n % 10;
  return CN_DIGIT[tens]! + "十" + (ones ? CN_DIGIT[ones]! : "");
}

/** 例：mulPhrase(2, 3) → 二三得六；mulPhrase(3, 5) → 三五十五 */
export function mulPhrase(a: number, b: number): string {
  const i = Math.min(a, b);
  const j = Math.max(a, b);
  const p = i * j;
  const head = `${CN_DIGIT[i]}${CN_DIGIT[j]}`;
  if (p < 10) return `${head}得${cnProduct(p)}`;
  return `${head}${cnProduct(p)}`;
}

/** 按 1×…9× 顺序的 45 句口诀 */
export function allKoujuePhrases(): string[] {
  const out: string[] = [];
  for (let row = 1; row <= 9; row++) {
    for (let col = 1; col <= row; col++) {
      out.push(mulPhrase(col, row));
    }
  }
  return out;
}

/** 第 row 行（乘数 row）的口诀，共 row 句 */
export function koujueRowPhrases(row: number): string[] {
  const phrases: string[] = [];
  for (let col = 1; col <= row; col++) {
    phrases.push(mulPhrase(col, row));
  }
  return phrases;
}

export function tableProduct(row: number, col: number): number {
  return row * col;
}