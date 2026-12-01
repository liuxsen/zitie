# 词语生字帖 · 与 nqez 对齐说明

探测：[zitie-ciyusz.html](https://www.nqez.com/zitie-ciyusz.html)（ego-browser，2026-12-01）

## 输入

`,` / `，` 分词，例：`您好，请坐，不客气，对不起，再见`

## DOM 结构（ego-browser 实测 A4 默认）

| 层 | 节点 | 说明 |
|----|------|------|
| 正文 | `.zitiebox-0` | 宽约 675px |
| 一词一带 | `> .borderbox` | **661×192px** 外框 |
| 词间距 | 空 `div` | 高约 **6.7px** |
| 词眉 | 内层 `.borderbox` | **82px** 高 |
| 左栏 | 宽约 `56×字数 - 0.5`（2 字 → **111px**） | 每字竖排：`pyg` **56×28 四线三格** + `tzg` **56×56** 黑样字 |

原站实现（[`gezi.js`](https://www.nqez.com/class/zitie/js/gezi.js) → `pinYinGeZi` / `pyZi`）：

- 书写规范见 [PINYIN_FOUR_LINE_SPEC.md](./PINYIN_FOUR_LINE_SPEC.md)（四线三格 + hy-py）
- `pyZi`：**独立 HTML** `<svg 56×28>` + `<use href="#pyg-56#13b061-28"/>` + `<text x="28" y="12.04" class="pyfont">`（源码未写 `text-anchor`；ego `qǐng` bbox 中心约 **28×13.5**）
- `.pyfont` → `HwyPinyin.woff`（`font-size:17px`）
- `#pyg` 符号：`i=round(h/3,0.01)`，虚线 **9.08 / 18.41**（`i-gw/4`）

本地：根 SVG 内嵌 `nqezPyZiSvg`（内联格线，非 `<use>`）；须在 `<text>` 上 **`text-anchor=middle` + `dominant-baseline=central`**。改 core 后 `npm run build -w @nqez/core`。
| 右栏 | `.makehtmlbox.kaiti` 每字 **44px** 行 | `fc`：`moretext-xxl` **55px** + `fc sb` 笔顺区；每步 `<svg 26×26 margin:-1>`，`translate(2.34,21.24) scale(0.021,-0.021)`；横向步进 **24**；行步进 **41** |
| 样字行 | 12×`svg` **56×56** | 词位黑字，余格空田字格 |
| 描红行 | 12×`svg` **56×56** | 词位 `#cccccc` 浅描，余格空 |
| 列步进 | `margin: 0 -0.5px` | 12 列总宽 **661px**（格间距约 **-1px**） |

默认预览 **mh=1、kh=0**：词带仅词眉 + 样字 + 1 描红行（24 个练格 svg），总高 192px。

## 已对齐

| nqez | 帖生成器 |
|------|----------|
| `mobanfile=ciyusz` | `strokeBandStyle: ciyusz` |
| `n=12`, `mh=1` | 同 |
| 版式 | 左栏拼音+样字 / 右栏笔画+横条笔顺 → 12 格大字 → 12 格浅描 |
| `xsxm=bhs` | `showStrokeCount: true` |
| `pytype=dz` | `showPinyin` + `hanziPinyinToneInWord`（整词变调，非单字隔离） |
| `tc=#cccccc` / 末笔高亮 | `traceColor` / `strokeHighlightColor: #ff9999` |
| `cborder=2-5` | 默认同值 |

## P2

- 原站组合格 `mkgz`、描词数量 / 间隔描字细项
- `kh>0` 时空行高度与精确分页
- 页眉页脚、保存云端

引擎：`packages/core/src/ciyuszLayout.ts`