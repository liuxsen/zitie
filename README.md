# 帖生成器（nqez-clone）

产品名：**帖生成器**。对标站点：[E字帖 nqez.com](https://www.nqez.com/) — 在线田字格 / 描红 / 控笔 / 拼音 / 数字 / 英文字帖生成器。

**原则**：复刻「游客 + 注册会员」可用的核心能力；**不做** VIP 付费、登录体系、云端保存、客服/E 币等商业能力（详见 `docs/FREE_SCOPE.md`）。

## 文档

| 文件 | 说明 |
|------|------|
| `docs/AGENT_EXPERIENCE.md` | **Agent 路线**：ego-browser 实测 nqez → 差分 → 改 core（含拼音格范例） |
| `docs/CAPABILITY_AUDIT.md` | 浏览器探测得到的功能清单与生成链路 |
| `docs/FREE_SCOPE.md` | 相对原站的裁剪范围（去会员） |
| `docs/ARCHITECTURE.md` | 建议技术架构与 MVP 分期 |
| `data/templates-homepage.json` | 首页模板入口 + `previewImage` 与 slug 对应 |
| `apps/web/public/template-thumbs/` | nqez 首页缩略图（58 张 PNG）；更新：`npm run sync:template-thumbs` |
| `docs/STROKE_DATA.md` | 笔顺开源数据选型（已推荐 hanzi-writer-data） |

## 当前状态

- [x] 站点能力探测（ego-browser）→ `docs/CAPABILITY_AUDIT.md`
- [x] 去会员范围 → `docs/FREE_SCOPE.md`
- [x] 已确认：**前端 + 轻量 API**、**全量复刻目标**、**无游客字数/间隔限制**
- [x] Monorepo 脚手架：`apps/web`（Vite+React）、`apps/api`（Express）、`packages/core`（SVG 排版）
- [ ] 全量 ~58 模板引擎与 nqez 级表单参数（进行中；首页目录已登记，**19** 模板可生成；全量进度见 `docs/TEMPLATE_STATUS.md`）

## 本地运行

```bash
cd nqez-clone
nvm use   # .nvmrc 默认 Node 24；切换 nvm 版本后请再执行 npm install
npm install
npm run build -w @nqez/core -w @nqez/templates
npm run dev:api   # :8787
npm run dev:web   # :5173，/api 代理到 API
```

浏览器打开 http://localhost:5173 （**模板中心** `/` 或 `/hub`），点击卡片进入 `/edit/:slug` 编辑页；可优先试 **自定字体生字帖**（`zdyszlx`）、**带笔顺练字帖**（`bishumlianxi`）等已接线模板。

API 使用 **SQLite** 保存预览短链（默认 `apps/api/data/sheets.sqlite`，7 天 TTL）；自定义路径：`DATABASE_PATH=/path/to/db.sqlite npm run dev:api`。

## 产品与技术选型（已定）

- **名称**：帖生成器  
- **笔顺数据**：[hanzi-writer-data](https://github.com/chanind/hanzi-writer-data)（源于 Make Me A Hanzi，[Arphic-1999](https://spdx.org/licenses/Arphic-1999.html)）— 见 `docs/STROKE_DATA.md`  
- **待选**：对外域名（自用 vs 公开站 → 备案与页脚授权文案）