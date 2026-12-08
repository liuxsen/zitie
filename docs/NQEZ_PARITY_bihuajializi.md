# 汉字笔画例字描字帖 · 与 nqez 对齐说明

探测页：[zitie-bihuajializi.html](https://www.nqez.com/zitie-bihuajializi.html)（browser MCP，2026-12-01）

## 输入语法

原站占位：`（笔画提）刁习（戈钩）戈成`

- `（笔画XXX）`：标记本段要练的笔画（原站「图形输入」可录笔形）
- 括号后汉字：本段例字，逐字生成「格子笔顺 + 描红行」

本实现：`parseBihuajializiWords` 同款正则；笔画图形用 **例字笔画切片**（见下表），非 VIP 图形库。

## 已对齐

| nqez | 帖生成器 |
|------|----------|
| `mobanfile=bihuajializi` | `templateId: bihuajializi` |
| `n=12`, `mh=1`, `kh=0` | 同 |
| `bstype=gezi` | `renderGeziCharBand` |
| `headcont=[姓名：][班级：][年月日]` | `pageHead` + 班级居中 |
| `gc/ybzc/tc/bsmb` | 格线 / 样字 / 描字 / 笔顺高亮 |
| `cborder=3-3`, `ppd=15-15-17-15` | 同 |
| `fillPageTail` | 尾页补空格 |

笔画练习行：12 格横排；首格样色、次格高亮、其余浅描（与预练 iframe 目测一致）。

## 笔画 → 数据来源（MVP）

| 笔画标记 | 取字 | 笔画序 |
|----------|------|--------|
| 提 | 刁 | 2 |
| 戈钩 / 斜钩 | 戈 | 4 |
| 横钩 | 买 | 5 |
| 竖钩 | 水 | 5 |
| 卧钩 | 心 | 2 |
| 弯钩 | 猫 | 4 |

未知笔画：首格显示笔画名文字，练习行无矢量。

## P2（不做 / 未做）

- 原站「↥图形输入」自定义笔画 path（依赖 VIP 素材库）
- `mkgz` 组合格、附加图、订正格
- 间隔描字、描行留空等细项

## 引擎

- `packages/core/src/bihuajializiLayout.ts`
- `generate.ts`：`strokeBandStyle === "bihuajializi"`

## 验收（2026-12-08）

本地编辑页：http://localhost:5173/edit/bihuajializi

- [x] 表单默认值 / 占位符与 `registry.ts` 一致
- [x] 实时预览、`POST /api/preview` 返回 200
- [x] 已登记 `docs/TEMPLATE_STATUS.md`「已可用」