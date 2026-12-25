# 决策、变更与护栏台账

> 记录“为什么这么选”、中途变更、过夜默认假设，以及修 Bug 沉淀的永久护栏。

## 记录列表

### [2026-12-25] 立项拍板
- **护栏档位**：`strict`（原因：面向开源社区长期维护的 Hugo 主题，需自动保证 `exampleSite` 与真实 270 篇博客双重构建零回归）
- **仓库与主题命名**：`hugo-theme-songke`（宋刻 / SongKe），对应 `github.com/bailicode/hugo-theme-songke`
- **仓库定位与联调方式**：标准开源独立 Hugo 主题（自带精简 `exampleSite`），本地开发与验收通过 `scripts/real-site.toml` 只读挂载 `../bailicode.github.io/content`（270 篇真实文章），不污染原仓库
- **美学与明暗模式**：现代新宋式 + 日夜双境（素笺浅色 / 松烟深色），克制留白、以代码和长文易读为先
- **首页布局与封面原则**：顶部清雅眉栏 + 宋刻书目单栏主轴（领域快筛 + 置顶精选 + 最新文录）；坚持美学不妥协，支持可选封面图（`cover` / `image`）的宋式装裱呈现，无图时纯排版亦完整出彩
- **v1 功能边界**：极致纯粹静态阅读，明确不做评论、赞赏弹窗、老式网易云外链播放器与花哨统计挂件
- **字体策略**：思源宋体（Noto Serif SC）动态分片 CDN 加载（支持一键切自托管或关闭）+ 清晰无衬线正文 + `JetBrains Mono` 等宽栈
- **构建兼容基线**：兼容 Hugo 标准版 `v0.114.0+`（零 Sass / 零 `toCSS` / 顶层 `paginate` / `[params] author`）

### [2026-12-25] T2 设计系统与护栏沉淀
- **素笺 / 松烟双境色板**：浅色 `素笺`（`#F6F3EC` 暖宣纸底 + `#1C1B18` 松烟墨）、深色 `松烟`（`#171817` 温润炭黑底 + `#E8E3D9` 素字），交互主色汝窑天青（`#3D6E70` / `#7BB0B2`），朱砂印章（`#A83B30` / `#C9564A`）仅作极克制点睛；`<head>` 内联同步脚本防首屏闪白。
- **字体加载策略**：默认启用国内实测 HTTP 200 的 `fonts.googleapis.cn` 动态分片加载 `Noto Serif SC` + `JetBrains Mono`，支持 `[params.fonts].mode` 一键切 `cdn` / `self` / `system`。
- **首页领域快筛方案**：基于缓存 `/index.json` 实现 255 篇全量瞬时筛选（纯 `createElement`/`textContent` 防 XSS），网络异常或修饰键点击自动回退原生 `<a href>` 分类页。
- **永久门禁护栏（`scripts/check.ps1`）**：
  - 校验 `index.json` schema（`title`、`permalink`、`readingTime >= 0`、`categories`）且禁止摘要残留 `&amp;#` / `&#34;` / `&#39;` 双重转义实体（已通过 `htmlUnescape` 修复 19 篇历史文章）；
  - 校验 `exampleSite` 子路径部署（`/hugo-theme-songke/`）下封面图与导航链接正确解析，且严禁出现 `/hugo-theme-songke/hugo-theme-songke/` 重复前缀。
  - 实测发现并修正：`[menu.main]` 条目在 Hugo 中已自带子路径前缀，模板不可再叠加 `relLangURL`；`post-cover.html` 与 `index.json` 对本地绝对路径需 `strings.TrimPrefix "/" ... | relURL`。

### [2026-12-25] T3 文章排版与联动目录决策
- **中文目录锚点解码**：Hugo `.TableOfContents` 对中文标题生成的 `href` 为 URL 编码形式，`toc.js` 必须先 `decodeURIComponent` 再 `getElementById`，确保 scrollspy 精准高亮。
- **行内图片渲染钩子**：`render-image.html` 直接输出 `<img class="sk-prose-img" loading="lazy" decoding="async" data-lightbox-img>` 而非 `<figure>`，避免 Goldmark 把行内图包进 `<p>` 时产生非法 `<p><figure>` HTML 或打断并排图片。
- **窄屏表格防溢出**：`toc.js` 运行时将 `.sk-prose table` 自动包裹在 `.sk-table-wrap`（`overflow-x: auto`），保证移动端 `390×844` 含宽表格文章零横向溢出。
- **相关文录权重**：在 `exampleSite/hugo.toml` 与 `scripts/real-site.toml` 显式配置 `[related]`（`tags` 权重 80、`categories` 权重 60、`date` 权重 10、`threshold = 60`），解决默认依赖 `keywords` 导致真实博客无相关文录的问题。

