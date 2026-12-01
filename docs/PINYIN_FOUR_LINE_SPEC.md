# 汉语拼音 · 四线三格书写规范（对齐 nqez）

依据国家小学语文拼音教学常见练写格，以及 [nqez](https://www.nqez.com) `gezi.js` 实现（`pinYinGeZi` + `pyZi` + `HwyPinyin.woff`）。

## 格子结构（`#pyg-56-*-28`，56×28px）

| 线 | 位置（h=28） | 作用 |
|----|--------------|------|
| 上线 | y=0 | 上格顶 |
| 虚线一 | `i - gw/4`，约 **9.08** | 上格与中格分界 |
| 虚线二 | `2i - gw/4`，约 **18.41** | 中格与下格分界（**小写字母主体基准**） |
| 下线 | y=28 | 下格底 |

其中 `i = round(h/3, 0.01)`，`gw` 默认 1（`gezi.js` 里 `h = gw/2`）。

## 占格规则（书写规范）

1. **上格**：声调符号及 b、d、f、h、i、l、t 等上伸笔画的主要部分。  
2. **中格**：多数小写字母的主体（a、c、e、m、n、o、r、s、u、v、w、x、z 等）。  
3. **下格**：g、j、p、q、y 等下伸笔画。

占格靠 **hy-py（HwyPinyin.woff）** 的字形侧移 + 固定 **y=12.04**；不要用普通 CSS 字体指望 `vertical-align` 自动进格。

本仓库整页为**一张根 SVG + 内嵌拼音子 SVG**（非 nqez 那种多个 HTML 层 `<svg>`）。子树里 `<text>` 默认 `text-anchor: start`，`x=28` 会从格心往右绘，视觉上「靠右上」。须在 `<text>` 或 `.pyfont` 上写 **`text-anchor="middle"`**；竖向与 hy-py 联调时用 **`dominant-baseline="central"`**（ego-browser 对比：仅 middle 时 bbox 中心仍偏上）。

## nqez `pyZi` 数值（`gezi.js`）

对高度 `l`（默认 28）：

```text
font-size = parseInt(l/3*1.85)     → 28 时 17px
text y    = Math.round(l/2*86)/100 → 28 时 12.04
text x    = 10*size/20 = size/2    → 56 时 28
class     = pyfont
font      = hy-py (HwyPinyin.woff)
对齐      = 克隆须 text-anchor=middle + dominant-baseline=central（见上）
```

DOM 结构：每音节独立 `<svg width="56" height="28">`，内嵌 `#pyg` 格线 + 上述 `<text>`。

## 本仓库实现

| 模块 | 说明 |
|------|------|
| `packages/core/src/grid.ts` | `gridLinesSvgNqezPyg28`、`nqezPyZiSvg` |
| `packages/core/src/fonts.ts` | `nqezPyg28FontPx`、`nqezPyg28TextDy`、`svgPyfontDefs` |
| `apps/web/public/fonts/HwyPinyin.woff` | 与 nqez 同源拼音体 |
| `apps/web/src/hy-py-face.css` | 预览页加载 hy-py |

改 core 后执行：`npm run build -w @nqez/core`。