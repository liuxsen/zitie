# Agent 经验 · nqez 对齐路线

> 目标：渲染/版式类问题**先实证原站**，再改 `packages/core`，避免凭 spec 猜 SVG/CSS。

## 适用场景

- 预览与原站 **肉眼不一致**（格子、拼音、笔顺条、间距、颜色）
- 已有 `NQEZ_PARITY_*.md` 但实现仍偏差
- 用户给了 **nqez DOM 片段 / 元素定位** 请求

**不适用**：纯业务逻辑、API、与版式无关的重构 — 勿先开浏览器。

## 标准流程（6 步）

| 步 | 动作 | 产出 |
|----|------|------|
| 1 | `ego-browser skill` → `ego-browser nodejs` | `taskSpaceId` 记在当轮回复 |
| 2 | 打开 `https://www.nqez.com/zitie-{slug}.html`，填默认词，点「生成字帖」 | 预览 DOM / iframe |
| 3 | `page.evaluate`：定位目标节点，`outerHTML` + `getBBox()` + `getComputedStyle` | 数值表（x/y/宽高/字体/anchor） |
| 4 | 拉源码：`curl …/class/zitie/js/gezi.js`（或页面 script URL）搜函数名 | 生成公式与 DOM 模板 |
| 5 | 与本地对照：读 `packages/core/src/*.ts` 或跑 `node -e` 打片段；**最小 diff** 修引擎 | 改 src + `npm run build -w @nqez/core` |
| 6 | 写回文档：`NQEZ_PARITY_{slug}.md` 或专项 spec（如 `PINYIN_FOUR_LINE_SPEC.md`） | 可复现结论 |

批量新模板仍遵循 [`TEMPLATE_ROLLOUT_PROMPT.md`](./TEMPLATE_ROLLOUT_PROMPT.md)；本文是 **单点渲染 bug / 微调** 的加速路径。

## ego-browser 探测模板

```bash
ego-browser nodejs <<'EOF'
const task = await taskSpace("nqez probe {feature}");
const page = task.page("p1");
await page.goto("https://www.nqez.com/zitie-ciyusz.html", { timeout: 60000 });
await page.evaluate(() => {
  const ta = document.querySelector("textarea");
  if (ta) {
    ta.value = "您好，请坐";
    ta.dispatchEvent(new Event("input", { bubbles: true }));
  }
  [...document.querySelectorAll("*")]
    .find((e) => e.textContent?.includes("生成字帖"))
    ?.click();
});
await page.waitForTimeout(5000);

const sample = await page.evaluate(() => {
  const t = document.querySelector("text.pyfont"); // 换成目标选择器
  if (!t) return { err: "no node" };
  const bb = t.getBBox();
  const cs = getComputedStyle(t);
  return {
    html: t.outerHTML,
    parent: t.closest("svg")?.outerHTML?.slice(0, 400),
    bbox: { x: bb.x, y: bb.y, w: bb.width, h: bb.height, cx: bb.x + bb.width / 2, cy: bb.y + bb.height / 2 },
    attrs: { textAnchor: t.getAttribute("text-anchor"), y: t.getAttribute("y") },
    computed: { textAnchor: cs.textAnchor, fontFamily: cs.fontFamily, fontSize: cs.fontSize },
  };
});
console.log(JSON.stringify({ taskSpaceId: task.spaceId, sample }, null, 2));
await task.finish({ keep: [] });
EOF
```

本地对照用 **同一套** `evaluate`：在 `data:` HTML 或 `localhost:5173` 预览里量 `getBBox()`，不要只靠目测。

## 范例：拼音四线格「靠右上」（2026-12）

| 项 | 原站 | 本地（修前） |
|----|------|----------------|
| 结构 | div 内多个 **顶层** `<svg 56×28>` + `<use #pyg>` | 单页根 SVG **内嵌子 SVG** |
| `pyZi` 文本 | `x=28 y=12.04` class=`pyfont`，源码无 `text-anchor` | 同坐标，默认 `text-anchor: start` |
| 实测 `qǐng` bbox 中心 | **(28, 13.5)** | **(45, 6)** → 视觉靠右上 |

**结论**：坐标抄对齐不够；嵌套 SVG 文档树默认锚点不同。修复：`<text text-anchor="middle" dominant-baseline="central">` + `.pyfont` CSS 双保险。

详见 [`PINYIN_FOUR_LINE_SPEC.md`](./PINYIN_FOUR_LINE_SPEC.md)、[`NQEZ_PARITY_ciyusz.md`](./NQEZ_PARITY_ciyusz.md)。

## 范例：页眉 / 页框 / 练格字形（2026-12）

