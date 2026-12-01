# 汉字生字强化帖 · 与 nqez 对齐说明

探测页：[zitie-dyzszt.html](https://www.nqez.com/zitie-dyzszt.html)（ego-browser，2026-12-01）

## 版式概览（ego-browser 几何实测）

- **一字一条**：高 **168px**、宽约 673px，条间距 **6px**；默认 5 字一页。
- **左栏 113px**：大号黑字（无格）+ 下方「部首：…」「…结构」两行。
- **右上**：多音拼音（如 `cháng,zhǎng`）+ `N画` + **27px** 笔顺步进条（无田字格）。
- **右下双行**：各 **10** 个 **57px** 田字格 — 上行全浅描、下行首格浅描余格空。

验收截图：`docs/_probe_dyzszt_nqez.png`（原站） vs 本地 `/edit/dyzszt` 预览对照。

## 默认参数对照

| nqez 字段 | 原站默认 | 帖生成器 `dyzszt` |
|-----------|----------|------------------|
| `mobanfile` | `dyzszt` | `templateId: dyzszt` |
| `pagesize` | `210,297` | `A4-portrait` |
| `ppd` | `15-15-17-15` | `paperMarginsMm` 同值 |
| `t` | 田字格 `tzg` | `grid: tian` |
| `n` | `12`（表单） | 练习区按 **10 列** 排版（`colsPerRow: 10`） |
| `mh` | `2` | `strokeBandStyle: qianghua` 固定三练行 |
| `kh` | `0` | `blankRows: 0` |
| `bsxs` | on | `showStrokeOrder: true` |
| `xsxm` | `bhs` | `showStrokeCount: true` |
| `gc` / `tc` / `bsmb` | `#13b061` / `#ccc` / `#ff9999` | 同色默认 |
| `tcwy` | off | `fillPageTail: false` |
| `words` | 长背单省兴 | `defaultWords` 同文 |

## 引擎映射

- `LayoutConfig.strokeBandStyle = "qianghua"` → `packages/core/src/strokeBandLayout.ts`
- 笔顺数据：hanzi-writer-data（见 `docs/STROKE_DATA.md`）

## 仍不一致（P2 / 不做）

- 部首/结构：内置 `hanziMeta` 表；未登记字仍显示 `—`
- 页眉「姓名」「年月日」、页脚 E字帖 logo / 二维码
- `mkgz` 组合格、模板背景 `spic`

## 本地验证

```bash
cd nqez-clone && npm run build -w @nqez/core -w @nqez/templates
npm run dev:api & npm run dev:web
```

打开 http://localhost:5173/edit/dyzszt