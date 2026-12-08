# 全量字帖模板接入 · Agent 操作提示词

复制下方「主提示词」到 Cursor，把 `{slug}` / `{url}` 换成目标模板；批量时可一次给 3～5 个 slug，或让 Agent 按 `data/templates-homepage.json` 逐批推进。

---

## 主提示词（单模板）

```text
项目：/Users/liujianhui01/liuxsen26/刘瀚阳/nqez-clone（帖生成器，对标 nqez.com）

目标模板：
- slug: {slug}
- 原站 URL: https://www.nqez.com/zitie-{slug}.html
- 登记名见 data/templates-homepage.json

约束（必须遵守）：
- docs/FREE_SCOPE.md：不做 VIP、登录、云端、组合格、GIF 笔顺等
- 最小 diff：只改与该模板相关的 core / templates / EditPage（必要时 api）
- 已有范式：bishumlianxi（band+gezi）、zdyszlx（band+nogezi）— 先判断能否复用再新写版式
- 笔顺数据：hanzi-writer-data（docs/STROKE_DATA.md）

步骤（按顺序执行，不要跳过探测）：

> 单点渲染/对齐 bug（非整模板接入）可走精简路线：**`docs/AGENT_EXPERIENCE.md`**（实测 `getBBox`、gezi.js、嵌套 SVG 差分）。

1. ego-browser 探测
   - `ego-browser nodejs` 打开原站编辑页，等待 #yulianwin iframe
   - 记录：mobanfile、隐藏 input 默认值（gc/ybzc/tc/ppd/n/mh/kh/bstype/pytype…）
   - 同源读 iframe contentDocument：`.page > .cont` 结构、单字带/行列数、SVG 尺寸
   - 对关键逻辑用 evaluate 统计（如练习行哪些列有 path、笔顺条步数）

2. 设计结论
   - 写或更新 docs/NQEZ_PARITY_{slug}.md：DOM、默认参数表、与现有引擎映射、P2 不做项

3. 引擎
   - packages/templates/src/registry.ts 注册 TemplateMeta（defaultLayout + defaultWords）
   - 若与现有 layout 不同：扩展 packages/core（types / strokeBandLayout / generate / grid）
   - apps/api/src/generateSheet.ts defaultLayout 合并新字段
   - 本地 node 脚本或 preview API 冒烟：至少 1 个含该字形的 words

4. 前端
   - EditPage：仅当该 slug 需要专属控件时再改；否则靠 defaultLayout 即可
   - TemplateHub 目录中该 slug 应变绿「可生成」

5. 截图对照（ego-browser，必做）
   - 原站：打开 `https://www.nqez.com/zitie-{slug}.html`，等 `#yulianwin` 加载后 `page.screenshot` 存 `docs/_probe_{slug}_nqez.png`
   - 本地：`npm run dev:web` + `dev:api`，打开 `/edit/{slug}`，同样截预览区存 `docs/_probe_{slug}_local.png`
   - 不一致则回到步骤 2～4 修版式/默认值，直至布局与默认字数肉眼对齐

6. 交付
   - `npm run build -w @nqez/core -w @nqez/templates`
   - 列出：已对齐项 / 已知差距 / 建议下一模板（同版式可批量）

参考资料：
- docs/CAPABILITY_AUDIT.md
- docs/NQEZ_PARITY_bishumlianxi.md
- docs/NQEZ_PARITY_zdyszlx.md
```

---

## 批量提示词（一批 5～10 个）

```text
在 nqez-clone 中按 data/templates-homepage.json 接入下一批模板。

当前已接线（packages/templates/src/registry.ts）：
{粘贴 TEMPLATES 的 slug 列表}

本批目标 slug（优先同 mobanfile/同版式族）：
{例如：dyzszt, jdszt, ciyusz, wenzlx}

对每个 slug 执行「主提示词」全流程；版式相同的只探测一次代表页，其余共用 strokeBandStyle / 默认参数。

输出：
1. 本批新增/修改文件清单
2. 每模板一行状态（可用 / 部分 / 阻塞原因）
3. 更新的 docs/NQEZ_PARITY_*.md 索引
```

---

## 版式族速查（先归类再写代码）

| 族 | 代表 slug | 引擎落点 |
|----|-----------|----------|
| 格子笔顺 band | bishumlianxi | `strokeOrderMode: band`, `strokeBandStyle: gezi` |
| 无格笔顺 + 拼音条 | zdyszlx, pyzdyszlx? | `strokeBandStyle: nogezi` |
| 生字强化三练行 | dyzszt, dzqhxl? | `strokeBandStyle: qianghua` |
| 书写要点左卡 + 满行描红 | sxydszt | `strokeBandStyle: sxydszt` |
| 纯描红网格 | jdszt, kong, shuzi | `generate.ts` buildPageSvg，无 band |
| 拼音格 | pinyin, kpyxz | `grid: pinyin` + showPinyin |
| 横线/文章 | wenzlx, wzlz, pywz | 多列/流式排版（可能新建 layout 模块） |
| 英文四线 | danci, endzm | `grid: hline` |
| 英文词句 | ensxsg | `pageLayout: ensxsg` |
| 数字方格 | shuzi, sjstklxt | 数字字形 + 可选算术格 |
| 控笔 | kbxl | 图形 path 库，非汉字 stroke |

每接入一个新族，先在 core 抽一个函数或 `LayoutConfig` 字段，避免每个 slug 复制粘贴。

---

## 验收 checklist（每个模板）

- [ ] ego-browser 原站 vs 本地截图对照通过（见步骤 5）
- [ ] `/edit/{slug}` 默认参数与原站 iframe 首屏目测一致
- [ ] 打印/PDF 单页宽高 ≈ A4 793×1123（见 paper.ts）
- [ ] 首页「全量目录」该卡片可点击
- [ ] FREE_SCOPE 未引入 VIP 字段依赖
- [ ] NQEZ_PARITY_{slug}.md 已提交