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

## 常见坑（本仓库）

1. **改 core 未 build**：`dev:api` 读 `packages/core/dist`，必跑 `npm run build -w @nqez/core`。
2. **HTML SVG vs 嵌套 SVG**：nqez 并列 HTML `<svg>` 与 clone 根 SVG 内 `<svg viewBox>` 的 **text 默认/继承** 可能不同 — 以 `getBBox` 为准。
3. **hy-py**：预览依赖 `HwyPinyin.woff` / `hy-py-face.css` / `svgPyfontDefs()`；`font-family` 落回 PingFang 时度量全错。
4. **原站预览在 iframe**：部分模板用 `#yulianwin`；`ciyusz` 多在主文档 `text.pyfont`。
5. **gezi.js 是生成真理**：`pinYinGeZi` / `pyZi` / `hanZiGeZi` / **`gettransform`** 优先于二手描述。
6. **不要用 SVG 画页框/页眉**：对标 `headcont` + `borderbox.bc` HTML；勿把页眉 y 写在 `contentX` 字带坐标里。
7. **练格描红默认 `nqezHanziTransform(cellPx)`**：57px 格用 `size=57` 的公式，勿只抄 56px 常数再线性缩放。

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