### [2026-12-25] T4 交互套件与按需加载决策
- **双境矿物色代码高亮**：开启 `[markup.highlight] noClasses = false`，在 `syntax.css` 维护素笺浅墨与松烟端砚两套 Chroma 类配色，切换明暗零刷新生效；`code-blocks.js` 增强语言角标与一键复制反馈。
- **零浪费按需 Mermaid / KaTeX**：`render-codeblock-mermaid.html` 写入 `.Page.Store.Set "hasMermaid" true`，并在 `baseof.html` 的 `main` 区块**之后**调用 `article-enhancements.html` 读取；KaTeX 先剥离围栏代码块再正则检测 `$$...$$` / `\[` / `\(`，确保普通技术文章零多余 CDN 请求。
- **Mermaid 无双重转义护栏**：Hugo `html/template` 下 `{{ .Inner }}` 已自动转义，严禁叠加 `| htmlEscape`（否则导致流程图源码变成 `&#34;`/`&lt;br/&gt;` 渲染失败）；已在 `scripts/check.ps1` 增加回归断言。`mermaid-init.js` 通过 `MutationObserver` 监听 `data-theme` 实时重绘对应双境矢量图。
- **Goldmark 公式修复**：`math-init.js` 仅在 `$$...$$` 块内把 Goldmark 误解析的 `<em>...</em>` 还原为 `_..._`、弯引号还原为 `'`，零改动原仓库即实现 `fsrs-algorithm.md` 全部 3 个公式零报错渲染。

### [2026-12-25] T5 瞬时检索与编年/专题/独立页决策
- **安全零依赖全文检索**：`search.js` 懒加载并缓存 `/index.json`，支持 `Cmd/Ctrl+K`、`/` 与内联 `/search/`（含 `?q=` 参数）多关键词加权排序，全程 `createElement` + `textContent` + `<mark class="sk-mark">` 安全高亮（零 `innerHTML` 注入）。
- **独立页与正文分流**：`single.html` 通过 `in mainSections .Section` 区分技术文章与独立页（如 `about` / `地图`），独立页隐藏 `相关文录` 与 `上下篇导航`，保留吸顶目录与宽表格自适应滚动。
- **输入框去噪**：隐藏 `input[type="search"]` 在 Chromium 下的自带取消按钮（`::-webkit-search-cancel-button`），保留宋式统一的 `清空` 按钮。

### [2026-12-25] T6 细节精雕、无障碍与开源发布收尾
- **无障碍、SEO 与打印**：新增 `.sk-skip-link`（`跳至正文`）、`canonical` + Open Graph + Twitter Card 标签、极细 4px 自定义滚动条、克制弹层入场微动效（受 `prefers-reduced-motion` 全局控停）与 `@media print` 净化样式。
- **移动端横向溢出永久修复**：在 `T6` 回归中捕获 `390×844` 下 `/categories/` 卡片因 flex/grid 默认 `min-width: auto` 与单行省略标题撑至 `505.96px` 溢出的问题，以及 `/posts/` 年份条滚出 `<main>` 的问题；已通过在 `.sk-category-card` 加 `min-width: 0; overflow: hidden`、`.sk-category-grid` 窄屏用 `minmax(0, 1fr)`、`html` 加 `overflow-x: clip`、`.sk-main` 加 `min-width: 0`、`.sk-year-nav` 加 `width: 100%; overscroll-behavior-x: contain` 彻底根除。
- **开源文档与发布门禁**：补齐 `README.md`、`CHANGELOG.md`、`LICENSE`（MIT），并在 `scripts/check.ps1` 增加文档齐全性及 `sk-skip-link` / `rel=canonical` / `og:title` 断言。

### [2026-12-25] 阶段收尾快照（v0.1.0）
- **交付状态**：`T1`–`T6` 共 6 项切片全部 `[x]` 完成，遗留项：无。
- **终验门禁**：`scripts/check.ps1` 退出码 `0`（0 WARN / 0 ERROR），覆盖开源演示站 `exampleSite`（4 篇）与只读挂载真实博客 `bailicode.github.io`（255 篇非草稿）。
- **永久护栏清单**：零 Sass / 零 `toCSS` / 零 `pagerSize` 静态检查；9 个原生 JS `node --check` 语法检查；`theme.toml` / `README.md` / `LICENSE` / `CHANGELOG.md` 齐全性检查；`index.json` schema 与零 HTML 双重转义实体断言；子路径（`/hugo-theme-songke/`）封面图与导航防重复前缀断言；正反向按需 Mermaid/KaTeX 加载与 Mermaid 无双重转义断言；`sk-skip-link` / `rel=canonical` / `og:title` 断言。

### [2026-12-25] 修复目录侧栏渲染图片 Bug（`toc-html.html` + `Assert-TocClean`）
- **根因**：Markdown 中图片后紧接 `---`（未空行，如 `colab-llama-cpp-tunnel.md` 的 `![star](...)\n![tihu](...)\n---`）会被 CommonMark/Goldmark 解析为 Setext `<h2>` 标题（同理适用于含行内图标的标题），Hugo `.TableOfContents` 会将 `<img>` 原样复制进 `<nav id="TableOfContents">`，导致右侧吸顶目录与移动端目录抽屉显示大图。
- **修复方案**：新增 `layouts/partials/toc-html.html` 构建期剥离目录中的媒体标签与空链接/空列表项，并在 `single.html` 与 `toc.html` 统一接入；`render-heading.html` 仅在标题含非空纯文本时输出 `#` 锚点；`article.css`（隐藏目录内意外媒体标签）与 `toc.js`（跳过空文本目录项）增加纵深防御。
- **永久护栏**：在 `scripts/check.ps1` 新增 `Assert-TocClean`，对 `exampleSite` 与 `real-site` 全量构建产物的 `<nav id="TableOfContents">` 扫描，禁止出现 `<img>` / `<picture>` / `<figure>` / `<svg>` / `<video>` / `<audio>` / `<iframe>` 或空 `<a>`。

