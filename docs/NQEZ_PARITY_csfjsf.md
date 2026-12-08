# NQEZ 对齐 · csfjsf（凑十法借十法算式题）

原站：[凑十法借十法算式题](https://www.nqez.com/zitie-csfjsf.html) · `moban/csfjsf.js`

## 映射

| 原站 | 本地 |
|------|------|
| `mobanfile=csfjsf` | `templateId: csfjsf`, `pageLayout: csfjsf` |
| `jjccysf`（页内去掉 ×÷） | `mathOperator`: `+` / `-` / `+-` |
| `yhjt` | `mathProblemsPerRow`（默认 3） |
| `zkljj` | `mathColGapTenthsMm`（120 = 12mm） |
| `gzhjj` | `mathRowGapTenthsMm`（140 = 14mm） |
| `fsize` | `mathFontScale` |
| `ybzc` / `tc` / `gc` | `sampleColor` / `traceColor` / `gridColor` |
| `words` 首段数字 | 借十法 `jfzds`（`mathBorrowMax` 或由词表解析） |
| `titlestr` | 默认 `凑十法练习题` |
| `cborder` `2-10` | `cborder: 2-10` |

## 出题

- 词表：`29;8+7;18-9` — 首段 `29` 为最大被减数；其后为 `a+b`（凑十）或 `a-b`（借十）。
- 随机加：`csfround`（两数在 2–9，和 ≥ 11）。
- 随机减：`jsfround`（被减数 11–上限，减数个位大于被减数个位）。

本地：`packages/core/src/csfjsfLayout.ts`。

## 版式

- 每题为独立 SVG（方框 + 分解折线），一行 `yhjt` 题，`space-between` 排布。
- 行数按内容区高度与 `gzhjj` 自动估算填满单页（`mathPageCount` 默认 1）。
- **文字**：原站预览 CSS 对 `text` 使用 `text-anchor: middle` + `dominant-baseline: central`（x/y 即视觉中心）；本地在每题 SVG 内嵌同样规则，否则「10」与折线锚点错位。
- HTML `.cont` 嵌 SVG（不用 `foreignObject`）；整题 `translate` 顶内边距防裁切。

## P2

- VIP：`yeshu`、自定义 `zkljj`、页脚等与 `FREE_SCOPE.md` 一致，未做。