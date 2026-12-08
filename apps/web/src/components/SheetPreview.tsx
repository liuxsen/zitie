import { useCallback, useEffect, useState, type KeyboardEvent, type ReactNode } from "react";
import { editorPreviewScale, NQEZ_A4_CSS_PX, NQEZ_EDITOR_PREVIEW_MAX_W } from "@nqez/core";

interface SheetPreviewProps {
  pages: string[];
  loading?: boolean;
  /** 受控当前页（0-based）；不传则组件内部管理 */
  pageIndex?: number;
  onPageIndexChange?: (index: number) => void;
  /** 预览顶栏左侧（生成、打印等） */
  toolbarStart?: ReactNode;
}

/** 与 nqez 一致：内层 `.paper` 793.688×1122.52，编辑区 `.pagexg` 最大宽 680 */
export function SheetPreview({
  pages,
  loading,
  pageIndex: pageIndexProp,
  onPageIndexChange,
  toolbarStart,
}: SheetPreviewProps) {
  const [internalIndex, setInternalIndex] = useState(0);
  const controlled = pageIndexProp !== undefined;
  const pageIndex = controlled ? pageIndexProp : internalIndex;

  const setPageIndex = useCallback(
    (next: number | ((prev: number) => number)) => {
      const total = Math.max(1, pages.length);
      const resolved = typeof next === "function" ? next(pageIndex) : next;
      const clamped = Math.min(Math.max(0, resolved), total - 1);
      if (!controlled) setInternalIndex(clamped);
      onPageIndexChange?.(clamped);
    },
    [controlled, onPageIndexChange, pageIndex, pages.length]
  );

  useEffect(() => {
    const max = Math.max(0, pages.length - 1);
    if (pageIndex > max) setPageIndex(max);
  }, [pageIndex, pages.length, setPageIndex]);

  const svg = pages[pageIndex];
  const scale = editorPreviewScale("A4-portrait");
  const frameW = NQEZ_A4_CSS_PX.width * scale;
  const frameH = NQEZ_A4_CSS_PX.height * scale;
  const total = pages.length;
  const canPrev = pageIndex > 0;
  const canNext = total > 0 && pageIndex < total - 1;

  function goPrev() {
    if (canPrev) setPageIndex(pageIndex - 1);
  }

  function goNext() {
    if (canNext) setPageIndex(pageIndex + 1);
  }

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === "ArrowLeft" || e.key === "PageUp") {
      e.preventDefault();
      goPrev();
    } else if (e.key === "ArrowRight" || e.key === "PageDown") {
      e.preventDefault();
      goNext();
    } else if (e.key === "Home") {
      e.preventDefault();
      setPageIndex(0);
    } else if (e.key === "End" && total > 0) {
      e.preventDefault();
      setPageIndex(total - 1);
    }
  }

  return (
    <div
      className="sheet-preview-stage"
      tabIndex={0}
      onKeyDown={onKeyDown}
      aria-label="字帖预览，可用方向键翻页"
    >
      <div
        className={
          toolbarStart ? "sheet-preview-toolbar sheet-preview-toolbar--with-actions" : "sheet-preview-toolbar"
        }
      >
        {toolbarStart ? <div className="sheet-preview-toolbar-actions">{toolbarStart}</div> : null}
        <div className="sheet-preview-toolbar-pager">
        <button
          type="button"
          className="sheet-preview-pager-btn"
          disabled={!canPrev || loading}
          onClick={goPrev}
          aria-label="上一页"
        >
          ‹ 上一页
        </button>
        <div className="sheet-preview-pager-mid">
          {total > 0 ? (
            <>
              <label className="sheet-preview-page-jump">
                <span className="sheet-preview-page-label">第</span>
                <input
                  type="number"
                  min={1}
                  max={Math.max(1, total)}
                  value={total ? pageIndex + 1 : 1}
                  disabled={!total || loading}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (!Number.isFinite(v)) return;
                    setPageIndex(v - 1);
                  }}
                  aria-label="页码"
                />
                <span className="sheet-preview-page-label">/ {Math.max(1, total)} 页</span>
              </label>
            </>
          ) : (
            <span className="sheet-preview-page-label">暂无页面</span>
          )}
          {loading ? <span className="sheet-preview-loading-dot">更新中…</span> : null}
        </div>
        <button
          type="button"
          className="sheet-preview-pager-btn"
          disabled={!canNext || loading}
          onClick={goNext}
          aria-label="下一页"
        >
          下一页 ›
        </button>
        </div>
      </div>

      <p className="sheet-preview-size-hint">
        纸张 {NQEZ_A4_CSS_PX.width}×{NQEZ_A4_CSS_PX.height}px（A4 @96dpi）· 方向键 / PgUp·PgDn 翻页
      </p>
      <div
        className="pagexg"
        style={{
          width: frameW,
          maxWidth: NQEZ_EDITOR_PREVIEW_MAX_W,
          height: frameH,
        }}
      >
        <div
          className="paper"
          style={{
            width: NQEZ_A4_CSS_PX.width,
            height: NQEZ_A4_CSS_PX.height,
            transform: `scale(${scale})`,
          }}
        >
          <div className="page">
            {loading && !svg ? (
              <div className="sheet-preview-placeholder">预览更新中…</div>
            ) : svg ? (
              <div className="page-cont" dangerouslySetInnerHTML={{ __html: svg }} />
            ) : (
              <div className="sheet-preview-placeholder">输入内容后将在此显示预览</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}