import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import Database from "better-sqlite3";

export interface SheetRow {
  id: string;
  templateId: string;
  pages: string[];
  meta: Record<string, unknown>;
  createdAt: number;
}

export function openDb(dbPath: string): Database.Database {
  mkdirSync(dirname(dbPath), { recursive: true });
  const db = new Database(dbPath);
  db.pragma("journal_mode = WAL");
  db.exec(`
    CREATE TABLE IF NOT EXISTS sheets (
      id TEXT PRIMARY KEY,
      template_id TEXT NOT NULL,
      pages_json TEXT NOT NULL,
      meta_json TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_sheets_created_at ON sheets(created_at);
  `);
  return db;
}

export function insertSheet(db: Database.Database, row: SheetRow): void {
  const stmt = db.prepare(`
    INSERT INTO sheets (id, template_id, pages_json, meta_json, created_at)
    VALUES (@id, @templateId, @pagesJson, @metaJson, @createdAt)
  `);
  stmt.run({
    id: row.id,
    templateId: row.templateId,
    pagesJson: JSON.stringify(row.pages),
    metaJson: JSON.stringify(row.meta),
    createdAt: row.createdAt,
  });
}

export function getSheet(db: Database.Database, id: string): SheetRow | null {
  const stmt = db.prepare(`
    SELECT id, template_id AS templateId, pages_json AS pagesJson,
           meta_json AS metaJson, created_at AS createdAt
    FROM sheets WHERE id = ?
  `);
  const raw = stmt.get(id) as
    | {
        id: string;
        templateId: string;
        pagesJson: string;
        metaJson: string;
        createdAt: number;
      }
    | undefined;
  if (!raw) return null;
  return {
    id: raw.id,
    templateId: raw.templateId,
    pages: JSON.parse(raw.pagesJson) as string[],
    meta: JSON.parse(raw.metaJson) as Record<string, unknown>,
    createdAt: raw.createdAt,
  };
}

export function deleteSheet(db: Database.Database, id: string): void {
  db.prepare(`DELETE FROM sheets WHERE id = ?`).run(id);
}

export function deleteExpiredSheets(db: Database.Database, ttlMs: number): number {
  const cutoff = Date.now() - ttlMs;
  const result = db.prepare(`DELETE FROM sheets WHERE created_at < ?`).run(cutoff);
  return result.changes;
}