import {
  CSFJSF_QUICK_PRESETS,
  generateCsfjsfWordsString,
  generateMathWordsString,
  generateSsjslxtWordsString,
  MATH_FILL_QUICK_PRESETS,
  type CsfjsfPreset,
  type LayoutConfig,
  type MathFillPreset,
} from "@nqez/core";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import type { LayoutPayload } from "../api";

const OPERATOR_OPTIONS = [
  { value: "+", label: "加法" },
  { value: "-", label: "减法" },
  { value: "+-", label: "加减随机" },
  { value: "×", label: "乘法" },
  { value: "÷", label: "除法" },
  { value: "×÷", label: "乘除随机" },
] as const;

const BLANK_OPTIONS_BINARY = [
  { value: 3, label: "等号后填空（求结果）" },
  { value: 6, label: "等号前填空（两项中随机缺一项）" },
  { value: 1, label: "等号前·缺第一个数" },
  { value: 2, label: "等号前·缺第二个数" },
  { value: 5, label: "全随机（等号前或后）" },
] as const;

const BLANK_OPTIONS_CHAIN = [
  { value: 3, label: "右边（求结果）" },
  { value: 1, label: "左边（缺第一个数）" },
  { value: 2, label: "中间（缺中间某一项）" },
  { value: 4, label: "左中随机" },
  { value: 5, label: "全随机" },
] as const;

const OPERATOR_OPTIONS_CHAIN = [
  { value: "+", label: "加法" },
  { value: "-", label: "减法" },
  { value: "+-", label: "加减随机" },
] as const;

const JUSTIFY_OPTIONS = [
  { value: "flex-start", label: "靠左" },
  { value: "center", label: "居中" },
  { value: "flex-end", label: "靠右" },
  { value: "space-between", label: "两侧" },
] as const;

export type EditorMathFillSettingsPanelProps = {
  placeholder: string;
  words: string;
  onWordsChange: (v: string) => void;
  titleStr: string;
  onTitleStrChange: (v: string) => void;
  headCont: string;
  onHeadContChange: (v: string) => void;
  layout: LayoutPayload;
  mathMin: number;
  onMathMinChange: (v: number) => void;
  mathMax: number;
  onMathMaxChange: (v: number) => void;
  mathResultMin: number;
  onMathResultMinChange: (v: number) => void;
  mathResultMax: number;
  onMathResultMaxChange: (v: number) => void;
  mathOperator: string;
  onMathOperatorChange: (v: string) => void;
  mathBlankPosition: number;
  onMathBlankPositionChange: (v: number) => void;
  mathRowsPerPage: number;
  onMathRowsPerPageChange: (v: number) => void;
  mathProblemsPerRow: number;
  onMathProblemsPerRowChange: (v: number) => void;
  mathPageCount: number;
  onMathPageCountChange: (v: number) => void;
  mathFontScale: number;
  onMathFontScaleChange: (v: number) => void;
  mathJustify: string;
  onMathJustifyChange: (v: string) => void;
  traceColor: string;
  onTraceColorChange: (v: string) => void;
  gridColor: string;
  onGridColorChange: (v: string) => void;
  /** sxlstklxt 三连数，仅加减 */
  chainMode?: boolean;
  /** csfjsf 凑十法借十法 */
  csfjsfMode?: boolean;
  /** ssjslxt 随机竖式计算 */
  ssjslxtMode?: boolean;
  mathBorrowMax?: number;
  onMathBorrowMaxChange?: (v: number) => void;
  sampleColor?: string;
  onSampleColorChange?: (v: string) => void;
  mathProblemCount?: number;
  onMathProblemCountChange?: (v: number) => void;
  cellMm?: number;
  onCellMmChange?: (v: number) => void;
  mathColGapTenthsMm?: number;
  onMathColGapTenthsMmChange?: (v: number) => void;
  mathRowGapTenthsMm?: number;
  onMathRowGapTenthsMmChange?: (v: number) => void;
  className?: string;
};

