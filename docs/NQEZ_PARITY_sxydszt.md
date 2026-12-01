# 书写要点生字帖 · 与 nqez 对齐说明

探测页：[zitie-sxydszt.html](https://www.nqez.com/zitie-sxydszt.html)（ego-browser，2026-12-02）

## 版式概览（ego-browser 几何实测）

- **一字一行**：行高约 **143px**，行间距约 **6px**。
- **左栏 111px**：单个拼音（`pytype=dz`）+ **56px** 黑样字田字格 + 「部首：…」「…结构」两行（15px）。
- **右栏 550px**：顶栏 **34px**（`N画` + 26px 无格笔顺步进）+ **10** 列满格浅描（`#ffb1b1`）+ **1** 行空格（实测；表单 `kh=2` 在紧凑字块下首屏为 1 空行）。
- 截图：`docs/_probe_sxydszt_nqez.png`。

## 默认参数对照

| nqez 字段 | 原站默认 | 帖生成器 `sxydszt` |
|-----------|----------|-------------------|
| `mobanfile` | `sxydszt` | `templateId: sxydszt` |
| `pagesize` | `210,297` | `A4-portrait` |
| `ppd` | `15-15-17-15` | `paperMarginsMm` 同值 |
| `cborder` | `3-3` | `cborder: 3-3` |
| `t` | 田字格 | `grid: tian` |
| `n` | `12`（表单） | 右栏按 **10 列**（`colsPerRow: 10`） |
| `kh` | `2` | `blankRows: 2` + `sxydsztClampRows`（超 148px 时同 nqez 递减） |
| `gc` / `tc` / `bsmb` | `#333333` / `#ffb1b1` / `#ff9999` | 同色默认 |
| `bstype` | `nogezi` | `showStrokeOrder` + 无格步进条 |
| `pytype` | `dz` | `showPinyin: true` |
| `xsxm` | `bhsbsjg` | `showStrokeCount` + 左侧部首/结构 |
| `mkgz` | `jjjjjjjjjj` | 满列浅描行 |
| `tcwy` | off | `fillPageTail: false` |
| `words` | 诗童趁碧妆绿 | `defaultWords` 同文 |

## 引擎映射

- `LayoutConfig.strokeBandStyle = "sxydszt"` → `packages/core/src/strokeBandLayout.ts`（`renderSxydsztCharBand`）
- 笔顺数据：hanzi-writer-data（见 `docs/STROKE_DATA.md`）

## 附加数据（本仓库）

- 纯汉字：与 nqez 游客默认一致
- **组词 / 书写要点**：`字\t组词\t要点` 多行，或 `诗#古诗#注意左窄右宽`
- 部首/结构：`cnchar-radical` + `hanziMeta` 回落

## 仍不一致（P2 / 不做）

- 原站铅笔弹窗、Excel 导入、VIP 组合格 `mkgz`、模板背景 `spic`

## 页眉与页框（2026-12-02）

- **页输出**：`wrapNqezPageHtml` — 页眉/边框/标题/页码为 **HTML**，仅字带层保留 **SVG**（田字格、笔顺 path）。
- 页眉：`div.headcont.bc`，在 `marginT`，**高于** `borderbox`（`headReservePx = 22`）。
- 页框：`div.borderbox.bc` + CSS `border`，不与格线 SVG 叠画。
- 后续：字带内拼音/部首等逐步迁 HTML（对标 `makehtmlbox`），SVG 只留格子与描红矢量。

## 本地验证

```bash
cd nqez-clone && npm run build -w @nqez/core -w @nqez/templates
npm run dev:api & npm run dev:web
```

打开 http://localhost:5173/edit/sxydszt