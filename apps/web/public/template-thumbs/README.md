# 模板缩略图（对标 nqez 首页）

- 来源：`https://www.nqez.com/` 各 `zitie-*.html` 卡片上的 `/upload/moban/*.png`
- 本地路径：`/template-thumbs/{slug}.png`，与 `data/templates-homepage.json` 中 `previewImage` 一致
- 重新拉取：在 `zitie/` 根目录执行 `npm run sync:template-thumbs`（需可访问 nqez，请求带 `Referer`）