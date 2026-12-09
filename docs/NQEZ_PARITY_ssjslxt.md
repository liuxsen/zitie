# NQEZ 对齐 · ssjslxt（随机竖式计算题）

原站：[随机竖式计算题](https://www.nqez.com/zitie-ssjslxt.html) · `moban/ssjslxt.js`

## 映射

| 原站 | 本地 |
|------|------|
| `mobanfile=ssjslxt` | `templateId: ssjslxt`, `pageLayout: ssjslxt` |
| `t=fg`（方格） | `grid: square`, `cellMm: 8` |
| `jjccysf` | `mathOperator`（默认 `×`） |
| `scts` | `mathProblemCount`（30） |
| `ssljj` mm | `mathColGapTenthsMm`（100 = 10mm） |
| `gzhjj` | `mathRowGapTenthsMm`（80 = 8mm） |
| `ljj/2` | `mathCellGapHalfPx`（2） |
| `fsize` | `mathFontScale`（90） |
| `tc` / `gc` | `sampleColor` / `gridColor` |
| `words` / `cds` | `10,90,99` 或 `a+b;…` 自定义 |

## 出题

- 词表：`10,90,99` → 两元随机范围 + 结果上限（加/乘）。
- 五元：`100,999,10,99,10000` → 两段操作数范围 + 结果封顶。
- 自定义：`22+12;9*8;82/9`（`;` 或换行分隔）。

本地：`packages/core/src/ssjslxtLayout.ts`（`makeSsjsProblem` / `parseSsjsCustomToken`）。

## 版式

- 每题：`inline-block.borderbox` + 内联 30×30 方格 SVG（`#fg-{size}{color}`、样字 `<text>`）；乘法会画部分积行，除法画长除竖式。
- **折行**：格子 SVG 必须为 `display:inline`（yulian `.borderbox{display:inline-block}`），在题宽内折成竖式上行/下行；全局 `.cont svg { display:block }` 会破坏版式 → `styles.css` 对 `.ssjslxt-band` 单独例外。
- 行内多题按 `contw` 折行（`ssljj`），行间 `gzhjj`，超高按内容区分页。

## P2

- VIP：`ljj`、页脚、云端保存等与 `FREE_SCOPE.md` 一致，未做。