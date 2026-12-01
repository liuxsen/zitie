import { FormEvent, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { createSheet, fetchTemplate, type LayoutPayload } from "../api";
import { SheetPreview } from "../components/SheetPreview";
import { useDebouncedPreview } from "../hooks/useDebouncedPreview";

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
    "gezi" | "nogezi" | "qianghua" | "bihuajializi" | "jdszt" | "ciyusz" | undefined
  >();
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
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchTemplate(slug)
      .then((t) => {
        setName(t.name);
        setPlaceholder(t.wordsPlaceholder);
        if (t.defaultWords) setWords(t.defaultWords);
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
        if (t.defaultLayout?.showStrokeCount) setShowStrokeCount(true);
        if (t.defaultLayout?.fillPageTail === false) setFillPageTail(false);
        const dl = t.defaultLayout as Record<string, unknown> | undefined;
        if (typeof dl?.sampleColor === "string") setSampleColor(dl.sampleColor);
        if (typeof dl?.traceColor === "string") setTraceColor(dl.traceColor);
        if (typeof dl?.strokeHighlightColor === "string") setStrokeHighlight(dl.strokeHighlightColor);
        if (typeof dl?.gridColor === "string") setGridColor(dl.gridColor);
        if (dl?.cellMm === 0) setCellMm(0);
      })
      .catch(() => setName(slug))
      .finally(() => setLoading(false));
  }, [slug]);

  const layout: LayoutPayload = useMemo(
    () => ({
      paper,
      grid,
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
    }),
    [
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
        </div>
      </div>

      <form className="editor-workspace" onSubmit={onSubmit}>
        <div className="editor-preview-col no-print">
          <SheetPreview pages={pages} loading={previewLoading} />
          {previewError ? <p className="editor-hint editor-hint-error">{previewError}</p> : null}
          {meta?.strokeMissing?.length ? (
            <p className="editor-hint">缺笔顺数据：{meta.strokeMissing.join("、")}</p>
          ) : null}
        </div>

        <aside className="editor-form-col no-print">
          <label className="field-block">
            <span className="field-label">字帖内容</span>
            <textarea
              className="field-words"
              value={words}
              onChange={(e) => setWords(e.target.value)}
              placeholder={placeholder}
            />
          </label>

          <label className="field-block">
            <span className="field-label">页头标题</span>
            <textarea
              value={titleStr}
              onChange={(e) => setTitleStr(e.target.value)}
              placeholder="例：第一页标题@@第二页标题"
              rows={2}
            />
          </label>

          <label className="field-block">
            <span className="field-label">页头内容</span>
            <textarea
              value={headCont}
              onChange={(e) => setHeadCont(e.target.value)}
              placeholder="[姓名：][年月日]（对标 nqez headcont）"
              rows={2}
            />
          </label>

          <label className="field-block">
            <span className="field-label">页脚内容</span>
            <textarea
              value={footCont}
              onChange={(e) => setFootCont(e.target.value)}
              placeholder="[#页码#]（引擎待接入）"
              rows={2}
            />
          </label>

          <div className="field-grid2">
            <label>
              <span className="field-label">每行格数</span>
              <input type="number" min={1} max={20} value={cols} onChange={(e) => setCols(Number(e.target.value))} />
            </label>
            {strokeBandStyle !== "qianghua" ? (
              <label>
                <span className="field-label">描字行数</span>
                <input
                  type="number"
                  min={strokeBandStyle === "nogezi" ? 0 : 1}
                  max={6}
                  value={traceRows}
                  onChange={(e) => setTraceRows(Number(e.target.value))}
                />
                {strokeOrderMode === "band" && strokeBandStyle !== "nogezi" ? (
                  <span className="field-hint">笔顺行下方描红格行数（E字帖 mh）</span>
                ) : null}
              </label>
            ) : null}
            {strokeBandStyle !== "qianghua" ? (
              <label>
                <span className="field-label">空行数量</span>
                <input
                  type="number"
                  min={strokeBandStyle === "nogezi" ? 0 : 1}
                  max={20}
                  value={blankRows}
                  onChange={(e) => setBlankRows(Number(e.target.value))}
                />
                {strokeOrderMode === "band" ? (
                  <span className="field-hint">每字下方仅空格、不描字（E字帖 kh）</span>
                ) : null}
              </label>
            ) : null}
            <label>
              <span className="field-label">格子 mm</span>
              <input
                type="number"
                min={10}
                max={30}
                value={cellMm}
                onChange={(e) => setCellMm(Number(e.target.value))}
              />
            </label>
          </div>

          <div className="field-grid2">
            <label>
              <span className="field-label">样字颜色</span>
              <input type="color" value={sampleColor} onChange={(e) => setSampleColor(e.target.value)} />
            </label>
            <label>
              <span className="field-label">描字颜色</span>
              <input type="color" value={traceColor} onChange={(e) => setTraceColor(e.target.value)} />
            </label>
            <label>
              <span className="field-label">笔顺高亮</span>
              <input type="color" value={strokeHighlight} onChange={(e) => setStrokeHighlight(e.target.value)} />
            </label>
            <label>
              <span className="field-label">格子线色</span>
              <input type="color" value={gridColor} onChange={(e) => setGridColor(e.target.value)} />
            </label>
          </div>

          <div className="field-switches">
            <label className="switch-line">
              <span>显示拼音</span>
              <input type="checkbox" checked={showPinyin} onChange={(e) => setShowPinyin(e.target.checked)} />
            </label>
            <label className="switch-line">
              <span>笔顺矢量</span>
              <input type="checkbox" checked={showStrokeOrder} onChange={(e) => setShowStrokeOrder(e.target.checked)} />
            </label>
            {strokeBandStyle !== "nogezi" && strokeBandStyle !== "qianghua" ? (
              <label className="switch-line">
                <span>格子笔顺（E字帖版式）</span>
                <input
                  type="checkbox"
                  checked={strokeOrderMode === "band"}
                  onChange={(e) => setStrokeOrderMode(e.target.checked ? "band" : "grid")}
                />
              </label>
            ) : strokeBandStyle === "nogezi" ? (
              <p className="field-hint editor-hint-block">无格笔顺 + 拼音条（zdyszlx 版式）</p>
            ) : strokeBandStyle === "qianghua" ? (
              <p className="field-hint editor-hint-block">生字强化：笔顺步进 + 描红 + 练空格（dyzszt 版式）</p>
            ) : null}
            {strokeBandStyle === "nogezi" || strokeBandStyle === "qianghua" ? (
              <label className="switch-line">
                <span>显示笔画数</span>
                <input
                  type="checkbox"
                  checked={showStrokeCount}
                  onChange={(e) => setShowStrokeCount(e.target.checked)}
                />
              </label>
            ) : null}
            {strokeOrderMode === "band" ? (
              <label className="switch-line">
                <span>填充页底空格（省纸）</span>
                <input
                  type="checkbox"
                  checked={fillPageTail}
                  onChange={(e) => setFillPageTail(e.target.checked)}
                />
              </label>
            ) : null}
          </div>
          {strokeOrderMode === "band" && meta && meta.pageCount && meta.pageCount > 1 ? (
            <p className="editor-hint editor-hint-block">
              当前约 {meta.pageCount} 页：描字行×空行过大时一字占半页。可把描字行调小，或依赖「填充页底」铺满每页练习格。
            </p>
          ) : null}
        </aside>

        <div className="editor-print-only print-preview">
          {pages.map((svg, i) => (
            <div key={i} dangerouslySetInnerHTML={{ __html: svg }} />
          ))}
        </div>

        <div className="editor-bottombar no-print">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? "生成中…" : "生成字帖"}
          </button>
          <button type="button" className="btn btn-secondary" onClick={onPrint} disabled={!pages.length}>
            打印｜PDF
          </button>
          <span className="editor-bottombar-meta">
            {meta ? `共 ${meta.pageCount ?? pages.length} 页` : "实时预览"}
          </span>
        </div>
      </form>
    </div>
  );
}