import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { fetchSheet } from "../api";

export function ViewPage() {
  const { id = "" } = useParams();
  const [pages, setPages] = useState<string[]>([]);
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchSheet(id)
      .then((data) => {
        setPages(data.pages);
        setTitle(`${data.templateName} · 共 ${data.meta.pageCount} 页`);
      })
      .catch(() => setError("字帖不存在或已过期"));
  }, [id]);

  function onPrint() {
    window.print();
  }

  if (error) return <p>{error}</p>;
  if (!pages.length) return <p>加载预览…</p>;

  return (
    <div>
      <div className="toolbar no-print">
        <button type="button" className="btn" onClick={onPrint}>
          打印｜PDF
        </button>
        <span style={{ lineHeight: "40px", color: "#666" }}>{title}</span>
      </div>
      <div className="preview-pages">
        {pages.map((svg, i) => (
          <div key={i} dangerouslySetInnerHTML={{ __html: svg }} />
        ))}
      </div>
    </div>
  );
}