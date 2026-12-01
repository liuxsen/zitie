# 文章描字帖 · 与 nqez 对齐说明

探测页：[zitie-wenzlx.html](https://www.nqez.com/zitie-wenzlx.html)（browser MCP，2026-12-01）

## 已对齐（默认值 / 版式）

| nqez 字段 | 原站默认 | 帖生成器 |
|-----------|----------|----------|
| `mobanfile` | `wenzlx` | `templateId: wenzlx` |
| `pagesize` | `210,297` | `paper: A4-portrait` |
| `ppd` | `15-15-17-15` | `paperMarginsMm` 同值 |
| `t` | 田字格 `tzg` | `grid: tian`（`gridLinesSvgNqezTian`） |
| `n` | `15` | `colsPerRow: 15` |
| `mh` | `1` | `traceRows: 1` |
| `kh` | `0` | `blankRows: 0` |
| `ljj` | `0` | 列间距 0px |
| `gzhjj` | `0` | 行间距 0px |
| `gsize` | 自动 | `cellMm: 0` + 按内容区宽度均分 |
| `cborder` | `3-3` | `cborder: 3-3` |
| `ybzc` / `gc` / `tc` | `#000` / `#13b061` / `#ccc` | 同色 |
| `syxx` | 填充描字 | 楷体 `text` 浅灰描红 |
| `tcwy` | 开 | `fillPageTail: true`（尾页补空格） |
| `bstype` | （无笔顺带） | `showStrokeOrder: false` |
| 版式 | 文章从左到右、从上到下满页流式 | `pageLayout: article` + `articleGridLayout` |

## 仍不一致（P2）

| 项 | nqez | 我们 |
|----|------|------|
| 纸张列表 | A3/A4/A5/B5/16K | 仅 A4/A5 |
| `yzy` | 页中页 / 分栏 | 未实现 |
| `标点符号` | 相邻合并等 | 未处理标点 |
| `syxx` | 空心/虚线等 11 种 | 仅填充描字 |
| 组合格 / 背景图 | VIP | 不做（FREE_SCOPE） |
| 空段 `□` / `@@` 分页 | VIP | 未实现 |

## 引擎落点

- `packages/core/src/articleGridLayout.ts`：`paginateArticleChars` / `buildArticleGridPage`
- `generate.ts`：`pageLayout === "article"` 分支