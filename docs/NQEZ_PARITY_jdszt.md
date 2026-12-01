# 汉字生字帖 · 与 nqez 对齐说明

探测：[zitie-jdszt.html](https://www.nqez.com/zitie-jdszt.html)（2026-12-01）

## 已对齐

| nqez | 帖生成器 |
|------|----------|
| `mobanfile=jdszt` | `strokeBandStyle: jdszt` |
| `n=12`, `mh=1`, `kh=1` | `colsPerRow/traceRows/blankRows` |
| `bstype=无` | `showStrokeOrder: false`（无笔顺条） |
| 描红行 | 首格样字 + 其余 11 格浅描矢量/字体 |
| 空行 | `blankRows: 1` 全空田字格 |
| `cborder`, `ppd`, 颜色 | 同 bishumlianxi 系 |

## P2

- 原站大字样区 / 组合格 `mkgz`（VIP）
- 间隔描字、笔顺栏（`显示笔顺` 开时）

引擎：`strokeBandLayout` → `renderJdsztCharBand`。