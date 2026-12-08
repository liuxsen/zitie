# NQEZ 对齐 · ensxsg（英文词句描字帖）

原站：<https://www.nqez.com/zitie-ensxsg.html> · `moban/ensxsg.js` + `js/engezi.js`

## 默认参数（表单 hidden / input）

| 字段 | 默认 | 本地映射 |
|------|------|----------|
| `gsize` | 12 | `cellMm: 12` |
| `mzcs` | 3 | `traceRows: 3`（**描字次数**：同行灰字遍数，非竖排四线格行数） |
| `mh` | 1 | 描字横排行数（P2：未做横排折行） |
| `kh` | 0 | `blankRows: 0` |
| `gc` | `#13b061` | `gridColor` |
| `ybzc` | `#000000` | `sampleColor` |
| `tc` | `#cccccc` | `traceColor` |
| `jxcolor` | `#ff3d00` | `strokeHighlightColor`（基线） |
| `xtcx` | `2-0.5` | `enFourLineGridSvg` 顶底 2px、中线 0.5px |
| `cgjj` | 10mm | P2：词间横距 |
| `gzhjj` | 88 | `buildEnsxsgBlock` 行间 `8.8mm` |
| `headcont` | `[Name：][Class：][Date：        ]` | `defaultHeadContent` |
| `smwzwz` | `xf` | 中文在格**下方**（默认） |
| `tcwy` | 开 | `fillPageTail: true`（页内余高铺空四线格） |
| `fonttype` | `HengShuiTi1.woff` | `englishFontFile` + `/fonts/english/*.woff` |

## 输入规则

- 每行一词句；行尾中文（或 `|` 等）自动拆为释义：`parseEnsxsgLines`（对标 `ensxsg.js` 正则）

## 引擎

- `pageLayout: "ensxsg"` → `packages/core/src/ensxsgLayout.ts`
- 页壳：`wrapNqezPageHtml` + `.cont` HTML 四线格
- **排版**：`makezitie` → `x()` 在同一条四线格内 `inline-block` 横排：**1 样字 + mzcs 描字**；`kh` 另起空四线格行
- **行间**：`kh` / `tcwy` 相邻四线格之间插入 `gzhjj` 留白；词句块末亦有 `gzhjj`；仅当上一段以四线格结尾且无块尾间隙时，首条尾格可与上一格 `margin-top:-xtcx` 共边

## ego 实测（2026-12 · `name姓名` / 12mm 格）

| 项 | nqez | 本地（修后） |
|----|------|----------------|
| 行带宽 | 680×49 | 680×49 |
| 英文字号 | 33px · `HengShuiTi1` | 33.26px · `nqez-en-HengShuiTi1` |
| 文本带 `margin` | 17px 0 · padding 0 10px | 17.1px 0 · padding 0 10px |
| 页眉宽 | 680 · Name/Class/Date | 680 · 对齐 contentX |
| 页结构 | `.cont` HTML + 行内 `<svg>` | 同（弃 foreignObject） |
| 四线格中线 | 全宽 `M0 y H w` | 同（去掉左右 10px 内缩） |
| 四线格 DOM | `<svg><use href="#en-…">` | 同行内 `<path>`（几何一致） |

**预览坑**：`.page-cont svg { width:793px; height:1122px }` 会把行内 680×49 格 SVG 拉成整页，线条消失；仅约束 `.nqez-page > svg.nqez-glyphs`。

## P2 / 未做（FREE_SCOPE）

- VIP 横排多遍描字折行（`mh`+宽度测量）
- 定位线 `dwxys`、间隔描字 `mkgz`、□ 空段
- 同行列排多遍描字（原站 `inline-block` 宽度探测）