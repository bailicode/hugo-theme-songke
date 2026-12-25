<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/readme-banner-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./.github/assets/readme-banner-light.png">
    <img alt="宋刻 · SongKe" src="./.github/assets/readme-banner-dark.png" width="100%">
  </picture>
</p>

<p align="center">
  <a href="https://bailicode.github.io/hugo-theme-songke/">在线演示</a>
</p>

`hugo-theme-songke` 是一款面向技术博主与开源社区的东方宋式美学 Hugo 主题。它不堆砌仿古贴图，而是以**第一性原理的极致长文与代码阅读体验**为骨、以**宋刻本的秩序、克制留白与器物比例**为韵——兼容 **Hugo 标准版 `v0.114.0+`（零 Sass / 零 Extended 依赖）** 与纯原生 ES JavaScript。

---

## 核心特性

- **素笺 / 松烟双境**：温润宣纸浅色（`#F6F3EC`）与炭黑夜读（`#171817`），汝窑天青交互色与极克制的朱砂方印；`<head>` 内联同步脚本防首屏闪白。
- **思源宋体分片加载**：标题采用 `Noto Serif SC` 动态分片（默认国内可用 `fonts.googleapis.cn`），正文清爽无衬线，代码 `JetBrains Mono` 等宽；支持 `cdn` / `self` / `system` 一键切换。
- **宋刻书目首页**：`子母栏` 双细线题记与动态年份统计、置顶/新刻头条（支持 `cover`/`image` 宋式双层衬框装裱，无图时纯排版亦完整）、基于 `/index.json` 的全量领域快筛、表格数字日期轴文录流与卷次分页。
- **列表封面与静默视频嵌入**：`cover`/`image` 仅在列表视图（首页头条、文录流、领域快筛、编年归档 `/posts/`、分类/标签列表）展示并作为社交 `og:image`，文章正文不显示封面、无封面保持原样；内置 B站 / YouTube 官方 `<iframe>` 自动规范化与 `bilibili` / `youtube` 短代码，16:9 宋式装裱容器，打开页面默认绝不自动播放。
- **精校技术长文阅读**：桌面 `>=1120px` 自动启用 `740px + 220px` 右侧吸顶联动目录（含中文锚点解码与百分比进度），窄屏折叠为目录抽屉；顶部 2px 阅读进度丝线、悬停小节锚点、宽表格自动滚动包裹、相关文录与双栏上下篇卡片。
- **双境代码高亮与交互套件**：Chroma `noClasses = false` 矿物墨色/端砚夜光双套色板，切换明暗零刷新生效；自动注入语言角标与一键复制反馈；行内图宋式灯箱支持缩放、标题、计数与键盘导览。
- **零浪费按需 Mermaid / KaTeX**：仅含 `mermaid` 或公式块（剥离围栏代码块后检测）的文章才加载对应 CDN；Mermaid 随日夜切换自动重绘矢量色板，KaTeX 自动兼容 Goldmark 展示公式。
- **瞬时全文检索与全套内页**：全局 `Cmd/Ctrl+K` / `/` 检索弹层与 `/search/` 内联页（多关键词加权排序、安全 DOM `<mark>` 高亮、键盘上下键导览）；编年归档（`/posts/`）、双栏分类专题（`/categories/`）、实时筛选标签索引（`/tags/`）、独立页分流与朱砂「阙」印 `404` 页。
- **无障碍、SEO 与打印优化**：跳过导航直达正文（`跳至正文`）、`prefers-reduced-motion` 全站适配、极细自定义滚动条、Canonical / Open Graph / Twitter Card 标签与精简打印样式。

---

## 快速开始

### 1. 安装主题

```bash
git submodule add https://github.com/bailicode/hugo-theme-songke.git themes/hugo-theme-songke
```

### 2. 推荐最小配置（`hugo.toml`）

