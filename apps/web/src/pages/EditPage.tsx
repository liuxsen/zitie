import {
  generateCsfjsfWordsString,
  generateMathWordsString,
  generateSsjslxtWordsString,
  NQEZ_DEFAULT_ENGLISH_FONT_FILE,
  type JiujiuBlankProduct,
  type JiujiuMode,
} from "@nqez/core";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { createSheet, fetchTemplate, type LayoutPayload } from "../api";
import { EditorEnsxsgSettingsPanel } from "../components/EditorEnsxsgSettingsPanel";
import { EditorJiujiuSettingsPanel } from "../components/EditorJiujiuSettingsPanel";
import { EditorMathFillSettingsPanel } from "../components/EditorMathFillSettingsPanel";
import { EditorSettingsPanel } from "../components/EditorSettingsPanel";
import { SheetPreview } from "../components/SheetPreview";
import { useDebouncedPreview } from "../hooks/useDebouncedPreview";
import { PYZDYSZLX_DEMO_WORDS } from "../pyzdyszlxDemos";

const GRID_OPTIONS = [
  { value: "tian", label: "田字格" },
  { value: "mi", label: "米字格" },
  { value: "cross", label: "交叉格" },
  { value: "square", label: "方格" },
  { value: "huigong", label: "回宫格" },
  { value: "pinyin", label: "拼音格" },
  { value: "hline", label: "横线格" },
  { value: "none", label: "无格" },
];

const PAPER_OPTIONS = [
  { value: "A4-portrait", label: "A4 纵", size: "210×297" },
  { value: "A4-landscape", label: "A4 横", size: "297×210" },
  { value: "A5-portrait", label: "A5 纵", size: "148×210" },
];

