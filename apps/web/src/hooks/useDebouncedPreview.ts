import { useEffect, useMemo, useRef, useState } from "react";
import { previewSheet, type LayoutPayload } from "../api";

export function useDebouncedPreview(
  templateId: string,
  words: string,
  layout: LayoutPayload,
  titleStr: string,
  headContent: string,
  delayMs = 450
) {
  const [pages, setPages] = useState<string[]>([]);
  const [meta, setMeta] = useState<{ pageCount?: number; strokeMissing?: string[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const seq = useRef(0);
  const layoutRef = useRef(layout);
  layoutRef.current = layout;
  const layoutKey = useMemo(() => JSON.stringify(layout ?? {}), [layout]);

  useEffect(() => {
    if (!templateId) return;
    const token = ++seq.current;
    const timer = window.setTimeout(() => {
      setLoading(true);
      setError("");
      const payload = {
        templateId,
        words,
        layout: layoutRef.current,
        titleStr,
        headContent,
      };
      previewSheet(payload)
        .then((data) => {
          if (token !== seq.current) return;
          setPages(data.pages);
          setMeta(data.meta);
        })
        .catch(() => {
          if (token !== seq.current) return;
          setError("预览失败");
        })
        .finally(() => {
          if (token === seq.current) setLoading(false);
        });
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [templateId, words, layoutKey, titleStr, headContent, delayMs]);

  return { pages, meta, loading, error };
}