function buildCoreLayout(
  layout: LayoutPayload,
  overrides: Partial<LayoutPayload>
): LayoutConfig {
  const chain = layout.mathFillStyle === "chain";
  return {
    templateId: chain ? "sxlstklxt" : "sjstklxt",
    mathFillStyle: chain ? "chain" : "binary",
    paper: (layout.paper as LayoutConfig["paper"]) ?? "A4-portrait",
    grid: (layout.grid as LayoutConfig["grid"]) ?? "none",
    colsPerRow: layout.colsPerRow ?? 3,
    traceRows: 0,
    blankRows: layout.blankRows ?? 10,
    cellMm: 0,
    sampleColor: layout.sampleColor ?? "#333",
    traceColor: layout.traceColor ?? "#333",
    gridColor: layout.gridColor ?? "#999",
    strokeHighlightColor: "#ff9999",
    paperMarginsMm: layout.paperMarginsMm ?? {
      top: 15,
      right: 15,
      bottom: 17,
      left: 15,
    },
    fontFamily: "KaiTi, serif",
    fontSizePt: 28,
    showPinyin: false,
    showStrokeOrder: false,
    strokeOrderMode: "grid",
    cborder: "0-0",
    fillPageTail: false,
    pageLayout: "mathFill",
    ...layout,
    ...overrides,
  } as LayoutConfig;
}

