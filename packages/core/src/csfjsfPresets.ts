import type { MathOperator } from "./types.js";

/** 凑十借十快捷出题：首段数字为借十法被减数上限 */
export interface CsfjsfPreset {
  id: string;
  label: string;
  mathBorrowMax: number;
  mathOperator: MathOperator;
  titleSuggestion?: string;
}

export const CSFJSF_QUICK_PRESETS: CsfjsfPreset[] = [
  {
    id: "csfjsf-10",
    label: "10以内",
    mathBorrowMax: 19,
    mathOperator: "+-",
    titleSuggestion: "10以内凑十借十法",
  },
  {
    id: "csfjsf-20",
    label: "20以内",
    mathBorrowMax: 20,
    mathOperator: "+-",
    titleSuggestion: "20以内凑十借十法",
  },
  {
    id: "csfjsf-30",
    label: "30以内",
    mathBorrowMax: 30,
    mathOperator: "+-",
    titleSuggestion: "30以内凑十借十法",
  },
];