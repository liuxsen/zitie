# 建议技术架构

## 推荐方案（默认）：Monorepo 轻量全栈

```text
nqez-clone/
  apps/web/          # Vue 3 或 React — 首页 + 编辑 + 预览
  packages/core/     # 排版引擎：LayoutConfig → Page[] SVG
  packages/templates/ # 各 mobanfile 默认配置与字段 schema
  apps/api/          # 可选：生成短链、存储 SVG（无登录）
```

### 为何需要（可选）API

原站 POST 后跳转 `/sz/{id}Z`，说明 **服务端持久化了一页生成结果**。纯前端也可：

- **纯静态**：`localStorage` + URL hash 压缩配置（lz-string）；预览不分享短链。
- **极简 API**：`POST /api/sheets` body=配置 → 返回 id；`GET /api/sheets/:id` 返回 SVG 页数组（TTL 7 天）。

与你「免注册」一致时，推荐 **极简 API + 匿名短链**，便于打印页分享给孩子/老师。

**持久化（已定）**：使用 **SQLite**（`better-sqlite3`），默认库文件 `apps/api/data/sheets.sqlite`；可通过环境变量 `DATABASE_PATH` 覆盖。定时清理超过 7 天的记录；WAL 模式。

### 排版引擎（packages/core）

1. **输入**：`TemplateId` + `FormValues` + `words` 文本。
2. **解析**：分页（`@@`）、页眉分组（`[]`）、拼音/笔顺衍生内容。
3. **布局**：纸张 mm → px（96dpi 或打印 CSS `@page`）；网格 `placeCell(row,col)`。
4. **输出**：`string[]` 每页 SVG 或单层 `<svg viewBox>` 列表。
5. **描红**：样字浅色 + 描字格重复；笔顺层叠 small SVG paths。

### 前端页面

| 路由 | 功能 |
|------|------|
| `/` | 模板画廊（读 `templates-homepage.json`） |
| `/edit/:slug` | 动态表单（由 template schema 生成） |
| `/view/:id` | 预览、打印、下载 PDF |

UI：不必用 LayUI；可用 Tailwind + 中文表单组件。移动端需折叠长表单（原站亦如此）。

### PDF / 打印

- **P0**：`window.print()` + `@media print` 隐藏工具栏。
- **P1**：`jsPDF` + `svg2pdf.js` 或多页 SVG 合并。

### 数据依赖

| 依赖 | 用途 |
|------|------|
| `pinyin-pro` | 汉字转拼音 |
| 开源笔顺 JSON/SVG | 带笔顺模板 |
| 内置字体 woff2 | 楷体/书写字帖 |

## MVP 里程碑

1. **Week 1**：`core` 田字格 + 单行描红 + 预览打印；模板 `kong`、`jdszt`。
2. **Week 2**：笔顺 + 拼音格；`bishumlianxi`、`pinyin`。
3. **Week 3**：英文线格、数字描红；首页与 6 模板打通。
4. **Week 4**：短链 API、参数文档、控笔基础图元。

## 需要你确认的技术选择

见项目根 `README.md`「待你拍板」— 确认后可在 `apps/web` 初始化具体框架。