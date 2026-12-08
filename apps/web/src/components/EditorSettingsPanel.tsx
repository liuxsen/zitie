import type { ReactNode } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export type EditorSettingsPanelProps = {
  placeholder: string;
  words: string;
  onWordsChange: (v: string) => void;
  titleStr: string;
  onTitleStrChange: (v: string) => void;
  headCont: string;
  onHeadContChange: (v: string) => void;
  footCont: string;
  onFootContChange: (v: string) => void;
  cols: number;
  onColsChange: (v: number) => void;
  traceRows: number;
  onTraceRowsChange: (v: number) => void;
  showTraceRows: boolean;
  traceRowsHint?: string;
  blankRows: number;
  onBlankRowsChange: (v: number) => void;
  showBlankRows: boolean;
  blankRowsHint?: string;
  blankRowsMin: number;
  traceRowsMin: number;
  cellMm: number;
  onCellMmChange: (v: number) => void;
  cellMmMin: number;
  cellMmMax: number;
  sampleColor: string;
  onSampleColorChange: (v: string) => void;
  traceColor: string;
  onTraceColorChange: (v: string) => void;
  strokeHighlight: string;
  onStrokeHighlightChange: (v: string) => void;
  gridColor: string;
  onGridColorChange: (v: string) => void;
  showPinyin: boolean;
  onShowPinyinChange: (v: boolean) => void;
  showStrokeOrder: boolean;
  onShowStrokeOrderChange: (v: boolean) => void;
  /** pyzdyszlx：词语成语仅描红，隐藏笔画开关 */
  hideStrokeOrderSwitch?: boolean;
  showStrokeOrderMode: boolean;
  strokeOrderMode: "grid" | "band";
  onStrokeOrderModeChange: (v: boolean) => void;
  strokeBandStyle?:
    | "gezi"
    | "nogezi"
    | "qianghua"
    | "bihuajializi"
    | "jdszt"
    | "ciyusz"
    | "pyzdyszlx";
  strokeOrderLabel?: string;
  pyCharBreak?: "newline" | "inline";
  onPyCharBreakChange?: (v: "newline" | "inline") => void;
  showPyCharBreak?: boolean;
  pyzdContentMode?: "normal" | "word" | "idiom";
  onPyzdContentModeChange?: (v: "normal" | "word" | "idiom") => void;
  showStrokeCountOption: boolean;
  showStrokeCount: boolean;
  onShowStrokeCountChange: (v: boolean) => void;
  showFillPageTail: boolean;
  fillPageTail: boolean;
  onFillPageTailChange: (v: boolean) => void;
  pageBandHint?: string;
  showGridFields?: boolean;
  showColsField?: boolean;
  className?: string;
};

function FieldGroup({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("flex flex-col gap-1.5", className)}>{children}</div>;
}

function ColorField({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <FieldGroup>
      <Label htmlFor={id} className="text-xs font-normal text-muted-foreground">
        {label}
      </Label>
      <Input
        id={id}
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 w-full cursor-pointer p-1"
      />
    </FieldGroup>
  );
}

function SwitchRow({
  id,
  label,
  checked,
  onCheckedChange,
}: {
  id: string;
  label: string;
  checked: boolean;
  onCheckedChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-1">
      <Label htmlFor={id} className="text-sm font-normal">
        {label}
      </Label>
      <Checkbox id={id} checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  );
}

