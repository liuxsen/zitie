import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import cors from "cors";
import express from "express";
import { nanoid } from "nanoid";
import type { LayoutConfig } from "@nqez/core";
import { getTemplate, TEMPLATES } from "@nqez/templates";
import { deleteExpiredSheets, deleteSheet, getSheet, insertSheet, openDb } from "./db.js";
import { buildSheet } from "./generateSheet.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const catalogPath = join(__dirname, "../../../data/templates-homepage.json");
const homepageCatalog = JSON.parse(readFileSync(catalogPath, "utf8"));

type CatalogEntry = { slug: string; previewImage?: string };

function buildPreviewImageBySlug(): Map<string, string> {
  const map = new Map<string, string>();
  const cats = homepageCatalog.categories as Record<string, CatalogEntry[]>;
  for (const items of Object.values(cats)) {
    for (const item of items) {
      if (item.previewImage) map.set(item.slug, item.previewImage);
    }
  }
  return map;
}

const previewImageBySlug = buildPreviewImageBySlug();

function withPreviewImage<T extends { slug: string }>(t: T): T & { previewImage?: string } {
  const previewImage = previewImageBySlug.get(t.slug);
  return previewImage ? { ...t, previewImage } : t;
}
const defaultDbPath = join(__dirname, "../data/sheets.sqlite");

const app = express();
const PORT = Number(process.env.PORT) || 8787;
const TTL_MS = 7 * 24 * 60 * 60 * 1000;
const dbPath = process.env.DATABASE_PATH ?? defaultDbPath;
const db = openDb(dbPath);

function parseTitleLines(titleStr?: string): string[] | undefined {
  if (!titleStr?.trim()) return undefined;
  return titleStr.split("@@").map((s) => s.trim());
}

function layoutFromBody(layout: Record<string, unknown> | undefined): Partial<LayoutConfig> | undefined {
  if (!layout) return undefined;
  return layout as Partial<LayoutConfig>;
}

app.use(cors());
app.use(express.json({ limit: "2mb" }));

app.get("/health", (_req, res) => {
  res.json({ ok: true, db: dbPath });
});

app.get("/api/templates", (_req, res) => {
  res.json({ items: TEMPLATES.map(withPreviewImage) });
});

app.get("/api/catalog", (_req, res) => {
  res.json(homepageCatalog);
});

app.get("/api/templates/:id", (req, res) => {
  const t = getTemplate(req.params.id);
  if (!t) return res.status(404).json({ error: "template_not_found" });
  res.json(withPreviewImage(t));
});

app.post("/api/preview", async (req, res) => {
  const { templateId, words, layout, titleStr, headContent } = req.body ?? {};
  if (!templateId || typeof words !== "string") {
    return res.status(400).json({ error: "templateId and words required" });
  }
  const { result } = await buildSheet({
    templateId,
    words,
    layout: layoutFromBody(layout),
    titleLines: parseTitleLines(titleStr),
    headContent: typeof headContent === "string" ? headContent : undefined,
  });
  res.json({ pages: result.pages, meta: result.meta });
});

app.post("/api/sheets", async (req, res) => {
  const { templateId, words, layout, titleStr } = req.body ?? {};
  if (!templateId || typeof words !== "string") {
    return res.status(400).json({ error: "templateId and words required" });
  }
  const { result } = await buildSheet({
    templateId,
    words,
    layout: layoutFromBody(layout),
    titleLines: parseTitleLines(titleStr),
    headContent: typeof req.body?.headContent === "string" ? req.body.headContent : undefined,
  });

  const id = nanoid(10);
  const createdAt = Date.now();
  insertSheet(db, {
    id,
    templateId: String(templateId),
    pages: result.pages,
    meta: result.meta,
    createdAt,
  });

  res.status(201).json({ id, viewUrl: `/view/${id}`, meta: result.meta });
});

app.get("/api/sheets/:id", (req, res) => {
  const row = getSheet(db, req.params.id);
  if (!row) return res.status(404).json({ error: "not_found" });
  if (Date.now() - row.createdAt > TTL_MS) {
    deleteSheet(db, req.params.id);
    return res.status(410).json({ error: "expired" });
  }
  const tpl = getTemplate(row.templateId);
  res.json({
    id: row.id,
    templateId: row.templateId,
    pages: row.pages,
    meta: row.meta,
    createdAt: row.createdAt,
    templateName: tpl?.name ?? row.templateId,
  });
});

setInterval(() => {
  const removed = deleteExpiredSheets(db, TTL_MS);
  if (removed > 0) console.log(`pruned ${removed} expired sheet(s)`);
}, 60_000);

app.listen(PORT, () => {
  console.log(`@nqez/api http://localhost:${PORT}`);
  console.log(`sqlite ${dbPath}`);
});