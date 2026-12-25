# 开发任务看板（纵向切片）

> 状态图例：`[ ]` 待做 · `[~]` 进行中 · `[x]` 已完成（已附 Proof，可截图项优先附最终截图）· `[!]` 阻塞需人工
> 类型图例：`自动`（可由 `/baili-dodo` 连续推进）· `需确认`（必须停下来让人类拍板）

| ID | 状态 | 任务（端到端切片） | 类型 | 来源 | 依赖 | 验收 Proof 标准 |
| :--- | :---: | :--- | :---: | :---: | :---: | :--- |
| T1 | `[x]` | 搭建一键 `scripts/check.ps1` 门禁、`dev-real.ps1` 只读挂载脚本与最小可跑主题骨架（含 `exampleSite`） | 自动 | 立项 | 无 | `scripts/check.ps1` 退出码 0（`exampleSite` 4 篇与真实博客 255 篇非草稿全量构建 0 WARN/0 ERROR、`index.json` 与 JS 检查通过）；浏览器实测 `http://localhost:1313/` 首页与文章详情页渲染正常、控制台 0 报错 |
| T2 | `[x]` | 落地「宋刻」设计系统（素笺/松烟双境、思源宋体分片加载）+ 顶栏眉栏与宋刻书目首页（领域快筛、可选封面装裱、置顶与书目文录） | 需确认 | 立项 | T1 | 已拍板通过：`scripts/check.ps1` 全绿（0 WARN/0 ERROR、无转义实体、子路径校验通过）；桌面素笺/松烟+领域快筛、移动端 `390×844` 抽屉、`exampleSite` 封面装裱 4 组实拍截图（0 控制台报错） |
| T3 | `[x]` | 文章详情页排版精校、可选封面宋式装裱、右侧吸顶联动 TOC（窄屏抽屉）与顶部极细阅读进度线、上下篇导航 | 自动 | 立项 | T2 | `scripts/check.ps1` 全绿（0 WARN/0 ERROR）；实拍 4 组截图（桌面浅色联动 TOC `三、Loki 全部组件详解`/`14%`、深色底部 `· 完 ·`/3 篇相关文录/双栏上下篇/`100%`、移动端 `390×844` 零溢出折叠目录、`exampleSite` 装裱封面文章）0 控制台报错 |
| T4 | `[x]` | 技术阅读质感交互套件（素笺/松烟双境代码高亮 + 语言角标 + 一键复制反馈、400+ 行内图片宋式灯箱、按需 Mermaid/KaTeX） | 自动 | 立项 | T3 | `scripts/check.ps1` 全绿（8 个 JS 通过、正反向按需加载与 Mermaid 无双重转义断言通过）；4 组实拍（深色 Mermaid 重绘与复制、FSRS 3 公式零报错与 Python 高亮、32 图灯箱+普通页 0 外链、`exampleSite` Go/Bash/表格）0 控制台报错 |
| T5 | `[x]` | `Cmd/Ctrl+K` 瞬时全文检索弹层（270 篇实时高亮与键盘导览）+ 编年归档 / 分类专题 / 标签索引 / 关于页与 404 页 | 自动 | 立项 | T2 | `scripts/check.ps1` 全绿（9 个 JS 通过、双站编年/分类/标签/404/检索弹层与 255 篇 `index.json` 断言通过）；4 组实拍（`k8s dns` 高亮弹层+`ArrowDown`、深色 `文录编年` 年份跳转、双栏 `分类专题`、标签 `276→15` 筛选+独立「地图」页+宋刻 `404`）0 控制台报错 |
| T6 | `[x]` | 全站微动效与响应式/无障碍精雕（含 `prefers-reduced-motion`）+ 开源 `README.md` / `LICENSE` / 迁移配置指南收尾 | 需确认 | 立项 | T4, T5 | 已拍板通过：`scripts/check.ps1` 全绿（含 4 份开源文档、skip-link/canonical/og:title 断言）；修复移动端 `/categories/` 与 `/posts/` 横向溢出并完成 4 组跨站回归实拍（0 控制台报错） |
| T7 | `[x]` | 支持 B站 / YouTube 官方 `<iframe>` 粘贴自动规范化与 `bilibili` / `youtube` Shortcode（宋式 16:9 装裱容器，默认打开文章绝不自动播放） | 自动 | 插单 | T4 | `scripts/check.ps1` 全绿（`exampleSite/posts/video-embed-demo/` 4 个 `<iframe>` 均规范化、含 `autoplay=0`、无 `autoplay=1`、无 `allow="autoplay"`、无 `raw HTML omitted`）；浏览器实测 1440×900（`725×407`）与 390×844（`324×182`）均 16:9 零溢出，YouTube/B站 iframe 均 `autoplay=0` 且无 `googlevideo` 自动播放请求 |
| T8 | `[x]` | 封面仅显示在列表（首页头条、首页文录流、领域快筛、文录编年 `/posts/`、分类/标签列表），文章详情页不显示封面，无封面保持纯排版原样 | 自动 | 插单 | T2, T3, T5 | `scripts/check.ps1` 全绿（正文不含 `sk-article-cover`/`sk-cover-frame`；`exampleSite` 首页/归档/分类列表含装裱封面；`real-site` 无封面归档页保持原样）；浏览器实测首页（头条与 `video-embed-demo` 有图、其余 3 篇无图）、`/posts/`（桌面/移动零溢出有图与单行无图并存）、`songke-typography-specimen` 与 `video-embed-demo` 正文 0 封面元素 |

## 变更说明
- 后续中途新增任务统一追加到表格末尾（`来源` 填 `插单`），保留原有编号不重排。
- **2026-12-25 阶段收尾（v0.1.0）**：`T1`–`T6` 共 6 项切片全部 `[x]` 完成，遗留项：无。
