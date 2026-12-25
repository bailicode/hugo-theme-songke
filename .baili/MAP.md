# 项目结构地图

> 本文件在 `init` / `scan` 创建，在目录、入口、命令发生变化时同步刷新。

## 技术栈
- 运行环境：Hugo 标准版 `v0.114.0+`（零 Sass / 零 Extended 依赖）+ Node.js（仅用于 `scripts/check.ps1` JS 语法检查）
- 样式与脚本：纯现代 CSS（Hugo Pipes 合并压缩指纹）+ 零框架原生 ES JS
- 字体策略：思源宋体（Noto Serif SC）动态分片 CDN（支持一键切自托管或纯系统字体）+ 清晰无衬线正文 + `JetBrains Mono` 等宽栈

## 目录职责表
| 路径 | 职责（人话） | 关键文件 |
| :--- | :--- | :--- |
| `.baili/` | 项目立项档案、地图、任务看板与决策台账 | `PROJECT.md`, `MAP.md`, `TODO.md`, `DECISIONS.md` |
| `archetypes/` | 新建文章 Frontmatter 模板（含可选 `cover` 字段） | `default.md` |
| `assets/css/` | 纯现代 CSS 模块（令牌、基础、布局、首页、正文、详情、双境高亮、弹层图表、检索与归档页） | `tokens.css`, `base.css`, `layout.css`, `home.css`, `prose.css`, `article.css`, `syntax.css`, `interactions.css`, `pages.css` |
| `assets/js/` | 零依赖原生交互脚本（双境、快筛、目录、代码复制、灯箱、检索与标签筛选、按需 Mermaid/KaTeX） | `theme.js`, `home-filter.js`, `toc.js`, `code-blocks.js`, `lightbox.js`, `search.js`, `mermaid-init.js`, `math-init.js`, `main.js` |
| `layouts/` | Hugo 模板（全局壳、首页、编年归档、分类/标签、检索弹层、详情、404、JSON、短代码与按需增强钩子） | `_default/baseof.html`, `_default/list.html`, `_default/terms.html`, `_default/taxonomy.html`, `partials/search-modal.html`, `partials/toc-html.html`, `partials/prose-content.html`, `partials/video-embed.html`, `shortcodes/bilibili.html`, `shortcodes/youtube.html`, `search/list.html`, `404.html` |
| `exampleSite/` | 开源纯净演示站（含封面、代码、表格、Mermaid、公式样文） | `hugo.toml`, `content/posts/` |
| `.github/workflows/` | GitHub Pages 自动构建与发布 `exampleSite` 演示站 | `pages.yml` |
| `scripts/` | `strict` 一键门禁与真实博客只读挂载预览配置 | `check.ps1`, `dev-real.ps1`, `real-site.toml` |
| `static/` | 静态图标与印章 SVG 资源 | `favicon.svg` |
| 根目录文档 | 开源说明、版本变更、MIT 协议与主题元数据 | `README.md`, `CHANGELOG.md`, `LICENSE`, `theme.toml` |

## 核心链路
1. `exampleSite/hugo.toml` 或 `scripts/real-site.toml` → `layouts/_default/baseof.html` + `assets/css/*`（Hugo Pipes 合并压缩指纹）→ `public/` 静态站点与 `index.json`。
2. 真实博客联调：`scripts/dev-real.ps1` 只读挂载 `../bailicode.github.io/content`（过滤 Obsidian 元数据），零污染原仓库。

## 常用命令
- 一键门禁检查：`pwsh -NoProfile -ExecutionPolicy Bypass -File scripts/check.ps1`
- 预览开源演示站：`hugo server --source exampleSite --disableFastRender`
- 只读预览真实 270 篇博客：`pwsh -NoProfile -ExecutionPolicy Bypass -File scripts/dev-real.ps1`（加 `-IncludeDrafts` 含草稿）
- 构建演示站：`hugo --source exampleSite --gc --minify`

## 已知约束与雷区
- **零 Sass 铁律**：本地与 CI 均使用 Hugo 标准版 `v0.114.0`（`extended: false`），严禁引入 `.scss` / `.sass` / `toCSS` / `resources.ToCSS`。
- **分页兼容**：使用顶层 `paginate = 12`，禁止使用仅 Hugo `v0.128+` 支持的 `pagination.pagerSize`。
- **Author 配置兼容**：统一使用 `[params] author = "..."`，避免顶层 `[Author]` 废弃警告。
- **原仓库只读**：严禁修改 `../bailicode.github.io/` 下任何文件；通过 `scripts/real-site.toml` 的 `ignoreFiles` 过滤 `.obsidian`、`.base`、`.gitignore`。