export function EditorSettingsPanel({
  placeholder,
  words,
  onWordsChange,
  titleStr,
  onTitleStrChange,
  headCont,
  onHeadContChange,
  footCont,
  onFootContChange,
  cols,
  onColsChange,
  traceRows,
  onTraceRowsChange,
  showTraceRows,
  traceRowsHint,
  blankRows,
  onBlankRowsChange,
  showBlankRows,
  blankRowsHint,
  blankRowsMin,
  traceRowsMin,
  cellMm,
  onCellMmChange,
  cellMmMin,
  cellMmMax,
  sampleColor,
  onSampleColorChange,
  traceColor,
  onTraceColorChange,
  strokeHighlight,
  onStrokeHighlightChange,
  gridColor,
  onGridColorChange,
  showPinyin,
  onShowPinyinChange,
  showStrokeOrder,
  onShowStrokeOrderChange,
  hideStrokeOrderSwitch,
  showStrokeOrderMode,
  strokeOrderMode,
  onStrokeOrderModeChange,
  strokeBandStyle,
  strokeOrderLabel = "笔顺矢量",
  pyCharBreak,
  onPyCharBreakChange,
  showPyCharBreak,
  pyzdContentMode,
  onPyzdContentModeChange,
  showStrokeCountOption,
  showStrokeCount,
  onShowStrokeCountChange,
  showFillPageTail,
  fillPageTail,
  onFillPageTailChange,
  pageBandHint,
  showGridFields = true,
  showColsField = true,
  className,
}: EditorSettingsPanelProps) {
  return (
    <aside className={cn("editor-form-col no-print flex flex-col gap-3", className)}>
      <FieldGroup>
        <Label htmlFor="words" className="text-xs font-normal text-muted-foreground">
          字帖内容
        </Label>
        <Textarea
          id="words"
          className="min-h-[88px] resize-y"
          value={words}
          onChange={(e) => onWordsChange(e.target.value)}
          placeholder={placeholder}
        />
      </FieldGroup>

      {strokeBandStyle === "pyzdyszlx" && onPyzdContentModeChange ? (
        <FieldGroup>
          <Label className="text-xs font-normal text-muted-foreground">内容模式</Label>
          <div
            className="flex rounded-md border border-border p-0.5"
            role="tablist"
            aria-label="拼音字帖内容模式"
          >
            {(
              [
                ["normal", "普通"],
                ["word", "词语"],
                ["idiom", "成语"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={pyzdContentMode === value}
                className={cn(
                  "flex-1 rounded px-2 py-1.5 text-sm transition-colors",
                  pyzdContentMode === value
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted"
                )}
                onClick={() => onPyzdContentModeChange(value)}
              >
                {label}
              </button>
            ))}
          </div>
        </FieldGroup>
      ) : null}

      <FieldGroup>
        <Label htmlFor="titleStr" className="text-xs font-normal text-muted-foreground">
          页头标题
        </Label>
        <Textarea
          id="titleStr"
          rows={2}
          value={titleStr}
          onChange={(e) => onTitleStrChange(e.target.value)}
          placeholder="例：第一页标题@@第二页标题"
        />
      </FieldGroup>

      <FieldGroup>
        <Label htmlFor="headCont" className="text-xs font-normal text-muted-foreground">
          页头内容
        </Label>
        <Textarea
          id="headCont"
          rows={2}
          value={headCont}
          onChange={(e) => onHeadContChange(e.target.value)}
          placeholder="[姓名：][年月日]"
        />
      </FieldGroup>

      <FieldGroup>
        <Label htmlFor="footCont" className="text-xs font-normal text-muted-foreground">
          页脚内容
        </Label>
        <Textarea
          id="footCont"
          rows={2}
          value={footCont}
          onChange={(e) => onFootContChange(e.target.value)}
          placeholder="[#页码#]（引擎待接入）"
        />
      </FieldGroup>

      {showGridFields || showTraceRows || showBlankRows ? (
      <div className="grid grid-cols-2 gap-2.5">
        {showGridFields && showColsField ? (
        <FieldGroup>
          <Label htmlFor="cols" className="text-xs font-normal text-muted-foreground">
            每行格数
          </Label>
          <Input
            id="cols"
            type="number"
            min={1}
            max={20}
            value={cols}
            onChange={(e) => onColsChange(Number(e.target.value))}
          />
        </FieldGroup>
        ) : null}
        {showTraceRows ? (
          <FieldGroup>
            <Label htmlFor="traceRows" className="text-xs font-normal text-muted-foreground">
              描字行数
            </Label>
            <Input
              id="traceRows"
              type="number"
              min={traceRowsMin}
              max={6}
              value={traceRows}
              onChange={(e) => onTraceRowsChange(Number(e.target.value))}
            />
            {traceRowsHint ? (
              <p className="text-[0.7rem] leading-snug text-muted-foreground">{traceRowsHint}</p>
            ) : null}
          </FieldGroup>
        ) : null}
        {showBlankRows ? (
          <FieldGroup>
            <Label htmlFor="blankRows" className="text-xs font-normal text-muted-foreground">
              空行数量
            </Label>
            <Input
              id="blankRows"
              type="number"
              min={blankRowsMin}
              max={20}
              value={blankRows}
              onChange={(e) => onBlankRowsChange(Number(e.target.value))}
            />
            {blankRowsHint ? (
              <p className="text-[0.7rem] leading-snug text-muted-foreground">{blankRowsHint}</p>
            ) : null}
          </FieldGroup>
        ) : null}
        {showGridFields ? (
        <FieldGroup>
          <Label htmlFor="cellMm" className="text-xs font-normal text-muted-foreground">
            格子 mm
          </Label>
          <Input
            id="cellMm"
            type="number"
            min={cellMmMin}
            max={cellMmMax}
            value={cellMm}
            onChange={(e) => onCellMmChange(Number(e.target.value))}
          />
        </FieldGroup>
        ) : null}
      </div>
      ) : null}

      <div className="grid grid-cols-2 gap-2.5">
        <ColorField id="sampleColor" label="样字颜色" value={sampleColor} onChange={onSampleColorChange} />
        <ColorField id="traceColor" label="描字颜色" value={traceColor} onChange={onTraceColorChange} />
        <ColorField
          id="strokeHighlight"
          label="笔顺高亮"
          value={strokeHighlight}
          onChange={onStrokeHighlightChange}
        />
        <ColorField id="gridColor" label="格子线色" value={gridColor} onChange={onGridColorChange} />
      </div>

      <div className="mt-1 space-y-0.5 border-t border-border pt-3">
        <SwitchRow id="showPinyin" label="显示拼音" checked={showPinyin} onCheckedChange={onShowPinyinChange} />
        {hideStrokeOrderSwitch ? null : (
          <SwitchRow
            id="showStrokeOrder"
            label={strokeOrderLabel}
            checked={showStrokeOrder}
            onCheckedChange={onShowStrokeOrderChange}
          />
        )}
        {showPyCharBreak && onPyCharBreakChange ? (
          <FieldGroup className="py-1">
            <Label htmlFor="pyCharBreak" className="text-xs font-normal text-muted-foreground">
              下一字排版
            </Label>
            <select
              id="pyCharBreak"
              className="border-input bg-background h-9 w-full rounded-md border px-2 text-sm"
              value={pyCharBreak ?? "newline"}
              onChange={(e) =>
                onPyCharBreakChange(e.target.value as "newline" | "inline")
              }
            >
              <option value="newline">另起一行</option>
              <option value="inline">当前行继续</option>
            </select>
          </FieldGroup>
        ) : null}
        {showStrokeOrderMode ? (
          <SwitchRow
            id="strokeOrderMode"
            label="格子笔顺"
            checked={strokeOrderMode === "band"}
            onCheckedChange={onStrokeOrderModeChange}
          />
        ) : strokeBandStyle === "nogezi" ? (
          <p className="field-hint editor-hint-block">无格笔顺 + 拼音条（zdyszlx 版式）</p>
        ) : strokeBandStyle === "qianghua" ? (
          <p className="field-hint editor-hint-block">生字强化：笔顺步进 + 描红 + 练空格（dyzszt 版式）</p>
        ) : strokeBandStyle === "pyzdyszlx" ? (
          <p className="field-hint editor-hint-block">
            {pyzdContentMode === "normal"
              ? "普通：每字一行拼音四线格+田字格，可开笔画临摹。"
              : pyzdContentMode === "word"
                ? "词语：逗号分词横排，首行 # 与词组一一对应，整字描红。"
                : "成语：同词语，词与词之间空两列。"}
          </p>
        ) : null}
        {showStrokeCountOption ? (
          <SwitchRow
            id="showStrokeCount"
            label="显示笔画数"
            checked={showStrokeCount}
            onCheckedChange={onShowStrokeCountChange}
          />
        ) : null}
        {showFillPageTail ? (
          <SwitchRow
            id="fillPageTail"
            label="填充页底空格（省纸）"
            checked={fillPageTail}
            onCheckedChange={onFillPageTailChange}
          />
        ) : null}
      </div>

      {pageBandHint ? (
        <p className="editor-hint editor-hint-block text-left">{pageBandHint}</p>
      ) : null}
    </aside>
  );
}