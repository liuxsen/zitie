import type { ReactNode } from "react";
import { NQEZ_ENGLISH_FONTS } from "@nqez/core";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export type EditorEnsxsgSettingsPanelProps = {
  placeholder: string;
  words: string;
  onWordsChange: (v: string) => void;
  titleStr: string;
  onTitleStrChange: (v: string) => void;
  headCont: string;
  onHeadContChange: (v: string) => void;
  englishFontFile: string;
  onEnglishFontFileChange: (v: string) => void;
  traceRows: number;
  onTraceRowsChange: (v: number) => void;
  blankRows: number;
  onBlankRowsChange: (v: number) => void;
  cellMm: number;
  onCellMmChange: (v: number) => void;
  mathFontScale: number;
  onMathFontScaleChange: (v: number) => void;
  sampleColor: string;
  onSampleColorChange: (v: string) => void;
  traceColor: string;
  onTraceColorChange: (v: string) => void;
  strokeHighlight: string;
  onStrokeHighlightChange: (v: string) => void;
  gridColor: string;
  onGridColorChange: (v: string) => void;
  fillPageTail: boolean;
  onFillPageTailChange: (v: boolean) => void;
  className?: string;
};

function FieldGroup({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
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

export function EditorEnsxsgSettingsPanel({
  placeholder,
  words,
  onWordsChange,
  titleStr,
  onTitleStrChange,
  headCont,
  onHeadContChange,
  englishFontFile,
  onEnglishFontFileChange,
  traceRows,
  onTraceRowsChange,
  blankRows,
  onBlankRowsChange,
  cellMm,
  onCellMmChange,
  mathFontScale,
  onMathFontScaleChange,
  sampleColor,
  onSampleColorChange,
  traceColor,
  onTraceColorChange,
  strokeHighlight,
  onStrokeHighlightChange,
  gridColor,
  onGridColorChange,
  fillPageTail,
  onFillPageTailChange,
  className,
}: EditorEnsxsgSettingsPanelProps) {
  return (
    <aside className={cn("editor-form-col no-print flex flex-col gap-3", className)}>
      <div className="rounded-md border border-border bg-muted/30 p-2.5 text-[0.72rem] leading-snug text-muted-foreground">
        每行一词句；行尾写中文释义。描字次数 = 同一四线格内灰色临摹遍数（黑色样字 1 个另计）。词句过长会另起一行（横排折行待对齐原站 VIP）。
      </div>

      <FieldGroup>
        <Label htmlFor="ensxsg-words" className="text-xs font-normal text-muted-foreground">
          词句内容
        </Label>
        <Textarea
          id="ensxsg-words"
          className="min-h-[88px] resize-y"
          value={words}
          onChange={(e) => onWordsChange(e.target.value)}
          placeholder={placeholder}
        />
      </FieldGroup>

      <FieldGroup>
        <Label htmlFor="ensxsg-font" className="text-xs font-normal text-muted-foreground">
          英文字体
        </Label>
        <select
          id="ensxsg-font"
          className="flex h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
          value={englishFontFile}
          onChange={(e) => onEnglishFontFileChange(e.target.value)}
        >
          {NQEZ_ENGLISH_FONTS.map((o) => (
            <option key={o.file} value={o.file}>
              {o.label}
            </option>
          ))}
        </select>
      </FieldGroup>

      <div className="grid grid-cols-2 gap-2.5">
        <FieldGroup>
          <Label htmlFor="ensxsg-gsize" className="text-xs font-normal text-muted-foreground">
            格子高度（gsize）
          </Label>
          <Input
            id="ensxsg-gsize"
            type="number"
            min={8}
            max={20}
            value={cellMm}
            onChange={(e) => onCellMmChange(Number(e.target.value))}
          />
          <p className="text-[0.7rem] leading-snug text-muted-foreground">单位 mm，默认 12</p>
        </FieldGroup>
        <FieldGroup>
          <Label htmlFor="ensxsg-fsize" className="text-xs font-normal text-muted-foreground">
            字号比例（fsize）
          </Label>
          <Input
            id="ensxsg-fsize"
            type="number"
            min={50}
            max={200}
            step={5}
            value={mathFontScale}
            onChange={(e) => onMathFontScaleChange(Number(e.target.value))}
          />
          <p className="text-[0.7rem] leading-snug text-muted-foreground">100 = 原站默认</p>
        </FieldGroup>
        <FieldGroup>
          <Label htmlFor="ensxsg-mzcs" className="text-xs font-normal text-muted-foreground">
            描字次数（mzcs）
          </Label>
          <Input
            id="ensxsg-mzcs"
            type="number"
            min={0}
            max={6}
            value={traceRows}
            onChange={(e) => onTraceRowsChange(Number(e.target.value))}
          />
        </FieldGroup>
        <FieldGroup>
          <Label htmlFor="ensxsg-kh" className="text-xs font-normal text-muted-foreground">
            空四线格行（kh）
          </Label>
          <Input
            id="ensxsg-kh"
            type="number"
            min={0}
            max={8}
            value={blankRows}
            onChange={(e) => onBlankRowsChange(Number(e.target.value))}
          />
        </FieldGroup>
      </div>

      <FieldGroup>
        <Label htmlFor="ensxsg-title" className="text-xs font-normal text-muted-foreground">
          页头标题
        </Label>
        <Textarea
          id="ensxsg-title"
          rows={2}
          value={titleStr}
          onChange={(e) => onTitleStrChange(e.target.value)}
          placeholder="多页用 @@ 分页"
        />
      </FieldGroup>

      <FieldGroup>
        <Label htmlFor="ensxsg-head" className="text-xs font-normal text-muted-foreground">
          页眉
        </Label>
        <Textarea
          id="ensxsg-head"
          rows={2}
          value={headCont}
          onChange={(e) => onHeadContChange(e.target.value)}
          placeholder="[Name：][Class：][Date：        ]"
        />
      </FieldGroup>

      <div className="flex items-center justify-between gap-3 border-y border-border py-2.5">
        <div className="flex flex-col gap-0.5">
          <Label htmlFor="ensxsg-tcwy" className="text-sm font-normal">
            填充页尾（tcwy）
          </Label>
          <p className="text-[0.7rem] leading-snug text-muted-foreground">
            本页词句排完后，用空四线格铺满剩余高度
          </p>
        </div>
        <Checkbox
          id="ensxsg-tcwy"
          checked={fillPageTail}
          onCheckedChange={(v) => onFillPageTailChange(v === true)}
        />
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <ColorField id="ensxsg-ybzc" label="样字颜色" value={sampleColor} onChange={onSampleColorChange} />
        <ColorField id="ensxsg-tc" label="描字颜色" value={traceColor} onChange={onTraceColorChange} />
        <ColorField
          id="ensxsg-jx"
          label="基线颜色"
          value={strokeHighlight}
          onChange={onStrokeHighlightChange}
        />
        <ColorField id="ensxsg-gc" label="格子线色" value={gridColor} onChange={onGridColorChange} />
      </div>
    </aside>
  );
}