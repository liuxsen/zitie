import type { JiujiuBlankProduct, JiujiuMode } from "@nqez/core";
import type { ReactNode } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export type EditorJiujiuSettingsPanelProps = {
  placeholder: string;
  titleStr: string;
  onTitleStrChange: (v: string) => void;
  headCont: string;
  onHeadContChange: (v: string) => void;
  jiujiuMode: JiujiuMode;
  onJiujiuModeChange: (v: JiujiuMode) => void;
  jiujiuBlankTable: boolean;
  onJiujiuBlankTableChange: (v: boolean) => void;
  jiujiuBlankProduct: JiujiuBlankProduct;
  onJiujiuBlankProductChange: (v: JiujiuBlankProduct) => void;
  jiujiuShowAxisLines: boolean;
  onJiujiuShowAxisLinesChange: (v: boolean) => void;
  traceRows: number;
  onTraceRowsChange: (v: number) => void;
  mathFontScale: number;
  onMathFontScaleChange: (v: number) => void;
  sampleColor: string;
  onSampleColorChange: (v: string) => void;
  traceColor: string;
  onTraceColorChange: (v: string) => void;
  gridColor: string;
  onGridColorChange: (v: string) => void;
  className?: string;
};

const BLANK_PRODUCT_OPTIONS: { value: JiujiuBlankProduct; label: string }[] = [
  { value: "empty", label: "留白" },
  { value: "question", label: "？" },
];

const MODE_OPTIONS: { value: JiujiuMode; label: string; hint: string }[] = [
  {
    value: "combined",
    label: "表+口诀",
    hint: "第 1 页彩色乘法表，第 2 页 45 句口诀（打印 2 页）",
  },
  {
    value: "table",
    label: "仅数字表",
    hint: "9×9 下三角大乘法表，可留空填积",
  },
  {
    value: "koujue",
    label: "仅口诀",
    hint: "三列口诀全文，适合挂墙；可开临摹行",
  },
];

function FieldGroup({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("flex flex-col gap-1.5", className)}>{children}</div>;
}

function ColorField({
  id,
  label,
  value,
  onChange,
  title,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  title?: string;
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
        title={title}
      />
    </FieldGroup>
  );
}

function SwitchRow({
  id,
  label,
  hint,
  checked,
  onCheckedChange,
}: {
  id: string;
  label: string;
  hint?: string;
  checked: boolean;
  onCheckedChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-1">
      <div className="flex min-w-0 flex-col gap-0.5">
        <Label htmlFor={id} className="text-sm font-normal">
          {label}
        </Label>
        {hint ? (
          <p className="text-[0.7rem] leading-snug text-muted-foreground">{hint}</p>
        ) : null}
      </div>
      <Checkbox
        id={id}
        checked={checked}
        onCheckedChange={(v) => onCheckedChange(v === true)}
      />
    </div>
  );
}

