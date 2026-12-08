import type { MathOperator } from "./types.js";

/** 快捷出题：与小学常见「N 以内」口径一致（加法控制和为 N，减法沿用引擎差值约束） */
export interface MathFillPreset {
  id: string;
  label: string;
  mathOperator: MathOperator;
  mathMin: number;
  mathMax: number;
  /** 加/乘：结果须大于此值，0 不限制 */
  mathResultMin: number;
  /** 加/乘：结果须小于此值（如 11 表示和≤10），0 不限制 */
  mathResultMax: number;
  titleSuggestion?: string;
}

export const MATH_FILL_QUICK_PRESETS: MathFillPreset[] = [
  {
    id: "addsub-10",
    label: "10以内加减",
    mathOperator: "+-",
    mathMin: 1,
    mathMax: 10,
    mathResultMin: 0,
    mathResultMax: 11,
    titleSuggestion: "10以内加减法",
  },
  {
    id: "addsub-20",
    label: "20以内加减",
    mathOperator: "+-",
    mathMin: 1,
    mathMax: 20,
    mathResultMin: 0,
    mathResultMax: 21,
    titleSuggestion: "20以内加减法",
  },
  {
    id: "addsub-30",
    label: "30以内加减",
    mathOperator: "+-",
    mathMin: 1,
    mathMax: 30,
    mathResultMin: 0,
    mathResultMax: 31,
    titleSuggestion: "30以内加减法",
  },
  {
    id: "addsub-40",
    label: "40以内加减",
    mathOperator: "+-",
    mathMin: 1,
    mathMax: 40,
    mathResultMin: 0,
    mathResultMax: 41,
    titleSuggestion: "40以内加减法",
  },
  {
    id: "mul-9",
    label: "乘法口诀",
    mathOperator: "×",
    mathMin: 1,
    mathMax: 9,
    mathResultMin: 0,
    mathResultMax: 0,
    titleSuggestion: "乘法练习题",
  },
  {
    id: "div-9",
    label: "除法",
    mathOperator: "÷",
    mathMin: 1,
    mathMax: 9,
    mathResultMin: 0,
    mathResultMax: 0,
    titleSuggestion: "除法练习题",
  },
];