```toml
baseURL = "https://example.com/"
languageCode = "zh-CN"
title = "我的技术志"
theme = "hugo-theme-songke"
hasCJKLanguage = true
paginate = 12 # 兼容 Hugo v0.114+ 标准版

[outputs]
  home = ["HTML", "RSS", "JSON"] # JSON 用于领域快筛与 Cmd/Ctrl+K 全文检索

[taxonomies]
  categories = "categories"
  tags = "tags"
  series = "series"

[menu]
  [[menu.main]]
    name = "主页"
    url = "/"
    weight = 10
  [[menu.main]]
    name = "文录"
    url = "/posts/"
    weight = 20
  [[menu.main]]
    name = "分类"
    url = "/categories/"
    weight = 30
  [[menu.main]]
    name = "标签"
    url = "/tags/"
    weight = 40

[params]
  brand = "宋刻"
  seal = "宋"
  subtitle = "格物致知，器以载道。"
  author = "百里"
  defaultTheme = "light" # "light" | "dark" | "auto"
  mainSections = ["posts"]
  github = "https://github.com/bailicode"

[params.fonts]
  mode = "cdn" # "cdn" | "self" | "system"
  url = "https://fonts.googleapis.cn/css2?family=JetBrains+Mono:wght@400;500&family=Noto+Serif+SC:wght@500;600;700&display=swap"

[markup]
  [markup.goldmark]
    [markup.goldmark.renderer]
      unsafe = true # 允许在 Markdown 中直接粘贴 B站/YouTube 官方 iframe 代码
  [markup.tableOfContents]
    startLevel = 2
    endLevel = 3
    ordered = false
  [markup.highlight]
    noClasses = false
    codeFences = true
    guessSyntax = true
    lineNos = false
    tabWidth = 4

[related]
  includeNewer = true
  threshold = 60
  toLower = true
  [[related.indices]]
    name = "tags"
    weight = 80
  [[related.indices]]
    name = "categories"
    weight = 60
  [[related.indices]]
    name = "date"
    weight = 10
```

### 3. 运行开源演示站

```bash
hugo server --source exampleSite --disableFastRender
```

> 若 `baseURL` 带有子路径（如 `https://user.github.io/hugo-theme-songke/`），演示站预览地址为 `http://localhost:1313/hugo-theme-songke/`。

---

## 配置与 Frontmatter 参考

### 站点参数（`[params]`）

| 参数 | 默认值 | 说明 |
| :--- | :--- | :--- |
| `brand` | `.Site.Title` | 顶栏与首页标题文字 |
| `seal` | `brand` 首字 | 顶栏朱砂方印内文字（未配置 `logo` 时展示） |
| `logo` | `""` | 可选顶栏自定义 Logo 图片路径或外链；设置后替换朱砂方印，保留站名文字 |
| `logo_dark` | `""` | 可选松烟暗境专用 Logo，配合 `logo` 自动随明暗境切换 |
| `favicon` | `"favicon.svg"` | 站点 Favicon 路径或外链（自动识别 `.svg` / `.png`） |
| `favicon_ico` | `""` | 可选兼容老浏览器的 `favicon.ico` 备用图标 |
| `apple_touch_icon` | `""` | 可选 Apple Touch Icon（如 `/images/apple-touch-icon.png`） |
| `subtitle` | `""` | 首页与默认 Meta 描述 |
| `author` | `""` | 文章落款与页脚版权作者 |
| `defaultTheme` | `"light"` | 默认明暗境：`light`（素笺）/ `dark`（松烟）/ `auto`（跟随系统） |
| `mainSections` | `["posts"]` | 参与首页书目、检索索引、相关文录与上下篇导航的内容目录 |
| `og_image` | `""` | 站点默认社交分享图 |
| `github` | `""` | 页脚 GitHub 链接（留空则隐藏） |
| `fonts.mode` | `"cdn"` | 字体模式：`cdn`（动态分片）/ `self`（自托管 CSS）/ `system`（纯系统字体） |
| `fonts.url` | Google Fonts CN | `cdn` 或 `self` 模式下的 CSS 地址 |
| `cdn.mermaid` | jsDelivr Mermaid 10 | 可选覆盖按需 Mermaid CDN 地址 |
| `cdn.katexCSS` / `katexJS` / `katexAutoRender` | jsDelivr KaTeX 0.16.11 | 可选覆盖按需 KaTeX CDN 地址 |

### 文章 Frontmatter

| 字段 | 类型 | 说明 |
| :--- | :--- | :--- |
| `title` / `date` / `lastmod` | 标准 | 文章标题、发布时间与修订时间 |
| `categories` / `tags` | 数组 | 领域分类与标签 |
| `description` | 字符串 | 文章导语与摘要（未填时自动提取干净纯文本正文） |
| `cover`（或 `image`） | 字符串 | 可选封面图路径或外链；仅在列表页展示并作为 `og:image`，正文页不显示，无图保持纯排版原样 |
| `featured` | 布尔 | 设为 `true` 时在首页头条以朱砂「精选」印置顶展示 |
| `toc` | 布尔 | 设为 `false` 可单篇关闭目录 |
| `math` / `mathjax` | 布尔 | 可显式强制开启 KaTeX（常规 `$$...$$`、`\[`、`\(` 会自动按需识别） |