export function EditorJiujiuSettingsPanel({
  placeholder,
  titleStr,
  onTitleStrChange,
  headCont,
  onHeadContChange,
  jiujiuMode,
  onJiujiuModeChange,
  jiujiuBlankTable,
  onJiujiuBlankTableChange,
  jiujiuBlankProduct,
  onJiujiuBlankProductChange,
  jiujiuShowAxisLines,
  onJiujiuShowAxisLinesChange,
  traceRows,
  onTraceRowsChange,
  mathFontScale,
  onMathFontScaleChange,
  sampleColor,
  onSampleColorChange,
  traceColor,
  onTraceColorChange,
  gridColor,
  onGridColorChange,
  className,
}: EditorJiujiuSettingsPanelProps) {
  const canBlank = jiujiuMode === "table" || jiujiuMode === "combined";
  const canTrace = jiujiuMode === "koujue" || jiujiuMode === "combined";
  const modeHint = MODE_OPTIONS.find((o) => o.value === jiujiuMode)?.hint ?? "";
  const colorHint =
    jiujiuMode === "table"
      ? "表内配色固定；下列颜色作用于页标题、页眉与页框"
      : jiujiuMode === "koujue"
        ? "口诀正文与下方临摹行"
        : "页框/标题全局；正文·临摹色在第 2 页口诀生效";
  const blankHint =
    jiujiuMode === "combined" ? "作用于第 1 页数字表，预览请切到第 1 页查看" : undefined;

  return (
    <aside className={cn("editor-form-col no-print flex flex-col gap-3", className)}>
      <div className="rounded-md border border-border bg-muted/30 p-2.5 text-[0.72rem] leading-snug text-muted-foreground">
        {placeholder}
        乘积格上色：上半＝行（顶边头）色，下半＝列（左侧边头）色。
      </div>

      <FieldGroup>
        <Label className="text-xs font-normal text-muted-foreground">版式</Label>
        <div
          className="flex rounded-md border border-border p-0.5"
          role="tablist"
          aria-label="九九表版式"
        >
          {MODE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              role="tab"
              aria-selected={jiujiuMode === opt.value}
              className={cn(
                "flex-1 rounded px-1.5 py-1.5 text-xs font-medium transition-colors sm:text-sm",
                jiujiuMode === opt.value
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted"
              )}
              onClick={() => onJiujiuModeChange(opt.value)}
            >
              {opt.label}
            </button>
          ))}
        </div>
        {modeHint ? (
          <p className="text-[0.7rem] leading-snug text-muted-foreground">{modeHint}</p>
        ) : null}
      </FieldGroup>

      <FieldGroup>
        <Label htmlFor="jiujiu-title" className="text-xs font-normal text-muted-foreground">
          页头标题
        </Label>
        <Textarea
          id="jiujiu-title"
          rows={2}
          value={titleStr}
          onChange={(e) => onTitleStrChange(e.target.value)}
          placeholder="表+口诀版式：第一页标题@@第二页标题"
        />
      </FieldGroup>

      <FieldGroup>
        <Label htmlFor="jiujiu-head" className="text-xs font-normal text-muted-foreground">
          页眉
        </Label>
        <Textarea
          id="jiujiu-head"
          rows={2}
          value={headCont}
          onChange={(e) => onHeadContChange(e.target.value)}
          placeholder="[姓名：][班级：][年月日]"
          className="font-mono text-sm"
        />
      </FieldGroup>

      <div className="grid grid-cols-2 gap-2.5">
        <FieldGroup>
          <Label htmlFor="jiujiu-font-scale" className="text-xs font-normal text-muted-foreground">
            字号（%）
          </Label>
          <Input
            id="jiujiu-font-scale"
            type="number"
            min={80}
            max={150}
            value={mathFontScale}
            onChange={(e) => {
              const n = Number(e.target.value);
              if (!Number.isFinite(n)) return;
              onMathFontScaleChange(Math.min(150, Math.max(80, n)));
            }}
          />
          <p className="text-[0.7rem] leading-snug text-muted-foreground">100 为默认大小</p>
        </FieldGroup>
        {canTrace ? (
          <FieldGroup>
            <Label htmlFor="jiujiu-trace" className="text-xs font-normal text-muted-foreground">
              口诀临摹行数
            </Label>
            <Input
              id="jiujiu-trace"
              type="number"
              min={0}
              max={3}
              value={traceRows}
              onChange={(e) => onTraceRowsChange(Number(e.target.value))}
            />
            <p className="text-[0.7rem] leading-snug text-muted-foreground">每句下方的浅色重复行</p>
          </FieldGroup>
        ) : null}
      </div>

      {canBlank ? (
        <div className="mt-1 space-y-2 border-t border-border pt-3">
          <SwitchRow
            id="jiujiu-blank"
            label="数字表积留空"
            hint={blankHint ?? "填空练习：不显示乘积数值"}
            checked={jiujiuBlankTable}
            onCheckedChange={onJiujiuBlankTableChange}
          />
          {jiujiuBlankTable ? (
            <FieldGroup>
              <Label className="text-xs font-normal text-muted-foreground">乘积显示为</Label>
              <div
                className="flex rounded-md border border-border p-0.5"
                role="tablist"
                aria-label="积格填空占位"
              >
                {BLANK_PRODUCT_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    role="tab"
                    aria-selected={jiujiuBlankProduct === opt.value}
                    className={cn(
                      "flex-1 rounded px-1.5 py-1.5 text-xs font-medium transition-colors sm:text-sm",
                      jiujiuBlankProduct === opt.value
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-muted"
                    )}
                    onClick={() => onJiujiuBlankProductChange(opt.value)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </FieldGroup>
          ) : null}
          <SwitchRow
            id="jiujiu-axis-lines"
            label="辅助线条"
            hint="表头与乘积区交界处的十字引导线"
            checked={jiujiuShowAxisLines}
            onCheckedChange={onJiujiuShowAxisLinesChange}
          />
        </div>
      ) : null}

      <p className="text-[0.7rem] leading-snug text-muted-foreground">{colorHint}</p>
      <div className="grid grid-cols-2 gap-2.5">
        <ColorField
          id="jiujiu-sample"
          label={jiujiuMode === "table" ? "页标题颜色" : "正文颜色"}
          value={sampleColor}
          onChange={onSampleColorChange}
        />
        {jiujiuMode !== "table" ? (
          <ColorField
            id="jiujiu-trace-color"
            label="临摹颜色"
            value={traceColor}
            onChange={onTraceColorChange}
          />
        ) : null}
        <ColorField
          id="jiujiu-grid"
          label="页框线色"
          value={gridColor}
          onChange={onGridColorChange}
          title="页眉页脚边框"
        />
      </div>
    </aside>
  );
}