| 项 | 原站 | 本地（修前） |
|----|------|----------------|
| 页眉 | `div.headcont.bc`，在 `marginT`，**边框外侧** | SVG/foreignObject `<text>` 或页框内叠在字带上 |
| 页框 | `div.borderbox.bc` **CSS border** | SVG `<rect stroke>` → 与格线半宽叠线 |
| 页输出 | HTML 字带 + 多个小 `<svg>` | 单根大 SVG 包全页 |
| 练格内字 | `gettransform(size)` → `translate(5.04,45.54) scale(0.045)`（56px） | `cellPaddingRatio` 自动留白 → **字形贴底** |

**结论**：

1. **页级**：`wrapNqezPageHtml`（`pageHtml.ts`）— `headcont` / `borderbox` / 标题 / 页码为 **HTML**；仅 `class="nqez-glyphs"` 一层 SVG 画格线与笔顺 path。
2. **有页眉时**：`pageContentBox(..., { headReservePx: 22 })`，`borderOuterTopY = marginT + headReserve`，字带起始 y 与 dyzszt/sxydszt 实测 `marginT+38` 等见 parity 文档。
3. **字形变换**：**禁止**用留白比例猜 translate；必须 `fonts.ts` → `nqezHanziTransform(size)`，与 `gezi.js` 的 `gettransform` 一致（`0.82` 是填满系数，**不是** `zoom`；默认 `zoom=1`）。26px 笔顺条仍用 `NQEZ_STRIP_26_TRANSFORM`。

详见 [`NQEZ_HANZI_TRANSFORM.md`](./NQEZ_HANZI_TRANSFORM.md)、[`NQEZ_PARITY_sxydszt.md`](./NQEZ_PARITY_sxydszt.md)。

**探测**：页眉用 `div.headcont`；练格用 `svg[fj-data]` 内 `g transform`；对照 `curl …/gezi.js` 搜 `gettransform`。

## 范例：dyzszt 对齐 / 双线 / 长度（2026-12）

用户反馈高发三类问题：**垂直不齐**、**线条重合（看起来更粗）**、**左右长度不一致**。根因几乎都是 **多套画法并存 + 常量来自不同公式 + 0.5px 级 SVG 描边偏移**。

### 为啥会「对不齐」

| 现象 | 典型根因 | 处理原则 |
|------|----------|----------|
| 页眉「年月日」短于田字格右缘 | `headcont` 宽用了 `pageWidth - marginL - marginR`，字带实际只占 `contentX + offset + cols×step` | qianghua：`PageHeadAlignBox { leftPx: contentX, widthPx: qianghuaBandOuterWidthPx(cols) }` |
| 拼音条与练格右不齐 | 硬编码 `HEADER_W=555`，练格为 `10×56=560` | **右栏宽一律** `cols * QIANGHUA_CELL_STEP_PX`，拼音条同源 |
| 字带底左下「台阶」 | 大字用 `gridLinesSvgNqezTian`（`x+0.5`），部首区左线从 `margin` 另起一段 | 左栏外框 **一条** `line(margin, bandTop→bandBottom)`；大字区 **只画十字虚线**，不画独立 `rect` 外框 |
| 练格行与左栏横线高度差 | `contentH` 用 `57+56-1`，实绘 `57+56` | `qianghuaPracticeBlockHeightPx()` 与分页 `qianghuaBandContentHeightPx()` **同一函数族** |

### 为啥会「线条重合」

1. **邻格各画一个 `<rect stroke>`**：10 格 = 20 条共边，浏览器描边 **居中** 叠加 → 假「双线」。  
   **做法**：抄 `sxydsztPracticeBlockGridLines` — 外框 + 内部 `line` 分割 + 格内仅虚线；练格 **不要** 逐格 `qianghuaGridLine`。
2. **刻意 -1px 接缝** 与 **再画一条同 y 的线**：如 `metaY2 = metaY1 + 27 - 1` 已共边，又单独 `<line y=metaY1>`。  
   **做法**：一条边只由一个 primitive 负责；共边只在一侧画，或两侧 `y ± 1` 重叠 **只选一种**。
3. **中缝竖线**：`PRACTICE_OFFSET=112`、左栏宽 113 时，大字 `rect` 右缘 ≈ 112.5，再加 `x=112` 的竖线 → 中缝发粗。  
   **做法**：`practiceX = margin + LEFT - 1` 为 **唯一** 中缝；左侧无外框 `rect`。
