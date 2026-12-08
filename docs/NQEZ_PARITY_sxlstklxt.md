# NQEZ 对齐 · sxlstklxt（连数加减填空）

原站：[连数加减填空练习题](https://www.nqez.com/zitie-sxlstklxt.html)

## 映射

| 原站 | 本地 |
|------|------|
| `mobanfile=sxlstklxt` | `templateId: sxlstklxt`, `mathFillStyle: chain` |
| `jjccysf`（页内去掉 ×÷） | `mathOperator`: `+` / `-` / `+-` |
| `tkwz` 1–5 | `mathBlankPosition` 1–5（无二元模板用的 6） |
| `myhs` / `yhjt` | `mathRowsPerPage` / `mathProblemsPerRow` |
| `titlestr` 默认 | `连数填空练习题` |
| `headcont` | `[姓名：][班级：][年月日]` |

## 出题（页内 `makegs`）

- 词表格式：`n1±n2±n3`，无 `=` 与结果（如 `5+3+2`）。
- 两个运算符各自从 `jjccysf` 派生；`+-` 时每位独立随机加/减。
- 减法：`reds[2] ∈ [min, n0]`，第二步 `reds[4] ∈ [min, 中间结果]`。

本地：`makeChainMathExpr` + `generateMathWordsString`。

## 版式（`moban/sxlstklxt.js`）

- 从左到右求值得结果，再按 `tkwz` 画填空框。
- `tkwz=2`：随机缺第二个或第三个操作数。
- 网格：与 `sjstklxt` 同源 foreignObject + CSS grid。

## P2

- VIP 多页 `yeshu`、页脚、`gzyj` 前端禁用等与 `FREE_SCOPE.md` 一致，未做。