export function EditorMathFillSettingsPanel({
  placeholder,
  words,
  onWordsChange,
  titleStr,
  onTitleStrChange,
  headCont,
  onHeadContChange,
  layout,
  mathMin,
  onMathMinChange,
  mathMax,
  onMathMaxChange,
  mathResultMin,
  onMathResultMinChange,
  mathResultMax,
  onMathResultMaxChange,
  mathOperator,
  onMathOperatorChange,
  mathBlankPosition,
  onMathBlankPositionChange,
  mathRowsPerPage,
  onMathRowsPerPageChange,
  mathProblemsPerRow,
  onMathProblemsPerRowChange,
  mathPageCount,
  onMathPageCountChange,
  mathFontScale,
  onMathFontScaleChange,
  mathJustify,
  onMathJustifyChange,
  traceColor,
  onTraceColorChange,
  gridColor,
  onGridColorChange,
  chainMode = false,
  csfjsfMode = false,
  ssjslxtMode = false,
  mathBorrowMax = 29,
  onMathBorrowMaxChange,
  sampleColor = "#000000",
  onSampleColorChange,
  mathProblemCount = 30,
  onMathProblemCountChange,
  cellMm = 8,
  onCellMmChange,
  mathColGapTenthsMm = 100,
  onMathColGapTenthsMmChange,
  mathRowGapTenthsMm = 80,
  onMathRowGapTenthsMmChange,
  className,
}: EditorMathFillSettingsPanelProps) {
  const blankOptions = chainMode ? BLANK_OPTIONS_CHAIN : BLANK_OPTIONS_BINARY;
  const operatorOptions = csfjsfMode || chainMode ? OPERATOR_OPTIONS_CHAIN : OPERATOR_OPTIONS;
  type MathDraft = {
    mathMin: number;
    mathMax: number;
    mathResultMin: number;
    mathResultMax: number;
    mathOperator: string;
    mathRowsPerPage: number;
    mathProblemsPerRow: number;
    mathPageCount: number;
  };

  function regenerateWithDraft(draft: MathDraft) {
    const cfg = buildCoreLayout(layout, {
      mathMin: draft.mathMin,
      mathMax: draft.mathMax,
      mathResultMin: draft.mathResultMin,
      mathResultMax: draft.mathResultMax,
      mathOperator: draft.mathOperator as LayoutConfig["mathOperator"],
      mathRowsPerPage: draft.mathRowsPerPage,
      mathProblemsPerRow: draft.mathProblemsPerRow,
      mathPageCount: draft.mathPageCount,
      blankRows: draft.mathRowsPerPage,
      colsPerRow: draft.mathProblemsPerRow,
    });
    onWordsChange(generateMathWordsString(cfg));
  }

  function currentDraft(): MathDraft {
    return {
      mathMin,
      mathMax,
      mathResultMin,
      mathResultMax,
      mathOperator,
      mathRowsPerPage,
      mathProblemsPerRow,
      mathPageCount,
    };
  }

  function csfjsfLayoutOverrides(
    borrowMax: number,
    operator = mathOperator
  ): Partial<LayoutPayload> & Partial<LayoutConfig> {
    return {
      pageLayout: "csfjsf",
      mathOperator: operator as LayoutConfig["mathOperator"],
      mathProblemsPerRow,
      mathBorrowMax: borrowMax,
    };
  }

  function regenerateCsfjsf(borrowMax: number, operator?: string) {
    const op = operator ?? mathOperator;
    onWordsChange(
      generateCsfjsfWordsString(
        buildCoreLayout(layout, csfjsfLayoutOverrides(borrowMax, op))
      )
    );
  }

  function ssjslxtLayoutOverrides(): Partial<LayoutPayload> & Partial<LayoutConfig> {
    return {
      templateId: "ssjslxt",
      pageLayout: "ssjslxt",
      grid: "square",
      cellMm,
      mathOperator: mathOperator as LayoutConfig["mathOperator"],
      mathMin,
      mathMax,
      mathResultMax,
      mathProblemCount,
      mathFontScale,
      mathColGapTenthsMm,
      mathRowGapTenthsMm,
      mathCellGapHalfPx: 2,
      sampleColor,
    };
  }

  function regenerateSsjslxt() {
    onWordsChange(
      generateSsjslxtWordsString(buildCoreLayout(layout, ssjslxtLayoutOverrides()))
    );
  }

  function regenerateProblems() {
    if (ssjslxtMode) {
      regenerateSsjslxt();
      return;
    }
    if (csfjsfMode) {
      regenerateCsfjsf(mathBorrowMax);
      return;
    }
    regenerateWithDraft(currentDraft());
  }

  function applyCsfjsfPreset(preset: CsfjsfPreset) {
    onMathBorrowMaxChange?.(preset.mathBorrowMax);
    onMathOperatorChange(preset.mathOperator);
    if (preset.titleSuggestion) onTitleStrChange(preset.titleSuggestion);
    regenerateCsfjsf(preset.mathBorrowMax, preset.mathOperator);
  }

  function applyQuickPreset(preset: MathFillPreset) {
    onMathMinChange(preset.mathMin);
    onMathMaxChange(preset.mathMax);
    onMathResultMinChange(preset.mathResultMin);
    onMathResultMaxChange(preset.mathResultMax);
    onMathOperatorChange(preset.mathOperator);
    if (preset.titleSuggestion) onTitleStrChange(preset.titleSuggestion);
    regenerateWithDraft({
      ...currentDraft(),
      mathMin: preset.mathMin,
      mathMax: preset.mathMax,
      mathResultMin: preset.mathResultMin,
      mathResultMax: preset.mathResultMax,
      mathOperator: preset.mathOperator,
    });
  }

  const addSubPresets = MATH_FILL_QUICK_PRESETS.filter((p) => p.id.startsWith("addsub-"));
  const otherPresets = MATH_FILL_QUICK_PRESETS.filter((p) => !p.id.startsWith("addsub-"));

  return (
    <aside className={cn("editor-form-col no-print flex flex-col gap-3", className)}>
      <div className="rounded-md border border-border bg-muted/30 p-2.5 text-[0.72rem] leading-snug text-muted-foreground">
        {ssjslxtMode
          ? "竖式方格练题：上方为已知数，下方格内书写过程与结果。词表支持 10,90,99 范围或 22+12;9*8 自定义。「换一批」按范围重新随机。"
          : csfjsfMode
          ? "点快捷出题选择范围并随机生成；首段数字为借十被减数上限。其后可手写 a+b / a-b。「换一批」在保留上限时重新随机。"
          : chainMode
            ? "三连数加减填空；运算符仅支持加、减。点「换一批」按范围重新随机出题。"
            : "点快捷出题一键设范围并换题；下方可微调随机数。结果大于/小于仅加、乘法生效，0 为不限制。"}
      </div>

      {csfjsfMode ? (
        <div className="flex flex-col gap-2">
          <Label className="text-xs font-normal text-muted-foreground">快捷出题</Label>
          <div className="flex flex-wrap gap-1.5">
            {CSFJSF_QUICK_PRESETS.map((p) => (
              <Button
                key={p.id}
                type="button"
                variant="outline"
                size="sm"
                className="h-8 px-2.5 text-xs"
                onClick={() => applyCsfjsfPreset(p)}
              >
                {p.label}
              </Button>
            ))}
          </div>
        </div>
      ) : (
      <div className="flex flex-col gap-2">
        <Label className="text-xs font-normal text-muted-foreground">快捷出题</Label>
        <div className="flex flex-wrap gap-1.5">
          {addSubPresets.map((p) => (
            <Button
              key={p.id}
              type="button"
              variant="outline"
              size="sm"
              className="h-8 px-2.5 text-xs"
              onClick={() => applyQuickPreset(p)}
            >
              {p.label}
            </Button>
          ))}
        </div>
        {!chainMode ? (
          <div className="flex flex-wrap gap-1.5">
            {otherPresets.map((p) => (
              <Button
                key={p.id}
                type="button"
                variant="outline"
                size="sm"
                className="h-8 px-2.5 text-xs"
                onClick={() => applyQuickPreset(p)}
              >
                {p.label}
              </Button>
            ))}
          </div>
        ) : null}
      </div>
      )}

      {!csfjsfMode ? (
      <div className="flex flex-wrap items-center justify-center gap-1.5 text-sm">
        <span className="text-muted-foreground">{ssjslxtMode ? "随机数范围" : "随机数"}</span>
        <Input
          type="number"
          className="h-8 w-14 px-1 text-center"
          min={1}
          max={999}
          value={mathMin}
          onChange={(e) => onMathMinChange(Number(e.target.value))}
          title="最小随机数"
        />
        <span>–</span>
        <Input
          type="number"
          className="h-8 w-14 px-1 text-center"
          min={2}
          max={999}
          value={mathMax}
          onChange={(e) => onMathMaxChange(Number(e.target.value))}
          title="最大随机数"
        />
        {!chainMode ? (
          <>
            <span className="text-muted-foreground">结果 &gt;</span>
            <Input
              type="number"
              className="h-8 w-14 px-1 text-center"
              min={0}
              max={999}
              value={mathResultMin}
              onChange={(e) => onMathResultMinChange(Number(e.target.value))}
            />
            <span className="text-muted-foreground">&lt;</span>
            <Input
              type="number"
              className="h-8 w-14 px-1 text-center"
              min={0}
              max={999}
              value={mathResultMax}
              onChange={(e) => onMathResultMaxChange(Number(e.target.value))}
            />
          </>
        ) : null}
        <Button type="button" variant="secondary" size="sm" onClick={regenerateProblems}>
          换一批
        </Button>
      </div>
      ) : (
        <div className="flex flex-wrap items-center justify-center gap-1.5 text-sm">
          <span className="text-muted-foreground">借十被减数≤</span>
          <Input
            type="number"
            className="h-8 w-14 px-1 text-center"
            min={10}
            max={99}
            value={mathBorrowMax}
            onChange={(e) => {
              const v = Number(e.target.value);
              if (onMathBorrowMaxChange) onMathBorrowMaxChange(v);
            }}
            title="借十法随机被减数上限"
          />
          <Button type="button" variant="secondary" size="sm" onClick={regenerateProblems}>
            换一批
          </Button>
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="math-words" className="text-xs font-normal text-muted-foreground">
          题目内容（；分隔）
        </Label>
        <Textarea
          id="math-words"
          className="min-h-[72px] resize-y font-mono text-sm"
          value={words}
          onChange={(e) => onWordsChange(e.target.value)}
          placeholder={placeholder}
        />
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="math-title" className="text-xs font-normal text-muted-foreground">
            页头标题
          </Label>
          <Textarea
            id="math-title"
            rows={2}
            value={titleStr}
            onChange={(e) => onTitleStrChange(e.target.value)}
            placeholder="填空练习题"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="math-head" className="text-xs font-normal text-muted-foreground">
            页头内容
          </Label>
          <Textarea
            id="math-head"
            rows={2}
            value={headCont}
            onChange={(e) => onHeadContChange(e.target.value)}
            placeholder="[姓名：][年月日]"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="math-op" className="text-xs font-normal text-muted-foreground">
            运算符
          </Label>
          <select
            id="math-op"
            className="h-9 rounded-md border border-input bg-background px-2 text-sm"
            value={mathOperator}
            onChange={(e) => onMathOperatorChange(e.target.value)}
          >
            {operatorOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        {ssjslxtMode && onMathProblemCountChange ? (
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="math-scts" className="text-xs font-normal text-muted-foreground">
              生成题数
            </Label>
            <Input
              id="math-scts"
              type="number"
              min={1}
              max={200}
              value={mathProblemCount}
              onChange={(e) => onMathProblemCountChange(Number(e.target.value))}
            />
          </div>
        ) : null}
        {!csfjsfMode && !ssjslxtMode ? (
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="math-blank" className="text-xs font-normal text-muted-foreground">
              填空位置
            </Label>
            <select
              id="math-blank"
              className="h-9 rounded-md border border-input bg-background px-2 text-sm"
              value={mathBlankPosition}
              onChange={(e) => onMathBlankPositionChange(Number(e.target.value))}
            >
              {blankOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        ) : null}
        {!csfjsfMode && !ssjslxtMode ? (
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="math-rows" className="text-xs font-normal text-muted-foreground">
              一页几行
            </Label>
            <Input
              id="math-rows"
              type="number"
              min={1}
              max={60}
              value={mathRowsPerPage}
              onChange={(e) => onMathRowsPerPageChange(Number(e.target.value))}
            />
          </div>
        ) : null}
        {!ssjslxtMode ? (
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="math-cols" className="text-xs font-normal text-muted-foreground">
              一行几题
            </Label>
            <Input
              id="math-cols"
              type="number"
              min={1}
              max={6}
              value={mathProblemsPerRow}
              onChange={(e) => onMathProblemsPerRowChange(Number(e.target.value))}
            />
          </div>
        ) : null}
        {ssjslxtMode && onCellMmChange ? (
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="math-gsize" className="text-xs font-normal text-muted-foreground">
              方格大小(mm)
            </Label>
            <Input
              id="math-gsize"
              type="number"
              min={6}
              max={20}
              step={1}
              value={cellMm}
              onChange={(e) => onCellMmChange(Number(e.target.value))}
            />
          </div>
        ) : null}
        {ssjslxtMode && onMathColGapTenthsMmChange ? (
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="math-ssljj" className="text-xs font-normal text-muted-foreground">
              算式列距(mm)
            </Label>
            <Input
              id="math-ssljj"
              type="number"
              min={0}
              max={50}
              value={mathColGapTenthsMm / 10}
              onChange={(e) => onMathColGapTenthsMmChange(Number(e.target.value) * 10)}
            />
          </div>
        ) : null}
        {ssjslxtMode && onMathRowGapTenthsMmChange ? (
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="math-gzhjj" className="text-xs font-normal text-muted-foreground">
              行间距(mm)
            </Label>
            <Input
              id="math-gzhjj"
              type="number"
              min={0}
              max={150}
              value={mathRowGapTenthsMm / 10}
              onChange={(e) => onMathRowGapTenthsMmChange(Number(e.target.value) * 10)}
            />
          </div>
        ) : null}
        {!csfjsfMode && !ssjslxtMode ? (
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="math-pages" className="text-xs font-normal text-muted-foreground">
              生成页数
            </Label>
            <Input
              id="math-pages"
              type="number"
              min={1}
              max={30}
              value={mathPageCount}
              onChange={(e) => onMathPageCountChange(Number(e.target.value))}
            />
          </div>
        ) : null}
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="math-fsize" className="text-xs font-normal text-muted-foreground">
            算式字号%
          </Label>
          <Input
            id="math-fsize"
            type="number"
            min={50}
            max={150}
            value={mathFontScale}
            onChange={(e) => onMathFontScaleChange(Number(e.target.value))}
          />
        </div>
        {!csfjsfMode && !ssjslxtMode ? (
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="math-justify" className="text-xs font-normal text-muted-foreground">
              对齐类型
            </Label>
            <select
              id="math-justify"
              className="h-9 rounded-md border border-input bg-background px-2 text-sm"
              value={mathJustify}
              onChange={(e) => onMathJustifyChange(e.target.value)}
            >
              {JUSTIFY_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        ) : null}
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {(csfjsfMode || ssjslxtMode) && onSampleColorChange ? (
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="math-ybzc" className="text-xs font-normal text-muted-foreground">
              样字颜色
            </Label>
            <Input
              id="math-ybzc"
              type="color"
              className="h-9 w-full cursor-pointer p-1"
              value={sampleColor}
              onChange={(e) => onSampleColorChange(e.target.value)}
            />
          </div>
        ) : null}
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="math-tc" className="text-xs font-normal text-muted-foreground">
            {csfjsfMode ? "强调色（如「10」）" : ssjslxtMode ? "描字颜色" : "描字颜色"}
          </Label>
          <Input
            id="math-tc"
            type="color"
            className="h-9 w-full cursor-pointer p-1"
            value={traceColor}
            onChange={(e) => onTraceColorChange(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="math-gc" className="text-xs font-normal text-muted-foreground">
            {csfjsfMode || ssjslxtMode ? "格子线色" : "填空框线色"}
          </Label>
          <Input
            id="math-gc"
            type="color"
            className="h-9 w-full cursor-pointer p-1"
            value={gridColor}
            onChange={(e) => onGridColorChange(e.target.value)}
          />
        </div>
      </div>
    </aside>
  );
}