---

## 嵌入 B站 / YouTube 视频

SongKe 支持**直接粘贴平台官方 `<iframe>` 代码**与 **Shortcode** 两种方式，统一渲染为 16:9 响应式宋式装裱容器，并自动强制 `autoplay=0` 且移除 `allow` 中的 `autoplay` 权限——**打开文章默认绝不自动播放**。

### 方式 1：直接粘贴官方 `<iframe>` 代码

在 `hugo.toml` 开启 `[markup.goldmark.renderer] unsafe = true` 后，可直接粘贴 B站「分享 → 嵌入代码」或 YouTube「Share → Embed」代码：

```html
<!-- B站 -->
<iframe src="//player.bilibili.com/player.html?isOutside=true&bvid=BV1m19WB7EVb&p=1" scrolling="no" border="0" frameborder="no" framespacing="0" allowfullscreen="true"></iframe>

<!-- YouTube -->
<iframe width="560" height="315" src="https://www.youtube.com/embed/dQw4w9WgXcQ" title="YouTube video player" frameborder="0" allowfullscreen></iframe>
```

### 方式 2：使用 Shortcode（无需开启 `unsafe = true`）

```markdown
{{< bilibili BV1m19WB7EVb >}}
{{< bilibili bvid="BV1m19WB7EVb" p="2" caption="分 P 视频说明" >}}

{{< youtube dQw4w9WgXcQ >}}
{{< youtube id="dQw4w9WgXcQ" start="30" title="演示视频" caption="从 30 秒开始" >}}
```

---

## 从旧主题迁移指南（如 `bailicode.github.io`）

1. **拉入主题**：将本仓库加入 `themes/hugo-theme-songke`，把 `hugo.toml` 中 `theme` 改为 `"hugo-theme-songke"`。
2. **保留 `outputs`**：确保 `[outputs] home = ["HTML", "RSS", "JSON"]`，否则首页领域快筛与 `Cmd/Ctrl+K` 检索无索引数据。
3. **开启高亮类**：在 `[markup.highlight]` 写入 `noClasses = false`，以启用素笺/松烟双境矿物色语法高亮。
4. **配置 `[related]`**：按上文示例索引 `tags` / `categories` / `date`，让文末「相关文录」准确推荐技术文章。
5. **过滤编辑器元数据**：若文章目录与 Obsidian 共用，建议添加：
   ```toml
   ignoreFiles = ['\.obsidian', '\.base$', '\.gitignore$']
   ```
6. **避开重复菜单**：若某个独立页面（如 `content/about/about.md`）自带 `menu: "main"`，请勿在 `hugo.toml` 中重复配置相同链接。
7. **历史字段兼容**：老文章中的 `comment`、`reward`、`music`、`music_id`、`music_auto` 字段会被安全忽略，零报错、零污染。
8. **CI 兼容**：标准版 Hugo `v0.114.0`（`extended: false`）直接可用，无需安装 Dart Sass。
9. **视频粘贴**：如需在 Markdown 正文中直接粘贴 B站/YouTube 官方 `<iframe>` 代码，请开启 `[markup.goldmark.renderer] unsafe = true`；或直接使用 `bilibili` / `youtube` 短代码。

---

## 本地开发与自动化门禁

本仓库采用 `strict` 工程护栏，支持只读挂载本地真实博客目录进行零拷贝联调：

```powershell
# 一键门禁（零 Sass 兼容 + JS 语法 + exampleSite & 真实博客全量构建 + 断言）
pwsh -NoProfile -ExecutionPolicy Bypass -File scripts/check.ps1

# 只读挂载同级 ../bailicode.github.io/content 本地预览（可加 -IncludeDrafts 含草稿）
pwsh -NoProfile -ExecutionPolicy Bypass -File scripts/dev-real.ps1
```

---

## v1 明确不做（Out of Scope）

为保持纯粹的阅读体验与零构建负担，v1 不内置：
- 评论系统（Giscus / Waline 等）
- 赞赏弹窗与打赏二维码组件
- 外链音乐播放器（如老式网易云挂件）
- 花哨浮动挂件与复杂第三方统计弹窗
- 依赖 Hugo Extended / Dart Sass / Node 打包框架的构建链

---

## License

[MIT](./LICENSE) © 2026 bailicode
