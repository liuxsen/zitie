# 拼音自定字体生字帖 · 与 nqez 对齐说明

探测页：[zitie-pyzdyszlx.html](https://www.nqez.com/zitie-pyzdyszlx.html)（curl 表单，2026-12-02）

## 原站默认（表单 hidden / 默认值）

| nqez 字段 | 原站默认 | 帖生成器 |
|-----------|----------|----------|
| `mobanfile` | `pyzdyszlx` | `templateId: pyzdyszlx` |
| `pagesize` | `210,297` | `A4-portrait` |
| `ppd` | `15-15-17-15` | `paperMarginsMm` |
| `cborder` | `0` | `cborder: 0-0` |
| `gc` / `tc` / `ybzc` / `bsmb` | `#13b061` / `#ccc` / `#000` / `#ff9999` | 同色 |
| `n` | `12` | `colsPerRow: 12` |
| `mh` | `0` | `traceRows: 0`（临摹开时无额外描字行） |
| `kh` | `1` | `blankRows: 1` |
| `bsxs` | 开（显示笔顺） | `showStrokeOrder: true`（面板「笔画临摹」） |
| `pytype` | `mh` 每行 | `showPinyin: true`，每列四线格 |
| `pygt` | `pyg` 虚线格 | `nqezPyZiSvg` |
| `xsxm` | `bhsbs` | 普通模式：词眉 `部首` / `笔画` + 无格横条笔顺（`wuGebs`） |

## 版式（实现约定）

- **单字块**：外框 `borderbox` 含词眉 + 拼音/田字练格 + `kh` 空行（与 `pyzdyszlx.js` → `addhanbox` 一致）。
- **列单元**：**普通** — 一行自动拼音四线格 + `56×56` 田字格；**词语/成语** — 首行自定义（`#音1,音2`）+ 第二行自动拼音 + 田字格；逗号分词时横排词组（如沙子，舌头，大树）。
- **临摹开**（`bsxs` / `showStrokeOrder`）：每字占 `n` 列，列内笔顺规则同 `bishumlianxi` 上行；**同一字各列拼音不变**；词眉同步显示横条笔顺。
- **临摹关**：不显示笔顺步进；首格黑样字、其余格浅描（`syxx` 填充）；`mh` / `kh` 控制额外描字行与空行（默认 0 / 1）。
- **下一字**：`pyCharBreak` — `newline`（另起一行）| `inline`（同行接排，满 `n` 换行）。

## 仍不一致（待做）

- `xsxm` 结构、自定义词眉文案；`sysfont` 本机字体、`间隔描字`（VIP）
- `pylk` 拼音留空、`pyfontcs` 拼音字体
- 全纸张尺寸枚举