4. **分区矩形叠分区矩形**：拼音条 `rect` 底 + 练格顶 + 练格列线从 `y=gridY` 起 → T 字三笔叠在同一像素。  
   **做法**：右栏用 **顶/右/底/拼音底/练格中行/字带底** 几条 `line` 拼框，不嵌套满 stroke 的 `rect`。

### 为啥会「长短不对」

- 分页步进 `contentH` 与 **真实墨迹底边** 不一致 → 字带间距异常或底边「高/低一截」。用 `max(左栏高, 右栏高)`，且右栏高 = `HEADER_H + practiceBlockHeight(2)`。
- 页眉宽 > 字带宽 → 右侧日期「缩进」；页眉宽 < 字带宽 → 超出田字格。对齐 **字带几何**，不对齐整纸 `innerW`。
- `ego` 实测一字条 **168px** 时，要核对是 **含条间距** 还是 **content only**；改 `HEADER_H`（51→56）会连锁影响 `PRACTICE_TOP` 与左大字底 `113` 对齐关系（`56+57=113`）。

### dyzszt 推荐边线模型（`strokeBandLayout.ts` · qianghua）

```
左：margin 竖线贯通；顶/ y=rowSplit / 底 横线贯通到练格右缘
中：practiceX 竖线贯通（= margin + LEFT_COL - 1）
右：practiceX+rightW 竖线贯通
练格区：仅列分割竖线 + 田字虚线；无右/底/顶外框 duplicate
页眉：width = OFFSET + cols×STEP（与田字格右缘对齐）
```

改完后必跑：`npm run build -w @nqez/core`，用截图对照 **中缝、左下角、页眉右缘** 三处。

详见 [`NQEZ_PARITY_dyzszt.md`](./NQEZ_PARITY_dyzszt.md)。

## 常见坑（本仓库）

1. **改 core 未 build**：`dev:api` 读 `packages/core/dist`，必跑 `npm run build -w @nqez/core`。
2. **HTML SVG vs 嵌套 SVG**：nqez 并列 HTML `<svg>` 与 clone 根 SVG 内 `<svg viewBox>` 的 **text 默认/继承** 可能不同 — 以 `getBBox` 为准。
3. **hy-py**：预览依赖 `HwyPinyin.woff` / `hy-py-face.css` / `svgPyfontDefs()`；`font-family` 落回 PingFang 时度量全错。
4. **原站预览在 iframe**：部分模板用 `#yulianwin`；`ciyusz` 多在主文档 `text.pyfont`。
5. **gezi.js 是生成真理**：`pinYinGeZi` / `pyZi` / `hanZiGeZi` / **`gettransform`** 优先于二手描述。
6. **不要用 SVG 画页框/页眉**：对标 `headcont` + `borderbox.bc` HTML；勿把页眉 y 写在 `contentX` 字带坐标里。
7. **练格描红默认 `nqezHanziTransform(cellPx)`**：57px 格用 `size=57` 的公式，勿只抄 56px 常数再线性缩放。
8. **dyzszt / qianghua 边线**：禁止逐格 `rect` + 禁止左大字 `gridLinesSvgNqezTian` 当外框；宽度 `cols×56`，高度 `practiceBlockHeight` 与 `contentH` 同公式；页眉 `renderNqezPageHeadHtml(..., align)` 跟字带宽。
9. **SVG `stroke-width:1` 居中**：相邻两 `rect` 共边 ≈ 2px 视觉厚度；优先 **单线条网格** 或 nqez 式 `-1px` 贴边，切勿既贴边又画第三条线。

## 交付清单（单点修复）

- [ ] ego 实测数值写入 parity / spec 文档
- [ ] `packages/core` 最小改动 + build
- [ ] 若影响预览样式，同步 `apps/web` CSS
- [ ] 回复用户：原站 DOM、差分原因、改动的文件

## 索引

| 文档 | 用途 |
|------|------|
| [`TEMPLATE_ROLLOUT_PROMPT.md`](./TEMPLATE_ROLLOUT_PROMPT.md) | 新模板全流程 |
| [`NQEZ_PARITY_*.md`](./NQEZ_PARITY_bishumlianxi.md) | 各模板实测记录 |
| [`CAPABILITY_AUDIT.md`](./CAPABILITY_AUDIT.md) | 站点级能力 |
| [`PINYIN_FOUR_LINE_SPEC.md`](./PINYIN_FOUR_LINE_SPEC.md) | 拼音格专项 |
| [`NQEZ_HANZI_TRANSFORM.md`](./NQEZ_HANZI_TRANSFORM.md) | 练格 `gettransform` |
| [`NQEZ_PARITY_dyzszt.md`](./NQEZ_PARITY_dyzszt.md) | 生字强化帖几何 |