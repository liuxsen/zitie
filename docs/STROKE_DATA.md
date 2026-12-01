# 笔顺开源数据选型

## 推荐组合（默认采用）

| 角色 | 项目 | 许可 | 用途 |
|------|------|------|------|
| **数据（主）** | [hanzi-writer-data](https://github.com/chanind/hanzi-writer-data) | Arphic Public License（见仓库 `ARPHICPL.TXT`） | 每字 JSON：笔画 `strokes[]`、笔画中线 `medians[]`、部首等；npm / [jsdelivr CDN](https://cdn.jsdelivr.net/npm/hanzi-writer-data@latest/) |
| **上游说明** | [Make Me A Hanzi](https://github.com/skishore/makemeahanzi) | 同上（自 Arphic 字型提取） | 全量 `dictionary.txt` / `graphics.txt`，适合离线批处理 |
| **可选动画** | [Hanzi Writer](https://github.com/chanind/hanzi-writer) | **MIT**（仅库代码） | 笔顺演示、练习描红交互；字帖**静态 SVG 打印**可不依赖此库 |

### 为何选 hanzi-writer-data（相对「最优开源」）

1. **覆盖与质量**：社区使用最广的中文笔顺 SVG 路径集之一，与 Make Me A Hanzi 同源，简繁常用字覆盖好。  
2. **工程友好**：按字拆分模块，`npm i hanzi-writer-data`，API 侧可按需 `import('hanzi-writer-data/天.json')`，避免一次加载整库。  
3. **与字帖场景匹配**：路径是 **SVG path**，可直接缩放进田字格描红、分步笔顺（nqez「带笔顺」类模板）。  
4. **许可可商用**：Arphic-1999 允许再分发与修改，但须 **保留 `ARPHICPL.TXT`**，修改数据须注明变更（见 [SPDX Arphic-1999](https://spdx.org/licenses/Arphic-1999.html)）。

### 与 nqez「楷体 / 文鼎ＰＬ简中楷」

- nqez 生成页 CSS：`.kaiti { font-family: '文鼎ＰＬ简中楷'; }`；描红主内容多为 **SVG `<use>` 矢量**（如 `#tzg-56` 田字格 + 字 path），不是单纯 CSS 字体。
- **hanzi-writer-data** 笔画 path 即从 **Arphic AR PL KaitiM GB（文鼎 PL 简中楷系）** 提取，与 nqez 默认「楷体」字形同源。
- 缺笔顺时的 `<text>` 回退使用 `NQEZ_KAITI_FONT_STACK`（见 `packages/core/src/fonts.ts`）；Web 预载 [LXGW WenKai](https://github.com/lxgw/LxgwWenKai) 作开源替补。

### 本仓库落地约定

- **已实现**：`apps/api/src/strokeLoader.ts` + `packages/core/src/stroke.ts`；`showStrokeOrder` 时用矢量笔顺，缺字回退字体描红。  
- **已实现**：`packages/core/licenses/ARPHICPL.TXT`；公开站页脚链到「笔顺数据许可说明」。  
- **不做** GIF 笔顺导出（原站 VIP 能力）；静态笔顺 + 可选前端动画即可。

## 备选（一般不首选）

| 项目 | 说明 |
|------|------|
| [KanjiVG](https://kanjiVG.tagaini.net/) | CC BY-SA 3.0，偏日文汉字；简体笔顺规范不一致时易踩坑。 |
| 商用字库内置笔顺 | 字形好但授权复杂，不符合「最优开源」目标。 |
| 纯 Unicode IDS | 无标准笔顺路径，不适合描红矢量。 |

## 拼音（顺带）

笔顺与拼音分离；拼音转换推荐 **pinyin-pro**（MIT），与笔顺数据无冲突。