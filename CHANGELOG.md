# Changelog

All notable changes to **SongKe (`hugo-theme-songke`)** will be documented in this file.

## [0.1.0-beta] - 2026-12-25

Initial public release — zero-Sass, Hugo `v0.114.0+` standard edition compatible.

### Added
- **Song-dynasty dual-theme design system**: `素笺` (warm xuan-paper light `#F6F3EC`) and `松烟` (soft charcoal dark `#171817`), celadon interactive accents, vermilion woodblock seal, and synchronous `<head>` no-flash theme initialization.
- **Configurable typography**: dynamic subsetting CDN loading for `Noto Serif SC` + `JetBrains Mono` (`cdn` / `self` / `system` modes).
- **SongKe catalogue homepage**: `子母栏` double-hairline editorial hero with dynamic year span and counts, lead spotlight (`精选` / `新刻`) with optional Song-mounted cover frame (`cover` / `image`) and uncompromised typographic fallback, instant client-side domain filter bar backed by `/index.json`, tabular date-rail catalogue, and folio pagination.
- **Long-form reading experience**: dual-column wide shell with sticky right TOC (scrollspy + reading percentage, full Chinese URL-encoded anchor decoding), narrow-screen collapsible TOC drawer, GPU-composited top reading progress hairline, heading anchor links, lazy-loaded inline images, auto-wrapped scrollable tables, `相关文录`, two-column `上下篇导航`, and back-to-top button.
- **Technical reading interaction suite**: dual-theme Chroma syntax highlighting (`noClasses = false`) with language header and one-click copy feedback, Song-framed image lightbox (zoom, caption, counter, keyboard navigation), and strict zero-waste on-demand **Mermaid v10** (auto re-renders on theme toggle) and **KaTeX v0.16** (with Goldmark display-math cleanup).
- **Search, archive, taxonomy & standalone pages**: global `Cmd/Ctrl+K` & `/` instant search modal plus inline `/search/` page with multi-keyword scoring and safe DOM `<mark>` highlighting, chronological year archive (`/posts/`) with year jump strip, two-column category directory (`/categories/`), live-filtered tiered tag index (`/tags/`), standalone page separation (`about`), and Song `404` page with `阙` seal.
- **Accessibility, SEO & print**: skip-to-content link, `prefers-reduced-motion` support, slim custom scrollbars, canonical + Open Graph + Twitter Card meta tags, and clean `@media print` stylesheet.
- **Strict verification tooling**: `scripts/check.ps1` (zero-Sass/Hugo 0.114+ checks, `node --check`, `exampleSite` + read-only real-blog build & HTML/JSON assertions) and `scripts/dev-real.ps1`.