### [2026-12-25] `[过夜默认决策]` T7 B站/YouTube 静默嵌入与 T8 列表专属封面
- **T7（视频嵌入与禁自动播放双保险）**：
  - 同时支持在 Markdown 直接粘贴 B站/YouTube 官方 `<iframe>` 代码（通过 `layouts/partials/prose-content.html` 构建期识别并规范化，需开启 `[markup.goldmark.renderer] unsafe = true`）与 `{{< bilibili >}}` / `{{< youtube >}}` 短代码（无需 `unsafe = true`）；统一走 `layouts/partials/video-embed.html` 渲染为 16:9 宋式装裱容器（`loading="lazy"`）。
  - 禁自动播放双保险：① 强制剥离原有 `autoplay=*` 并注入 `autoplay=0`；② `allow` 属性显式剔除 `autoplay` 权限。
  - **永久护栏**：`scripts/check.ps1` 新增 `Assert-VideoEmbedsClean`，断言 `exampleSite/posts/video-embed-demo/` 全部 4 个 `<iframe>` 均为规范化 `.sk-video-iframe`、含 `autoplay=0`、不含 `autoplay=1`、无 `allow="...autoplay..."` 且无 `<!-- raw HTML omitted -->`。
- **T8（封面仅列表显示、无封面保持原样）**：
  - 从 `layouts/_default/single.html` 移除 `.sk-article-cover`（同步清理 `assets/css/article.css` 死样式），保留 `head.html` 中的 `og:image` 用于社交分享卡片。
  - 为 `layouts/_default/list.html`（`/posts/` 编年归档）补齐可选 `.sk-archive-row--has-cover` + `.sk-archive-thumb` 缩略图，无封面条目保持原单行样式；首页、领域快筛与分类/标签列表既有条件渲染保持不变。
  - **永久护栏**：`scripts/check.ps1` 断言正文页不含 `sk-article-cover`/`sk-cover-frame`，同时断言 `exampleSite` 首页/归档/分类列表含装裱封面，且 `real-site` 无封面归档页不含 `sk-archive-row--has-cover`。

### [2026-12-25] 支持自定义品牌 Logo 与 Favicon 配置
- **设计决策**：在 `header.html` 与 `layout.css` 支持可选 `params.logo` / `params.logo_dark`（相对路径走 `relURL` 兼容子路径部署），设置后替换朱砂方印并保留站名文字，未设置时维持默认朱砂方印；在 `head.html` 支持可选 `params.favicon`（自动识别 `.svg` / `.png`）、`params.favicon_ico` 与 `params.apple_touch_icon`，默认回退主题内置 `favicon.svg`。

### [2026-12-25] 一键返回顶部提升为全站能力
- **根因**：此前 `.sk-back-top`（`data-back-top`）仅置于 `single.html` 且绑定在 `toc.js` 的 `if (!article) return;` 之后，导致 `/posts/` 编年归档、分类、标签等长列表页没有返回顶部按钮。
- **修复**：将按钮移入全局壳 `layouts/_default/baseof.html`，样式迁至 `assets/css/layout.css`（桌面 `40×40` / 窄屏 `38×38`），滚动显隐（`>=360px`）与平滑/减动效置顶逻辑迁入 `assets/js/main.js` 的 `initBackToTop()`；同步清理 `single.html`、`toc.js` 与 `article.css` 重复代码。
- **永久护栏**：`scripts/check.ps1` 断言 `exampleSite` 与 `real-site` 的首页/归档/分类/标签均包含 `data-back-top`，且文章详情页严格只有 `1` 个（防重复）。

### [2026-12-25] 正式启用「一刀刻圆（Carved Disc）」矢量标志
- **设计决策**：经 `/baili-logo` 共识门禁与三方案横评后，选定方案一「一刀刻圆（`Carved Disc`，8 锚点纯圆负空间 `S` 通道，素笺 `#A83B30` / 松烟 `#C9564A`）」作为项目品牌标志。
- **资产落盘**：更新主题默认 `static/favicon.svg` 与多分辨率 `static/favicon.ico`；在 `exampleSite/static/images/` 配置演示站 `logo.svg`、`logo-dark.svg`、`apple-touch-icon.png` 并接入 `exampleSite/hugo.toml`；在 `.github/assets/` 归档开源展示全套 SVG/PNG/横幅并更新 `README.md` 顶部自适应 `<picture>` 展示位。
