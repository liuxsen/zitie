# 自定字体生字帖 · 与 nqez 对齐说明

探测页：[zitie-zdyszlx.html](https://www.nqez.com/zitie-zdyszlx.html)（ego-browser，2026-12-01）

## 设计目标（产品）

- **一字一带**：输入顺序即页内纵排，每字独立一块练习区。
- **信息头**：单个拼音（`pytype=dz`）+ 笔画数（`xsxm=bhs`）+ **无格笔顺**（`bstype=nogezi`），不占满 12 格田字格行。
- **描红**：一行 `n=12` 田字格浅色描字（`tc=#fed7d0`），`mh=0` 表示不再有额外描字行。
- **定制字体**：`fonttype` / `sysfont` 指向用户字体（帖生成器侧仍用楷体矢量 + 后续可接 `@font-face`）。
- **省纸**：默认不勾选 `tcwy`（不填充页尾空格）。

## DOM 结构（ego-browser）

| 层 | 节点 | 说明 |
|----|------|------|
| 编辑壳 | `.pagexg` | max 宽度缩放容器（≈680px 视口内 scale 0.857） |
| 预览 | `#yulianwin` iframe | `src=/yulian?mobanfile=zdyszlx&pagesize=210,297&ppd=15-15-17-15&…` |
| 纸张 | `.page` | 794×1123 px（A4 96dpi） |
| 正文 | `.cont > .zitiebox-0` | 单页字带列表 |
| 单字带 | `.borderbox` | 宽约 673px，高约 89px |
| 字带头 | `.makehtmlbox` | 高 34px：`.pyfont` 拼音 + `N画` + 无格笔顺 SVG 条 |
| 描红行 | `borderbox` 下 12×`<svg>` | 57×57 px：0 列黑样字，1/3/5 列 `#fed7d0` 浅描，其余空格 |
| 字带间距 | 空 `div` | 高约 8px |

表单隐藏项：`mobanfile=zdyszlx`，`gc=#e4803e`（格线色），`mkgz=jijij`（组合格，VIP 级，不做）。

## 默认参数对照

| nqez 字段 | 原站默认 | 帖生成器 `zdyszlx` |
|-----------|----------|-------------------|
| `mobanfile` | `zdyszlx` | `templateId: zdyszlx` |
| `pagesize` | `210,297` | `A4-portrait` |
| `ppd` | `15-15-17-15` | `paperMarginsMm` 同值 |
| `cborder` | `0` | `cborder: 0-0` |
| `t` | 田字格 | `grid: tian` |
| `n` | 12 | `colsPerRow: 12` |
| `mh` | 0 | `traceRows: 0`（nogezi 固定 1 行描红） |
| `kh` | 1 | 实测预览仅 89px 高 → 默认 `blankRows: 0`，编辑页可调 |
| `bstype` | `nogezi` | `strokeBandStyle: nogezi` |
| `pytype` | `dz` | `showPinyin: true` + `pinyin-pro` |
| `xsxm` | `bhs` | `showStrokeCount: true` |
| `tcwy` | off | `fillPageTail: false` |
| `gc` / `tc` | `#e4803e` / `#fed7d0` | 同色默认值 |
| `words` | 生字帖支持自定义字体 | `defaultWords` 同文 |

## 仍不一致（待做）

- `mkgz` 组合格、`sysfont` 本地上传字体、11 种 `syxx` 描字类型
- 页眉页脚 `[姓名：]` 解析与左格/间隔描字
- 空行 `kh=1` 与 nqez 在极紧凑字带下的精确高度
- 全纸张尺寸枚举

## 本地验证

```bash
cd nqez-clone && npm run build -w @nqez/core -w @nqez/templates
npm run dev:api & npm run dev:web
```

打开 http://localhost:5173/edit/zdyszlx