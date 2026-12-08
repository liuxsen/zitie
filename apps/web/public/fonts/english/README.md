# E字帖英文字体（自 nqez 拉取）

来源：`https://www.nqez.com/font/{文件名}`（需 `Referer: https://www.nqez.com/zitie-ensxsg.html`）

| 下拉名称 | 文件名 | 系统已装（`~/Library/Fonts/`） |
|----------|--------|--------------------------------|
| 舒窈衡水体 | `HengShuiTi1.woff` | `nqez-HengShuiTi1.woff` |
| 海无涯衡水体 | `hwyHengShuiTi.woff` | `nqez-hwyHengShuiTi.woff` |
| 衡水体 | `SegoeUIItalic.woff` | `nqez-SegoeUIItalic.woff` |
| xuminH手写体 | `xuminH.woff` | `nqez-xuminH.woff` |
| 意大利体 | `HengShuiTi.woff` | `nqez-HengShuiTi.woff` |
| 阿里西文体 | `Alibaba Sans.woff` | `nqez-Alibaba Sans.woff` |
| 南翔棒棒体 | `nxbbt.woff` | `nqez-nxbbt.woff` |
| 木棍体 | `mgt.woff` | `nqez-mgt.woff` |

## 在 macOS 里启用

1. 打开 **字体册（Font Book）** → **文件 → 添加字体…**
2. 选中 `~/Library/Fonts/nqez-*.woff` 或本目录下对应文件
3. 若部分 WOFF 无法被系统应用识别，可在 Word/Pages 中仍用 **本地已安装的同名字体**；浏览器字帖预览用本项目 `@font-face`（待接 `ensxsg` 编辑页）

本目录副本供 Vite 静态资源 `/fonts/english/` 使用。

Web 引用：`apps/web/src/english-fonts.css`（`@font-face` → `nqez-en-*`）；编辑页 `ensxsg` 通过 `layout.englishFontFile` 切换字体。