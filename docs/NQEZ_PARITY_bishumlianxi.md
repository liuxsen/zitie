# 带笔顺练字帖 · 与 nqez 对齐说明

探测页：[zitie-bishumlianxi.html](https://www.nqez.com/zitie-bishumlianxi.html)（ego-browser，2026-12-01）

## nqez 纸张预览实现（探测结论）

- **逻辑尺寸**：`pagesize=210,297` → CSS **`793.688px × 1122.52px`**（96dpi），对应 DevTools 中 `div.page` 的 ~793.69×1122.5。
- **DOM**：`#allpage > .paper > .page > .cont`；生成页 `/sz/*` 与预练 iframe `/yulian?...&pagesize=210,297&ppd=...` 相同。
- **编辑区缩放**：外层 `.pagexg` **max-width: 680px**、max-height≈961.7px，内层仍按 A4 像素排版后整体缩放（680/793.688）。

## 已对齐（默认值 / 版式）

| nqez 字段 | 原站默认 | 帖生成器 |
|-----------|----------|----------|
| `mobanfile` | `bishumlianxi` | `templateId: bishumlianxi` |
| `pagesize` | `210,297` | `paper: A4-portrait` |
| 预览 DOM | `.paper` 793.688×1122.52px；编辑区 `.pagexg` max 680px + 等比缩放 | `SheetPreview` + `packages/core/paper.ts` |
| `ppd` | `15-15-17-15` | `paperMarginsMm` 同值 |
| `t` | 田字格 `tzg` | `grid: tian` |
| `n` | `12` | `colsPerRow: 12` |
| `mh` | `1` | `traceRows: 1`（band 下为下行描红） |
| `kh` | `0` | `blankRows: 0` |
| `bstype` | 格子笔顺 `gezi` | `strokeOrderMode: band` |
| `ybzc` / `gc` | `#000` / `#13b061` | `sampleColor` / `gridColor` |
| `tc` / `bsmb` | `#ccc` / `#ff9999` | `traceColor` / `strokeHighlightColor` |
| `syxx` | 填充描字 | 矢量填充 path |
| `fonttype` | 楷体 → CSS `文鼎ＰＬ简中楷` | 主字形 SVG path（hanzi-writer=Arphic 楷体）；回退 `NQEZ_KAITI_FONT_STACK` |
| 格子 SVG | `#tzg-56` 56×56px | `NQEZ_GRID_CELL_PX=56`，12 列自动格上限 |
| `words` 示例 | 楷体笔顺描写练习 | 编辑页同默认 |
| 版式 | 每字 2 行×12 列；上笔顺步进+下描红 | `strokeBandLayout` |

## 仍不一致（待做）

### 纸张 / 页面

| 项 | nqez | 我们 |
|----|------|------|
| 纸张列表 | A3/A4/A5/B5/16K 横纵 | 仅 A4/A5 纵、A4 横 |
| `cborder` | `3-3` | `3-3`：3px 实线（`gridColor`）+ 内缩，格子宽 661px |
| `yzy` | 页中页 / 横 m 竖 n | 未实现 |
| `showpageon` | 页码等 | 仅简单「第 n 页」 |
| `toolbc` / 背景 | 背景图、浅底 | 无 |

### 格子

| 项 | nqez | 我们 |
|----|------|------|
| `gsize` | **自动**（按纸宽算格） | band 下 `cellMm=0` 已按剩余宽度均分，算法待逐像素对比 |
| `gzyj` | 圆角 0 | 方角 |
| `bjtmd` | 格子透明度 100 | 不透明线框 |
| `mkgz` | 组合格 `i` | 无 |
| 格型 | 米回、田回、双横线等 14 种 | 8 种简化枚举 |
| `ljj` | 列间距 0 | 固定 ~0.8mm gap |

### 描字 / 笔顺

| 项 | nqez | 我们 |
|----|------|------|
| `syxx` | 空心、虚线、点阵等 11 种 | 仅填充矢量 |
| `bstype` | 仅笔顺格 / 自动笔顺格 / 不显示 | 仅 band 一种 |
| `bshsl` | 重复笔顺 | 无 |
| 笔顺数据 | 站内字库 | [hanzi-writer-data](https://github.com/chanind/hanzi-writer-data)（字形可能略有差异） |
| `fsize` | 100（相对格比例） | 路径按格内 padding 缩放 |
| `mhlk` / `mhpb` | 描行留空、排版 | band 模式未暴露 |

### 页眉页脚 / 其它

| 项 | nqez | 我们 |
|----|------|------|
| `titlestr` / `headcont` / `footcont` | 完整解析 `[]`、`#页码#` | 仅 `titlestr` 分页标题部分接入 |
| `pygxs` | 显示拼音 | 未实现 |
| `tcwy` | 填充尾页 | 未实现 |
| 顶栏 UI | 纸张工具条一行 | 部分控件在顶栏+侧栏 |

## 复刻优先级建议

1. **P0**：`gsize` 自动格算法与 nqez 预览宽高对比；`cborder` + 边距联动  
2. **P1**：页眉页脚解析；描字类型空心/虚线（`syxx`）  
3. **P2**：全纸张尺寸；其余格子类型；组合格  

探测 JSON 快照见会话记录（`defaults` / `selects`）。