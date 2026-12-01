#!/usr/bin/env node
/**
 * 从 nqez 首页解析 slug → 缩略图 URL，下载到 apps/web/public/template-thumbs/{slug}.png
 */
import { execSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "apps/web/public/template-thumbs");
const catalogPath = join(root, "data/templates-homepage.json");

const html = execSync('curl -sL -A "Mozilla/5.0" "https://www.nqez.com/"', { encoding: "utf8" });
const map = new Map();
const re = /<a href="(\/zitie-[^"]+\.html)"><img src="([^"]+)"/g;
let m;
while ((m = re.exec(html))) {
  map.set(m[1].slice("/zitie-".length, -".html".length), m[2]);
}

const catalog = JSON.parse(readFileSync(catalogPath, "utf8"));
let ok = 0;
let fail = 0;
for (const items of Object.values(catalog.categories)) {
  for (const item of items) {
    const remote = map.get(item.slug);
    if (!remote) {
      console.error("no nqez thumb for", item.slug);
      fail++;
      continue;
    }
    const url = `https://www.nqez.com${remote}`;
    const local = join(outDir, `${item.slug}.png`);
    try {
      execSync(
        `curl -sfL -A "Mozilla/5.0" -H "Referer: https://www.nqez.com/" -o ${JSON.stringify(local)} ${JSON.stringify(url)}`,
        { stdio: "pipe" },
      );
      item.previewImage = `/template-thumbs/${item.slug}.png`;
      item.nqezThumbSource = remote;
      ok++;
    } catch {
      console.error("download failed", item.slug);
      fail++;
    }
  }
}
catalog.thumbsDownloadedAt = new Date().toISOString().slice(0, 10);
writeFileSync(catalogPath, `${JSON.stringify(catalog, null, 2)}\n`);
console.log({ ok, fail, nqezMapped: map.size });