export function EditPage() {
  const { slug = "" } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState(slug);
  const [placeholder, setPlaceholder] = useState("");
  const [words, setWords] = useState("楷体笔顺描写练习");
  const [titleStr, setTitleStr] = useState("");
  const [headCont, setHeadCont] = useState("");
  const [footCont, setFootCont] = useState("");
  const [cols, setCols] = useState(12);
  const [traceRows, setTraceRows] = useState(1);
  const [strokeOrderMode, setStrokeOrderMode] = useState<"grid" | "band">("grid");
  const [strokeBandStyle, setStrokeBandStyle] = useState<
    | "gezi"
    | "nogezi"
    | "qianghua"
    | "bihuajializi"
    | "jdszt"
    | "ciyusz"
    | "pyzdyszlx"
    | undefined
  >();
  const [pyCharBreak, setPyCharBreak] = useState<"newline" | "inline">("newline");
  const [pyzdContentMode, setPyzdContentMode] = useState<"normal" | "word" | "idiom">("normal");
  const [showStrokeCount, setShowStrokeCount] = useState(false);
  const [blankRows, setBlankRows] = useState(8);
  const [cellMm, setCellMm] = useState(16);
  const [grid, setGrid] = useState("tian");
  const [paper, setPaper] = useState("A4-portrait");
  const [sampleColor, setSampleColor] = useState("#000000");
  const [traceColor, setTraceColor] = useState("#cccccc");
  const [strokeHighlight, setStrokeHighlight] = useState("#ff9999");
  const [gridColor, setGridColor] = useState("#13b061");
  const [showPinyin, setShowPinyin] = useState(false);
  const [showStrokeOrder, setShowStrokeOrder] = useState(true);
  const [fillPageTail, setFillPageTail] = useState(true);
  const [pageLayout, setPageLayout] = useState<LayoutPayload["pageLayout"]>("default");
  const [mathMin, setMathMin] = useState(1);
  const [mathMax, setMathMax] = useState(20);
  const [mathResultMin, setMathResultMin] = useState(0);
  const [mathResultMax, setMathResultMax] = useState(0);
  const [mathOperator, setMathOperator] = useState("+");
  const [mathBlankPosition, setMathBlankPosition] = useState(3);
  const [mathRowsPerPage, setMathRowsPerPage] = useState(10);
  const [mathProblemsPerRow, setMathProblemsPerRow] = useState(3);
  const [mathPageCount, setMathPageCount] = useState(1);
  const [mathFontScale, setMathFontScale] = useState(100);
  const [mathJustify, setMathJustify] = useState("space-between");
  const [mathBorrowMax, setMathBorrowMax] = useState(29);
  const [mathProblemCount, setMathProblemCount] = useState(30);
  const [mathColGapTenthsMm, setMathColGapTenthsMm] = useState(100);
  const [mathRowGapTenthsMm, setMathRowGapTenthsMm] = useState(80);
  const [mathFillStyle, setMathFillStyle] = useState<"binary" | "chain">("binary");
  const [englishFontFile, setEnglishFontFile] = useState<string>(NQEZ_DEFAULT_ENGLISH_FONT_FILE);
  const [jiujiuMode, setJiujiuMode] = useState<JiujiuMode>("combined");
  const [jiujiuBlankTable, setJiujiuBlankTable] = useState(false);
  const [jiujiuBlankProduct, setJiujiuBlankProduct] = useState<JiujiuBlankProduct>("empty");
  const [jiujiuShowAxisLines, setJiujiuShowAxisLines] = useState(true);
  const [jiujiuBaseLayout, setJiujiuBaseLayout] = useState<LayoutPayload>({});
  const [jiujiuPageIndex, setJiujiuPageIndex] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const isJiujiu = slug === "jiujiukoujue" || pageLayout === "jiujiu";
  const isSsjslxt = slug === "ssjslxt" || pageLayout === "ssjslxt";
  const isCsfjsf = slug === "csfjsf" || pageLayout === "csfjsf";
  const isMathFill =
    slug === "sjstklxt" ||
    slug === "sxlstklxt" ||
    slug === "ssjslxt" ||
    pageLayout === "mathFill" ||
    isCsfjsf ||
    isSsjslxt;
  const isEnsxsg = slug === "ensxsg" || pageLayout === "ensxsg";
  const isChainMath = mathFillStyle === "chain" || slug === "sxlstklxt";

  const handlePyzdContentModeChange = useCallback(
    (mode: "normal" | "word" | "idiom") => {
      if (mode === pyzdContentMode) return;
      setPyzdContentMode(mode);
      if (strokeBandStyle === "pyzdyszlx") {
        setWords(PYZDYSZLX_DEMO_WORDS[mode]);
      }
    },
    [pyzdContentMode, strokeBandStyle]
  );

  useEffect(() => {
    fetchTemplate(slug)
      .then((t) => {
        setName(t.name);
        setPlaceholder(t.wordsPlaceholder);
        const dl = t.defaultLayout as Record<string, unknown> | undefined;
        if (dl?.pageLayout) setPageLayout(dl.pageLayout as LayoutPayload["pageLayout"]);
        const isMathTpl =
          slug === "sjstklxt" ||
          slug === "sxlstklxt" ||
          slug === "csfjsf" ||
          slug === "ssjslxt" ||
          dl?.pageLayout === "mathFill" ||
          dl?.pageLayout === "csfjsf" ||
          dl?.pageLayout === "ssjslxt";
        if (slug === "jiujiukoujue" || dl?.pageLayout === "jiujiu") {
          setJiujiuBaseLayout((t.defaultLayout ?? {}) as LayoutPayload);
          setTitleStr("九九乘法口诀表");
          setWords("");
          const mode = dl?.jiujiuMode as JiujiuMode | undefined;
          if (mode) setJiujiuMode(mode);
          if (typeof dl?.jiujiuBlankTable === "boolean") {
            setJiujiuBlankTable(dl.jiujiuBlankTable);
          }
          const blankProduct = dl?.jiujiuBlankProduct as JiujiuBlankProduct | undefined;
          if (blankProduct === "empty" || blankProduct === "question") {
            setJiujiuBlankProduct(blankProduct);
          }
          if (typeof dl?.jiujiuShowAxisLines === "boolean") {
            setJiujiuShowAxisLines(dl.jiujiuShowAxisLines);
          }
          if (t.defaultLayout?.traceRows !== undefined) {
            setTraceRows(t.defaultLayout.traceRows);
          }
          if (typeof t.defaultLayout?.mathFontScale === "number") {
            setMathFontScale(t.defaultLayout.mathFontScale);
          }
        } else if (isMathTpl) {
          setTitleStr(
            slug === "csfjsf"
              ? "凑十法练习题"
              : slug === "sxlstklxt"
                ? "连数填空练习题"
                : slug === "ssjslxt"
                  ? "随机竖式计算题"
                  : "填空练习题"
          );
          setWords(typeof t.defaultWords === "string" ? t.defaultWords : "");
        } else if (t.defaultWords) {
          setWords(t.defaultWords);
        }
        if (t.defaultHeadContent) setHeadCont(t.defaultHeadContent);
        if (t.defaultLayout?.colsPerRow) setCols(t.defaultLayout.colsPerRow);
        if (t.defaultLayout?.traceRows !== undefined) setTraceRows(t.defaultLayout.traceRows);
        if (t.defaultLayout?.blankRows !== undefined) setBlankRows(t.defaultLayout.blankRows);
        if (t.defaultLayout?.cellMm) setCellMm(t.defaultLayout.cellMm);
        if (t.defaultLayout?.grid) setGrid(t.defaultLayout.grid);
        if (t.defaultLayout?.showPinyin) setShowPinyin(true);
        if (t.defaultLayout?.showStrokeOrder !== undefined) {
          setShowStrokeOrder(t.defaultLayout.showStrokeOrder);
        }
        if (t.defaultLayout?.strokeOrderMode) {
          setStrokeOrderMode(t.defaultLayout.strokeOrderMode as "grid" | "band");
        }
        if (t.defaultLayout?.strokeBandStyle) {
          setStrokeBandStyle(t.defaultLayout.strokeBandStyle);
        }
        const pyBreak = (dl as { pyCharBreak?: "newline" | "inline" })?.pyCharBreak;
        if (pyBreak === "newline" || pyBreak === "inline") setPyCharBreak(pyBreak);
        const pcm = (dl as { pyzdContentMode?: "normal" | "word" | "idiom" })?.pyzdContentMode;
        if (pcm === "normal" || pcm === "word" || pcm === "idiom") setPyzdContentMode(pcm);
        if (t.defaultLayout?.showStrokeCount) setShowStrokeCount(true);
        if (typeof t.defaultLayout?.fillPageTail === "boolean") {
          setFillPageTail(t.defaultLayout.fillPageTail);
        }
        if (typeof dl?.sampleColor === "string") setSampleColor(dl.sampleColor);
        if (typeof dl?.traceColor === "string") setTraceColor(dl.traceColor);
        if (typeof dl?.strokeHighlightColor === "string") setStrokeHighlight(dl.strokeHighlightColor);
        if (typeof dl?.gridColor === "string") setGridColor(dl.gridColor);
        if (dl?.cellMm === 0) setCellMm(0);
        if (typeof dl?.mathMin === "number") setMathMin(dl.mathMin);
        if (typeof dl?.mathMax === "number") setMathMax(dl.mathMax);
        if (typeof dl?.mathResultMin === "number") setMathResultMin(dl.mathResultMin);
        if (typeof dl?.mathResultMax === "number") setMathResultMax(dl.mathResultMax);
        if (typeof dl?.mathOperator === "string") setMathOperator(dl.mathOperator);
        if (typeof dl?.mathBlankPosition === "number") setMathBlankPosition(dl.mathBlankPosition);
        if (typeof dl?.mathRowsPerPage === "number") setMathRowsPerPage(dl.mathRowsPerPage);
        if (typeof dl?.mathProblemsPerRow === "number") setMathProblemsPerRow(dl.mathProblemsPerRow);
        if (typeof dl?.mathPageCount === "number") setMathPageCount(dl.mathPageCount);
        if (typeof dl?.mathFontScale === "number") setMathFontScale(dl.mathFontScale);
        if (typeof dl?.mathJustify === "string") setMathJustify(dl.mathJustify);
        if (typeof dl?.mathBorrowMax === "number") setMathBorrowMax(dl.mathBorrowMax);
        if (typeof dl?.mathProblemCount === "number") setMathProblemCount(dl.mathProblemCount);
        if (typeof dl?.mathColGapTenthsMm === "number") setMathColGapTenthsMm(dl.mathColGapTenthsMm);
        if (typeof dl?.mathRowGapTenthsMm === "number") setMathRowGapTenthsMm(dl.mathRowGapTenthsMm);
        if (typeof dl?.englishFontFile === "string") setEnglishFontFile(dl.englishFontFile as string);
        if (dl?.mathFillStyle === "chain" || slug === "sxlstklxt") {
          setMathFillStyle("chain");
        } else if (dl?.mathFillStyle === "binary") {
          setMathFillStyle("binary");
        }
      })
      .catch(() => setName(slug))
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    if (!isJiujiu) return;
    setJiujiuPageIndex(0);
  }, [isJiujiu, jiujiuMode, jiujiuBlankTable, jiujiuBlankProduct]);

  useEffect(() => {
    if (loading || !isMathFill || words.trim()) return;
    if (isSsjslxt) {
      setWords(
        generateSsjslxtWordsString({
          templateId: "ssjslxt",
          pageLayout: "ssjslxt",
          paper: paper as "A4-portrait",
          grid: "square",
          colsPerRow: 10,
          traceRows: 0,
          blankRows: 0,
          cellMm,
          sampleColor,
          traceColor,
          gridColor,
          paperMarginsMm: { top: 15, right: 15, bottom: 17, left: 15 },
          fontFamily: "KaiTi, serif",
          fontSizePt: 28,
          showPinyin: false,
          showStrokeOrder: false,
          strokeOrderMode: "grid",
          cborder: "0-0",
          fillPageTail: false,
          mathOperator: mathOperator as "×",
          mathMin,
          mathMax,
          mathResultMax,
          mathProblemCount,
          mathFontScale,
          mathColGapTenthsMm,
          mathRowGapTenthsMm,
          mathCellGapHalfPx: 2,
        })
      );
      return;
    }
    if (isCsfjsf) {
      setWords(
        generateCsfjsfWordsString({
          templateId: "csfjsf",
          pageLayout: "csfjsf",
          paper: paper as "A4-portrait",
          grid: "none",
          colsPerRow: mathProblemsPerRow,
          traceRows: 0,
          blankRows: mathRowsPerPage,
          cellMm: 0,
          sampleColor,
          traceColor,
          gridColor,
          paperMarginsMm: { top: 15, right: 15, bottom: 17, left: 15 },
          fontFamily: "KaiTi, serif",
          fontSizePt: 28,
          showPinyin: false,
          showStrokeOrder: false,
          strokeOrderMode: "grid",
          cborder: "2-10",
          fillPageTail: false,
          mathOperator: mathOperator as "+-",
          mathProblemsPerRow,
          mathPageCount,
          mathFontScale,
          mathBorrowMax,
          mathColGapTenthsMm: 120,
          mathRowGapTenthsMm: 140,
        })
      );
      return;
    }
    setWords(
      generateMathWordsString({
        templateId: slug,
        mathFillStyle: isChainMath ? "chain" : "binary",
        paper: paper as "A4-portrait",
        grid: "none",
        colsPerRow: mathProblemsPerRow,
        traceRows: 0,
        blankRows: mathRowsPerPage,
        cellMm: 0,
        sampleColor,
        traceColor,
        gridColor,
        strokeHighlightColor: strokeHighlight,
        paperMarginsMm: { top: 15, right: 15, bottom: 17, left: 15 },
        fontFamily: "KaiTi, serif",
        fontSizePt: 28,
        showPinyin: false,
        showStrokeOrder: false,
        strokeOrderMode: "grid",
        cborder: "0-0",
        fillPageTail: false,
        pageLayout: "mathFill",
        mathMin,
        mathMax,
        mathResultMin,
        mathResultMax,
        mathOperator: mathOperator as "+",
        mathBlankPosition: mathBlankPosition as 3,
        mathRowsPerPage,
        mathProblemsPerRow,
        mathPageCount,
        mathFontScale,
        mathJustify: mathJustify as "space-between",
        mathColGapPx: 50,
        mathBoxRadiusPx: 4,
      })
    );
  }, [loading, isMathFill, isCsfjsf, isSsjslxt]);

  const layout: LayoutPayload = useMemo(
    () =>
      isJiujiu
        ? {
            ...jiujiuBaseLayout,
            paper,
            grid: "none",
            pageLayout: "jiujiu",
            colsPerRow: 1,
            traceRows,
            blankRows: 0,
            cellMm: 0,
            sampleColor,
            traceColor,
            gridColor,
            showStrokeOrder: false,
            showPinyin: false,
            strokeOrderMode: "grid",
            fillPageTail: false,
            mathFontScale,
            jiujiuMode,
            jiujiuBlankTable,
            jiujiuBlankProduct,
            jiujiuShowAxisLines,
          }
        : isMathFill
        ? {
            paper,
            grid: isSsjslxt ? "square" : "none",
            pageLayout: isCsfjsf ? "csfjsf" : isSsjslxt ? "ssjslxt" : "mathFill",
            colsPerRow: isSsjslxt ? 10 : mathProblemsPerRow,
            blankRows: isSsjslxt ? 0 : mathRowsPerPage,
            traceRows: 0,
            cellMm: isSsjslxt ? cellMm : 0,
            sampleColor: isCsfjsf || isSsjslxt ? sampleColor : undefined,
            traceColor,
            gridColor,
            showStrokeOrder: false,
            showPinyin: false,
            strokeOrderMode: "grid",
            fillPageTail: false,
            cborder: isCsfjsf ? "2-10" : isSsjslxt ? "0-0" : undefined,
            mathProblemCount: isSsjslxt ? mathProblemCount : undefined,
            mathCellGapHalfPx: isSsjslxt ? 2 : undefined,
            mathMin,
            mathMax,
            mathResultMin,
            mathResultMax,
            mathOperator,
            mathBlankPosition,
            mathRowsPerPage,
            mathProblemsPerRow,
            mathPageCount,
            mathFontScale,
            mathJustify,
            mathColGapPx: 50,
            mathBoxRadiusPx: 4,
            mathFillStyle: isChainMath ? "chain" : "binary",
            mathBorrowMax: isCsfjsf ? mathBorrowMax : undefined,
            mathColGapTenthsMm: isSsjslxt ? mathColGapTenthsMm : isCsfjsf ? 120 : undefined,
            mathRowGapTenthsMm: isSsjslxt ? mathRowGapTenthsMm : isCsfjsf ? 140 : undefined,
          }
        : isEnsxsg
          ? {
              paper,
              grid: "hline",
              pageLayout: "ensxsg",
              colsPerRow: 1,
              traceRows,
              blankRows,
              cellMm,
              sampleColor,
              traceColor,
              gridColor,
              strokeHighlightColor: strokeHighlight,
              showPinyin: false,
              showStrokeOrder: false,
              strokeOrderMode: "grid",
              fillPageTail,
              englishFontFile,
              mathFontScale,
            }
          : {
              paper,
              grid,
              pageLayout,
              colsPerRow: cols,
              traceRows,
              blankRows,
              cellMm,
              sampleColor,
              traceColor,
              gridColor,
              strokeHighlightColor: strokeHighlight,
              showPinyin,
              showStrokeOrder,
              strokeOrderMode,
              strokeBandStyle,
              showStrokeCount,
              fillPageTail,
              pyCharBreak:
                strokeBandStyle === "pyzdyszlx" ? pyCharBreak : undefined,
              pyzdContentMode:
                strokeBandStyle === "pyzdyszlx" ? pyzdContentMode : undefined,
            },
    [
      isJiujiu,
      jiujiuBaseLayout,
      isMathFill,
      jiujiuMode,
      jiujiuBlankTable,
      jiujiuBlankProduct,
      jiujiuShowAxisLines,
      traceRows,
      paper,
      grid,
      cols,
      traceRows,
      blankRows,
      cellMm,
      sampleColor,
      traceColor,
      gridColor,
      strokeHighlight,
      showPinyin,
      showStrokeOrder,
      strokeOrderMode,
      strokeBandStyle,
      showStrokeCount,
      fillPageTail,
      pyCharBreak,
      pyzdContentMode,
      mathMin,
      mathMax,
      mathResultMin,
      mathResultMax,
      mathOperator,
      mathBlankPosition,
      mathRowsPerPage,
      mathProblemsPerRow,
      mathPageCount,
      mathFontScale,
      mathJustify,
      isChainMath,
      isCsfjsf,
      mathBorrowMax,
      pageLayout,
      isEnsxsg,
      englishFontFile,
      mathFontScale,
      fillPageTail,
    ]
  );

  const { pages, meta, loading: previewLoading, error: previewError } = useDebouncedPreview(
    slug,
    words,
    layout,
    titleStr,
    headCont
  );

  const paperLabel = PAPER_OPTIONS.find((p) => p.value === paper)?.size ?? "210×297";

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { id } = await createSheet({
        templateId: slug,
        words,
        layout,
        titleStr,
        headContent: headCont,
      });
      navigate(`/view/${id}`);
    } finally {
      setSubmitting(false);
    }
  }

  function onPrint() {
    window.print();
  }

  if (loading) return <p className="editor-loading">加载模板…</p>;

  return (
    <div className="editor-shell">
      <div className="editor-topbar no-print">
        <div className="editor-topbar-left">
          <Link to="/" className="editor-logo">
            帖生成器
          </Link>
          <Link to="/hub" className="editor-hub-link">
            模板中心
          </Link>
          <span className="editor-template-name">{name}</span>
        </div>
        <div className="editor-topbar-tools">
          <label className="tool-chip">
            纸张
            <select value={paper} onChange={(e) => setPaper(e.target.value)}>
              {PAPER_OPTIONS.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label} {p.size}
                </option>
              ))}
            </select>
          </label>
          <span className="tool-static">{paperLabel} mm</span>
          {isJiujiu ? (
            <span className="tool-static text-muted-foreground">九九口诀 · 单页打印</span>
          ) : !isMathFill ? (
            isEnsxsg ? (
              <span className="tool-static text-muted-foreground">英文四线格</span>
            ) : (
              <>
                <label className="tool-chip">
                  格子
                  <select value={grid} onChange={(e) => setGrid(e.target.value)}>
                    {GRID_OPTIONS.map((g) => (
                      <option key={g.value} value={g.value}>
                        {g.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="tool-chip">
                  大小
                  <input
                    type="number"
                    min={10}
                    max={30}
                    value={cellMm}
                    onChange={(e) => setCellMm(Number(e.target.value))}
                  />
                  mm
                </label>
                <label className="tool-chip">
                  每行
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={cols}
                    onChange={(e) => setCols(Number(e.target.value))}
                  />
                </label>
              </>
            )
          ) : (
            <span className="tool-static text-muted-foreground">算术填空版式</span>
          )}
        </div>
      </div>

      <form id="editor-sheet-form" className="editor-workspace" onSubmit={onSubmit}>
        <div className="editor-preview-col no-print">
          <SheetPreview
            pages={pages}
            loading={previewLoading}
            pageIndex={isJiujiu ? jiujiuPageIndex : undefined}
            onPageIndexChange={isJiujiu ? setJiujiuPageIndex : undefined}
            toolbarStart={
              <>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? "生成中…" : "生成字帖"}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={onPrint}
                  disabled={!pages.length}
                >
                  打印｜PDF
                </button>
              </>
            }
          />
          {previewError ? <p className="editor-hint editor-hint-error">{previewError}</p> : null}
          {meta?.strokeMissing?.length ? (
            <p className="editor-hint">缺笔顺数据：{meta.strokeMissing.join("、")}</p>
          ) : null}
        </div>

        {isJiujiu ? (
          <EditorJiujiuSettingsPanel
            placeholder={placeholder}
            titleStr={titleStr}
            onTitleStrChange={setTitleStr}
            headCont={headCont}
            onHeadContChange={setHeadCont}
            jiujiuMode={jiujiuMode}
            onJiujiuModeChange={setJiujiuMode}
            jiujiuBlankTable={jiujiuBlankTable}
            onJiujiuBlankTableChange={setJiujiuBlankTable}
            jiujiuBlankProduct={jiujiuBlankProduct}
            onJiujiuBlankProductChange={setJiujiuBlankProduct}
            jiujiuShowAxisLines={jiujiuShowAxisLines}
            onJiujiuShowAxisLinesChange={setJiujiuShowAxisLines}
            traceRows={traceRows}
            onTraceRowsChange={setTraceRows}
            mathFontScale={mathFontScale}
            onMathFontScaleChange={setMathFontScale}
            sampleColor={sampleColor}
            onSampleColorChange={setSampleColor}
            traceColor={traceColor}
            onTraceColorChange={setTraceColor}
            gridColor={gridColor}
            onGridColorChange={setGridColor}
          />
        ) : isMathFill ? (
          <EditorMathFillSettingsPanel
            placeholder={placeholder}
            words={words}
            onWordsChange={setWords}
            titleStr={titleStr}
            onTitleStrChange={setTitleStr}
            headCont={headCont}
            onHeadContChange={setHeadCont}
            layout={layout}
            mathMin={mathMin}
            onMathMinChange={setMathMin}
            mathMax={mathMax}
            onMathMaxChange={setMathMax}
            mathResultMin={mathResultMin}
            onMathResultMinChange={setMathResultMin}
            mathResultMax={mathResultMax}
            onMathResultMaxChange={setMathResultMax}
            mathOperator={mathOperator}
            onMathOperatorChange={setMathOperator}
            mathBlankPosition={mathBlankPosition}
            onMathBlankPositionChange={setMathBlankPosition}
            mathRowsPerPage={mathRowsPerPage}
            onMathRowsPerPageChange={setMathRowsPerPage}
            mathProblemsPerRow={mathProblemsPerRow}
            onMathProblemsPerRowChange={setMathProblemsPerRow}
            mathPageCount={mathPageCount}
            onMathPageCountChange={setMathPageCount}
            mathFontScale={mathFontScale}
            onMathFontScaleChange={setMathFontScale}
            mathJustify={mathJustify}
            onMathJustifyChange={setMathJustify}
            traceColor={traceColor}
            onTraceColorChange={setTraceColor}
            gridColor={gridColor}
            onGridColorChange={setGridColor}
            chainMode={isChainMath}
            csfjsfMode={isCsfjsf}
            ssjslxtMode={isSsjslxt}
            mathBorrowMax={mathBorrowMax}
            onMathBorrowMaxChange={isCsfjsf ? setMathBorrowMax : undefined}
            sampleColor={sampleColor}
            onSampleColorChange={isCsfjsf || isSsjslxt ? setSampleColor : undefined}
            mathProblemCount={mathProblemCount}
            onMathProblemCountChange={isSsjslxt ? setMathProblemCount : undefined}
            cellMm={cellMm}
            onCellMmChange={isSsjslxt ? setCellMm : undefined}
            mathColGapTenthsMm={mathColGapTenthsMm}
            onMathColGapTenthsMmChange={isSsjslxt ? setMathColGapTenthsMm : undefined}
            mathRowGapTenthsMm={mathRowGapTenthsMm}
            onMathRowGapTenthsMmChange={isSsjslxt ? setMathRowGapTenthsMm : undefined}
          />
        ) : isEnsxsg ? (
          <EditorEnsxsgSettingsPanel
            placeholder={placeholder}
            words={words}
            onWordsChange={setWords}
            titleStr={titleStr}
            onTitleStrChange={setTitleStr}
            headCont={headCont}
            onHeadContChange={setHeadCont}
            englishFontFile={englishFontFile}
            onEnglishFontFileChange={setEnglishFontFile}
            traceRows={traceRows}
            onTraceRowsChange={setTraceRows}
            blankRows={blankRows}
            onBlankRowsChange={setBlankRows}
            cellMm={cellMm}
            onCellMmChange={setCellMm}
            mathFontScale={mathFontScale}
            onMathFontScaleChange={setMathFontScale}
            sampleColor={sampleColor}
            onSampleColorChange={setSampleColor}
            traceColor={traceColor}
            onTraceColorChange={setTraceColor}
            strokeHighlight={strokeHighlight}
            onStrokeHighlightChange={setStrokeHighlight}
            gridColor={gridColor}
            onGridColorChange={setGridColor}
            fillPageTail={fillPageTail}
            onFillPageTailChange={setFillPageTail}
          />
        ) : (
          <EditorSettingsPanel
            placeholder={placeholder}
            words={words}
            onWordsChange={setWords}
            titleStr={titleStr}
            onTitleStrChange={setTitleStr}
            headCont={headCont}
            onHeadContChange={setHeadCont}
            footCont={footCont}
            onFootContChange={setFootCont}
            cols={cols}
            onColsChange={setCols}
            traceRows={traceRows}
            onTraceRowsChange={setTraceRows}
            showTraceRows={strokeBandStyle !== "qianghua"}
            traceRowsHint={
              strokeBandStyle === "pyzdyszlx"
                ? pyzdContentMode === "normal"
                  ? "关闭笔画临摹时的额外描字行"
                  : "词语/成语下额外整行浅描临摹"
                : strokeOrderMode === "band" && strokeBandStyle !== "nogezi"
                  ? "笔顺行下方描红格行数"
                  : undefined
            }
            blankRows={blankRows}
            onBlankRowsChange={setBlankRows}
            showBlankRows={strokeBandStyle !== "qianghua"}
            blankRowsHint={
              strokeBandStyle === "pyzdyszlx"
                ? "每字块后的空行（原站 kh）"
                : strokeOrderMode === "band"
                  ? "每字下方仅空格、不描字"
                  : undefined
            }
            blankRowsMin={strokeBandStyle === "nogezi" || strokeBandStyle === "pyzdyszlx" ? 0 : 1}
            traceRowsMin={strokeBandStyle === "nogezi" || strokeBandStyle === "pyzdyszlx" ? 0 : 1}
            cellMm={cellMm}
            onCellMmChange={setCellMm}
            cellMmMin={10}
            cellMmMax={30}
            sampleColor={sampleColor}
            onSampleColorChange={setSampleColor}
            traceColor={traceColor}
            onTraceColorChange={setTraceColor}
            strokeHighlight={strokeHighlight}
            onStrokeHighlightChange={setStrokeHighlight}
            gridColor={gridColor}
            onGridColorChange={setGridColor}
            showPinyin={showPinyin}
            onShowPinyinChange={setShowPinyin}
            showStrokeOrder={showStrokeOrder}
            onShowStrokeOrderChange={setShowStrokeOrder}
            showStrokeOrderMode={
              strokeBandStyle !== "nogezi" &&
              strokeBandStyle !== "qianghua" &&
              strokeBandStyle !== "pyzdyszlx"
            }
            hideStrokeOrderSwitch={
              strokeBandStyle === "pyzdyszlx" && pyzdContentMode !== "normal"
            }
            strokeOrderLabel={
              strokeBandStyle === "pyzdyszlx" ? "笔画临摹" : "笔顺矢量"
            }
            pyzdContentMode={pyzdContentMode}
            onPyzdContentModeChange={handlePyzdContentModeChange}
            showPyCharBreak={
              strokeBandStyle === "pyzdyszlx" && pyzdContentMode === "normal"
            }
            pyCharBreak={pyCharBreak}
            onPyCharBreakChange={setPyCharBreak}
            strokeOrderMode={strokeOrderMode}
            onStrokeOrderModeChange={(on) => setStrokeOrderMode(on ? "band" : "grid")}
            strokeBandStyle={strokeBandStyle}
            showStrokeCountOption={strokeBandStyle === "nogezi" || strokeBandStyle === "qianghua"}
            showStrokeCount={showStrokeCount}
            onShowStrokeCountChange={setShowStrokeCount}
            showFillPageTail={strokeOrderMode === "band"}
            fillPageTail={fillPageTail}
            onFillPageTailChange={setFillPageTail}
            pageBandHint={
              strokeOrderMode === "band" && meta && meta.pageCount && meta.pageCount > 1
                ? `当前约 ${meta.pageCount} 页：描字行×空行过大时一字占半页。可把描字行调小，或依赖「填充页底」铺满每页练习格。`
                : undefined
            }
          />
        )}

        <div className="editor-print-only print-preview">
          {pages.map((svg, i) => (
            <div key={i} dangerouslySetInnerHTML={{ __html: svg }} />
          ))}
        </div>

      </form>
    </div>
  );
}