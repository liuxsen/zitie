import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { fetchTemplates, type TemplateItem } from "../api";
import {
  TemplatePreviewCard,
  TemplatePreviewCardPending,
} from "../components/TemplatePreviewCard";

type CatalogItem = { name: string; slug: string; path: string; previewImage?: string };
type Catalog = {
  categories: Record<string, CatalogItem[]>;
};

const CATEGORY_LABEL: Record<string, string> = {
  hanzi: "汉字",
  pinyin: "拼音",
  number: "数字",
  english: "英文",
};

const FEATURED_SLUGS = new Set(["bishumlianxi", "zdyszlx"]);

export function TemplateHubPage() {
  const [wired, setWired] = useState<TemplateItem[]>([]);
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [showCatalog, setShowCatalog] = useState(false);

  useEffect(() => {
    fetchTemplates().then(setWired).catch(() => setWired([]));
    fetch("/api/catalog")
      .then((r) => r.json())
      .then(setCatalog)
      .catch(() => setCatalog(null));
  }, []);

  const wiredIds = useMemo(() => new Set(wired.map((t) => t.slug)), [wired]);

  const wiredByCategory = useMemo(() => {
    const map = new Map<string, TemplateItem[]>();
    for (const t of wired) {
      const key = t.category ?? "hanzi";
      const list = map.get(key) ?? [];
      list.push(t);
      map.set(key, list);
    }
    return map;
  }, [wired]);

  const catalogTotal = useMemo(() => {
    if (!catalog) return 0;
    return Object.values(catalog.categories).reduce((n, arr) => n + arr.length, 0);
  }, [catalog]);

  return (
    <div className="hub">
      <section className="hub-hero panel hub-hero--accent">
        <h2 className="hub-hero-title">模板中心</h2>
        <p className="hub-hero-desc">
          选一个模板即可进入编辑页：调内容、实时预览、生成链接或打印 PDF。
        </p>
        <p className="hub-hero-stats">
          <span className="badge badge-ready">已可用 {wired.length}</span>
          <span className="badge">目录登记 {catalogTotal || "…"}</span>
        </p>
      </section>

      <section className="hub-section">
        <h2 className="section-title">可用模板 · 点击进入编辑</h2>
        {wired.length === 0 ? (
          <p className="hub-muted">加载中…</p>
        ) : (
          <div className="tpl-grid tpl-grid--featured">
            {wired.map((t) => (
              <TemplatePreviewCard
                key={t.slug}
                variant="featured"
                to={`/edit/${t.slug}`}
                slug={t.slug}
                name={t.name}
                previewImage={t.previewImage}
                categoryLabel={CATEGORY_LABEL[t.category] ?? t.category}
                description={t.description}
                featured={FEATURED_SLUGS.has(t.slug)}
              />
            ))}
          </div>
        )}

        {wiredByCategory.size > 1 ? (
          <details className="hub-by-cat">
            <summary>按分类查看可用模板</summary>
            {[...wiredByCategory.entries()].map(([cat, items]) => (
              <div key={cat} className="hub-cat-block">
                <h3 className="hub-cat-label">{CATEGORY_LABEL[cat] ?? cat}</h3>
                <ul className="hub-cat-links">
                  {items.map((t) => (
                    <li key={t.slug}>
                      <Link to={`/edit/${t.slug}`}>{t.name}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </details>
        ) : null}
      </section>

      <section className="hub-section">
        <div className="hub-section-head">
          <h2 className="section-title" style={{ margin: 0 }}>
            全量模板目录
          </h2>
          <button
            type="button"
            className="btn btn-secondary hub-toggle"
            onClick={() => setShowCatalog((v) => !v)}
          >
            {showCatalog ? "收起目录" : "展开待接入模板"}
          </button>
        </div>

        {!showCatalog ? (
          <p className="hub-muted">
            共登记 {catalogTotal} 个模板；灰色项为规划中，接入后会在上方「可用模板」出现并可点击编辑。
          </p>
        ) : !catalog ? (
          <p className="hub-muted">加载目录…</p>
        ) : (
          (Object.keys(catalog.categories) as Array<keyof typeof catalog.categories>).map((key) => (
            <section key={String(key)} className="hub-catalog-block">
              <h3 className="hub-cat-label">{CATEGORY_LABEL[String(key)] ?? String(key)}</h3>
              <div className="tpl-grid tpl-grid--catalog">
                {catalog.categories[key].map((item) => {
                  const ready = wiredIds.has(item.slug);
                  if (ready) {
                    return (
                      <TemplatePreviewCard
                        key={item.path}
                        variant="catalog"
                        to={`/edit/${item.slug}`}
                        slug={item.slug}
                        name={item.name}
                        previewImage={item.previewImage}
                        showCta={false}
                      />
                    );
                  }
                  return (
                    <TemplatePreviewCardPending
                      key={item.path}
                      slug={item.slug}
                      name={item.name}
                      previewImage={item.previewImage}
                    />
                  );
                })}
              </div>
            </section>
          ))
        )}
      </section>
    </div>
  );
}