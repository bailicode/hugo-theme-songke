$ErrorActionPreference = "Stop"

$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$TmpRoot = Join-Path $RepoRoot ".tmp-check"
$ExampleDest = Join-Path $TmpRoot "example"
$RealDest = Join-Path $TmpRoot "real"
$RealPosts = Join-Path $RepoRoot "..\bailicode.github.io\content\posts"

function Assert-FileExists {
  param([string]$Path, [string]$Label)
  if (-not (Test-Path $Path)) {
    throw "Missing expected output ($Label): $Path"
  }
}

function Assert-HtmlContains {
  param([string]$Path, [string[]]$Tokens, [string]$Label)
  Assert-FileExists -Path $Path -Label $Label
  $html = Get-Content $Path -Raw -Encoding UTF8
  foreach ($tok in $Tokens) {
    if ($html -notmatch [regex]::Escape($tok)) {
      throw "$Label missing expected marker: $tok"
    }
  }
}

function Assert-HtmlNotContains {
  param([string]$Path, [string[]]$Tokens, [string]$Label)
  Assert-FileExists -Path $Path -Label $Label
  $html = Get-Content $Path -Raw -Encoding UTF8
  foreach ($tok in $Tokens) {
    if ($html -match [regex]::Escape($tok)) {
      throw "$Label contains unexpected marker: $tok"
    }
  }
}

function Assert-CleanHugoOutput {
  param([string[]]$Lines, [int]$ExitCode, [string]$Label)
  if ($ExitCode -ne 0) {
    $Lines | ForEach-Object { Write-Host $_ -ForegroundColor Red }
    throw "Hugo build failed for $Label (exit code $ExitCode)"
  }
  $issues = $Lines | Where-Object { $_ -match '(^|\s)(WARN|ERROR)(\s|:)' }
  if ($issues) {
    $issues | ForEach-Object { Write-Host $_ -ForegroundColor Yellow }
    throw "Hugo build emitted WARN/ERROR for $Label"
  }
}

function Assert-SearchIndex {
  param([string]$JsonPath, [int]$MinCount, [string]$Label)
  Assert-FileExists -Path $JsonPath -Label "$Label index.json"
  $raw = Get-Content $JsonPath -Raw -Encoding UTF8
  $items = $raw | ConvertFrom-Json
  if ($null -eq $items) {
    throw "$Label index.json parsed to null"
  }
  $list = @($items)
  if ($list.Count -lt $MinCount) {
    throw "$Label index.json has $($list.Count) items, expected at least $MinCount"
  }
  $bad = $list | Where-Object {
    [string]::IsNullOrWhiteSpace($_.title) -or
    [string]::IsNullOrWhiteSpace($_.permalink) -or
    $null -eq $_.readingTime -or
    [int]$_.readingTime -lt 0 -or
    $null -eq $_.PSObject.Properties['categories']
  }
  if ($bad) {
    throw "$Label index.json contains $($bad.Count) entries failing schema (title/permalink/readingTime/categories)"
  }
  $escaped = $list | Where-Object { $_.summary -match '&amp;#|&#34;|&#39;' }
  if ($escaped) {
    throw "$Label index.json contains $($escaped.Count) entries with unescaped HTML entities in summary (e.g. $($escaped[0].title))"
  }
  Write-Host "  OK: $Label index.json ($($list.Count) entries, schema valid)" -ForegroundColor DarkGreen
}

function Assert-TocClean {
  param([string]$RootDir, [string]$Label)
  $bad = @()
  $pages = Get-ChildItem $RootDir -Recurse -Filter "index.html" -ErrorAction SilentlyContinue
  foreach ($p in $pages) {
    $raw = Get-Content $p.FullName -Raw -Encoding UTF8
    $tocs = [regex]::Matches($raw, '<nav id="?TableOfContents"?>.*?</nav>', [System.Text.RegularExpressions.RegexOptions]::Singleline)
    foreach ($m in $tocs) {
      $val = $m.Value
      if ($val -match '<(?:img|picture|figure|svg|video|audio|iframe)\b' -or $val -match '<a\b[^>]*>\s*</a>') {
        $bad += $p.FullName
        break
      }
    }
  }
  if ($bad.Count -gt 0) {
    throw "$Label TOC contains embedded media or empty links in $($bad.Count) page(s): $($bad -join ', ')"
  }
  Write-Host "  OK: $Label TOC clean across $($pages.Count) page(s)" -ForegroundColor DarkGreen
}

function Assert-VideoEmbedsClean {
  param([string]$Path, [int]$ExpectedCount, [string]$Label)
  Assert-FileExists -Path $Path -Label $Label
  $html = Get-Content $Path -Raw -Encoding UTF8
  if ($html -match '<!-- raw HTML omitted -->') {
    throw "$Label contains raw HTML omitted comment (ensure markup.goldmark.renderer.unsafe = true)"
  }
  $iframes = [regex]::Matches($html, '<iframe\b[^>]*>', [System.Text.RegularExpressions.RegexOptions]::Singleline)
  if ($iframes.Count -lt $ExpectedCount) {
    throw "$Label has $($iframes.Count) iframe(s), expected at least $ExpectedCount"
  }
  foreach ($m in $iframes) {
    $tag = $m.Value
    if ($tag -notmatch 'sk-video-iframe') {
      throw "$Label contains un-normalized iframe: $tag"
    }
    if ($tag -notmatch 'autoplay=0') {
      throw "$Label iframe missing autoplay=0 in src: $tag"
    }
    if ($tag -match 'autoplay=1') {
      throw "$Label iframe still contains autoplay=1: $tag"
    }
    $allowMatch = [regex]::Match($tag, 'allow=(?:"([^"]*)"|''([^'']*)''|([^\s>]+))')
    if ($allowMatch.Success) {
      $allowVal = $allowMatch.Groups[1].Value + $allowMatch.Groups[2].Value + $allowMatch.Groups[3].Value
      if ($allowVal -match '\bautoplay\b') {
        throw "$Label iframe allow attribute still permits autoplay: $allowVal"
      }
    }
  }
  Write-Host "  OK: $Label ($($iframes.Count) video iframe(s), autoplay disabled)" -ForegroundColor DarkGreen
}

Push-Location $RepoRoot
try {
  if (Test-Path $TmpRoot) {
    Remove-Item -Recurse -Force $TmpRoot
  }
  New-Item -ItemType Directory -Force -Path $TmpRoot | Out-Null

  # [1/4] Static compatibility checks (Hugo 0.114.0 standard / zero-Sass)
  Write-Host "==> [1/4] Static compatibility checks" -ForegroundColor Cyan
  $sassFiles = Get-ChildItem (Join-Path $RepoRoot "assets") -Recurse -File -Include *.scss, *.sass -ErrorAction SilentlyContinue
  if ($sassFiles) {
    throw "Forbidden Sass files found under assets/: $($sassFiles.FullName -join ', ')"
  }
  $toCssHits = Get-ChildItem (Join-Path $RepoRoot "layouts") -Recurse -File -ErrorAction SilentlyContinue |
    Select-String -Pattern 'toCSS|resources\.ToCSS'
  if ($toCssHits) {
    throw "Forbidden toCSS usage found in layouts/: $($toCssHits.Path -join ', ')"
  }
  $pagerSizeHits = Get-ChildItem $RepoRoot -Recurse -File -Include *.toml -ErrorAction SilentlyContinue |
    Where-Object { $_.FullName -notlike "*\.tmp-check\*" } |
    Select-String -Pattern '\bpagerSize\b'
  if ($pagerSizeHits) {
    throw "Incompatible pagination.pagerSize found (use top-level paginate for Hugo 0.114+): $($pagerSizeHits.Path -join ', ')"
  }
  Write-Host "  OK: zero Sass, zero toCSS, Hugo 0.114+ config compatible" -ForegroundColor DarkGreen
  foreach ($doc in @("theme.toml", "README.md", "LICENSE", "CHANGELOG.md")) {
    $docPath = Join-Path $RepoRoot $doc
    Assert-FileExists -Path $docPath -Label $doc
    if ((Get-Item $docPath).Length -le 0) {
      throw "Release file is empty: $doc"
    }
  }
  Write-Host "  OK: release docs present (theme.toml, README.md, LICENSE, CHANGELOG.md)" -ForegroundColor DarkGreen

  # [2/4] JS syntax check
  Write-Host "==> [2/4] JS syntax check" -ForegroundColor Cyan
  $jsFiles = @()
  foreach ($dir in @("assets", "static")) {
    $fullDir = Join-Path $RepoRoot $dir
    if (Test-Path $fullDir) {
      $jsFiles += Get-ChildItem $fullDir -Recurse -File -Filter *.js -ErrorAction SilentlyContinue
    }
  }
  foreach ($jf in $jsFiles) {
    $out = & node --check $jf.FullName 2>&1
    if ($LASTEXITCODE -ne 0) {
      $out | ForEach-Object { Write-Host $_ -ForegroundColor Red }
      throw "JS syntax check failed: $($jf.FullName)"
    }
  }
  Write-Host "  OK: checked $($jsFiles.Count) JS file(s)" -ForegroundColor DarkGreen

  # [3/4] Build & assert exampleSite
  Write-Host "==> [3/4] Build & assert exampleSite" -ForegroundColor Cyan
  $exOut = & hugo --source exampleSite --destination $ExampleDest --gc --minify 2>&1 | ForEach-Object { "$_" }
  Assert-CleanHugoOutput -Lines $exOut -ExitCode $LASTEXITCODE -Label "exampleSite"
  foreach ($rel in @("index.html", "index.xml", "index.json", "404.html", "posts/index.html", "categories/index.html", "tags/index.html")) {
    Assert-FileExists -Path (Join-Path $ExampleDest $rel) -Label "exampleSite/$rel"
  }
  $exCss = Get-ChildItem (Join-Path $ExampleDest "css") -Filter "songke*.css" -ErrorAction SilentlyContinue
  $exJs = Get-ChildItem (Join-Path $ExampleDest "js") -Filter "songke*.js" -ErrorAction SilentlyContinue
  if (-not $exCss) { throw "Missing fingerprinted songke*.css bundle in exampleSite output" }
  if (-not $exJs) { throw "Missing fingerprinted songke*.js bundle in exampleSite output" }
  Assert-HtmlContains -Path (Join-Path $ExampleDest "index.html") -Label "exampleSite/index.html" -Tokens @(
    "songke-theme",
    "data-theme-toggle",
    "data-domain-bar",
    "sk-catalogue",
    "sk-cover-frame",
    "sk-catalogue-item--has-cover",
    "/hugo-theme-songke/images/demo-cover.svg",
    "/hugo-theme-songke/posts/",
    "data-search-modal",
    "data-search-input",
    "sk-skip-link",
    "rel=canonical",
    "og:title",
    "data-back-top"
  )
  Assert-HtmlContains -Path (Join-Path $ExampleDest "posts/index.html") -Label "exampleSite archive" -Tokens @(
    "sk-archive-year",
    "sk-year-nav",
    "sk-archive-row--has-cover",
    "sk-archive-thumb",
    "/hugo-theme-songke/images/demo-cover.svg",
    "data-back-top"
  )
  $exCatPages = Get-ChildItem (Join-Path $ExampleDest "categories") -Recurse -Filter "index.html" -ErrorAction SilentlyContinue
  $exCatWithCover = $exCatPages | Where-Object { (Get-Content $_.FullName -Raw -Encoding UTF8) -match 'sk-cover-frame' }
  if (-not $exCatWithCover) {
    throw "No exampleSite category list page rendered sk-cover-frame for covered posts"
  }
  $exIndexHtml = Get-Content (Join-Path $ExampleDest "index.html") -Raw -Encoding UTF8
  if ($exIndexHtml -notmatch 'class=sk-catalogue-item[\s>]' -and $exIndexHtml -notmatch 'class="sk-catalogue-item"') {
    throw "exampleSite/index.html missing uncovered catalogue item class sk-catalogue-item"
  }
  Assert-HtmlContains -Path (Join-Path $ExampleDest "categories/index.html") -Label "exampleSite categories" -Tokens @(
    "sk-category-grid",
    "data-back-top"
  )
  Assert-HtmlContains -Path (Join-Path $ExampleDest "tags/index.html") -Label "exampleSite tags" -Tokens @(
    "data-tag-filter",
    "data-back-top"
  )
  Assert-HtmlContains -Path (Join-Path $ExampleDest "404.html") -Label "exampleSite 404" -Tokens @(
    "sk-404",
    "data-search-trigger"
  )
  Assert-FileExists -Path (Join-Path $ExampleDest "about/index.html") -Label "exampleSite about"
  $exHtmlRaw = Get-Content (Join-Path $ExampleDest "index.html") -Raw -Encoding UTF8
  if ($exHtmlRaw -match '/hugo-theme-songke/hugo-theme-songke/') {
    throw "exampleSite/index.html contains duplicated subpath prefix /hugo-theme-songke/hugo-theme-songke/"
  }
  Assert-SearchIndex -JsonPath (Join-Path $ExampleDest "index.json") -MinCount 5 -Label "exampleSite"
  Assert-HtmlContains -Path (Join-Path $ExampleDest "posts/songke-typography-specimen/index.html") -Label "exampleSite article" -Tokens @(
    "data-reading-progress",
    "data-toc-nav",
    "sk-article-layout--with-toc",
    "sk-heading-anchor",
    "chroma"
  )
  $exArticleRaw = Get-Content (Join-Path $ExampleDest "posts/songke-typography-specimen/index.html") -Raw -Encoding UTF8
  $exBackTopCount = ([regex]::Matches($exArticleRaw, 'data-back-top')).Count
  if ($exBackTopCount -ne 1) {
    throw "exampleSite article expected exactly 1 data-back-top, got $exBackTopCount"
  }
  Assert-HtmlNotContains -Path (Join-Path $ExampleDest "posts/songke-typography-specimen/index.html") -Label "exampleSite article coverless" -Tokens @(
    "sk-article-cover",
    "sk-cover-frame"
  )
  Assert-HtmlContains -Path (Join-Path $ExampleDest "posts/video-embed-demo/index.html") -Label "exampleSite video demo" -Tokens @(
    "sk-video--bilibili",
    "sk-video--youtube",
    "sk-video-iframe",
    "https://player.bilibili.com/player.html",
    "https://www.youtube.com/embed/dQw4w9WgXcQ",
    "autoplay=0"
  )
  Assert-HtmlNotContains -Path (Join-Path $ExampleDest "posts/video-embed-demo/index.html") -Label "exampleSite video demo" -Tokens @(
    "sk-article-cover",
    "sk-cover-frame",
    "mermaid.min.js",
    "katex.min.js"
  )
  Assert-VideoEmbedsClean -Path (Join-Path $ExampleDest "posts/video-embed-demo/index.html") -ExpectedCount 4 -Label "exampleSite video demo"
  Assert-HtmlNotContains -Path (Join-Path $ExampleDest "posts/songke-typography-specimen/index.html") -Label "exampleSite normal article" -Tokens @(
    "mermaid.min.js",
    "katex.min.js"
  )
  Assert-HtmlContains -Path (Join-Path $ExampleDest "posts/k8s-scheduler-notes/index.html") -Label "exampleSite mermaid article" -Tokens @(
    "data-mermaid",
    "mermaid.min.js"
  )
  Assert-HtmlNotContains -Path (Join-Path $ExampleDest "posts/k8s-scheduler-notes/index.html") -Label "exampleSite mermaid article" -Tokens @(
    "katex.min.js"
  )
  Assert-HtmlContains -Path (Join-Path $ExampleDest "posts/complexity-and-math/index.html") -Label "exampleSite math article" -Tokens @(
    "katex.min.js",
    "katex.min.css"
  )
  Assert-HtmlNotContains -Path (Join-Path $ExampleDest "posts/complexity-and-math/index.html") -Label "exampleSite math article" -Tokens @(
    "mermaid.min.js"
  )
  Assert-TocClean -RootDir $ExampleDest -Label "exampleSite"
  Write-Host "  OK: exampleSite build clean ($($exCss[0].Name), $($exJs[0].Name))" -ForegroundColor DarkGreen

  # [4/4] Build & assert real 270-post blog (read-only)
  Write-Host "==> [4/4] Build & assert real blog (read-only mount)" -ForegroundColor Cyan
  if (Test-Path $RealPosts) {
    $realOut = & hugo --config scripts/real-site.toml --destination $RealDest --gc --minify 2>&1 | ForEach-Object { "$_" }
    Assert-CleanHugoOutput -Lines $realOut -ExitCode $LASTEXITCODE -Label "real-site"
    foreach ($rel in @("index.html", "index.xml", "index.json", "posts/index.html", "categories/index.html", "tags/index.html")) {
      Assert-FileExists -Path (Join-Path $RealDest $rel) -Label "real-site/$rel"
    }
    $realJs = Get-ChildItem (Join-Path $RealDest "js") -Filter "songke*.js" -ErrorAction SilentlyContinue
    if (-not $realJs) { throw "Missing fingerprinted songke*.js bundle in real-site output" }
    Assert-HtmlContains -Path (Join-Path $RealDest "index.html") -Label "real-site/index.html" -Tokens @(
      "songke-theme",
      "data-theme-toggle",
      "data-domain-bar",
      "sk-catalogue",
      "data-search-modal",
      "data-search-input",
      "sk-skip-link",
      "rel=canonical",
      "og:title",
      "data-back-top"
    )
    Assert-HtmlContains -Path (Join-Path $RealDest "posts/index.html") -Label "real-site archive" -Tokens @(
      "sk-archive-year",
      "sk-year-nav",
      "year-2026",
      "year-2020",
      "data-back-top"
    )
    Assert-HtmlContains -Path (Join-Path $RealDest "categories/index.html") -Label "real-site categories" -Tokens @(
      "sk-category-grid",
      "data-back-top"
    )
    Assert-HtmlContains -Path (Join-Path $RealDest "tags/index.html") -Label "real-site tags" -Tokens @(
      "data-tag-filter",
      "data-back-top"
    )
    Assert-HtmlContains -Path (Join-Path $RealDest "404.html") -Label "real-site 404" -Tokens @(
      "sk-404",
      "data-search-trigger"
    )
    Assert-FileExists -Path (Join-Path $RealDest "about/about/index.html") -Label "real-site about"
    Assert-SearchIndex -JsonPath (Join-Path $RealDest "index.json") -MinCount 250 -Label "real-site"
    Assert-HtmlContains -Path (Join-Path $RealDest "grafana-loki-complete-guide/index.html") -Label "real-site loki article" -Tokens @(
      "data-reading-progress",
      "data-toc-nav",
      "sk-article-layout--with-toc",
      "sk-heading-anchor",
      "sk-related",
      "sk-post-nav",
      "chroma"
    )
    $realArticleRaw = Get-Content (Join-Path $RealDest "grafana-loki-complete-guide/index.html") -Raw -Encoding UTF8
    $realBackTopCount = ([regex]::Matches($realArticleRaw, 'data-back-top')).Count
    if ($realBackTopCount -ne 1) {
      throw "real-site loki article expected exactly 1 data-back-top, got $realBackTopCount"
    }
    Assert-HtmlNotContains -Path (Join-Path $RealDest "posts/index.html") -Label "real-site archive uncovered" -Tokens @(
      "sk-archive-row--has-cover"
    )
    Assert-HtmlNotContains -Path (Join-Path $RealDest "grafana-loki-complete-guide/index.html") -Label "real-site loki article" -Tokens @(
      "mermaid.min.js",
      "katex.min.js",
      "sk-article-cover"
    )
    Assert-HtmlContains -Path (Join-Path $RealDest "colab-llama-cpp-tunnel/index.html") -Label "real-site colab article" -Tokens @(
      "loading=lazy",
      "data-lightbox-img",
      "star.png",
      "tihu.png",
      "data-toc-nav",
      "1.1. 整体思路"
    )
    Assert-HtmlNotContains -Path (Join-Path $RealDest "colab-llama-cpp-tunnel/index.html") -Label "real-site colab article" -Tokens @(
      "mermaid.min.js",
      "katex.min.js"
    )
    Assert-HtmlContains -Path (Join-Path $RealDest "dlna-casting-to-xiaomi-speaker/index.html") -Label "real-site dlna mermaid article" -Tokens @(
      "data-mermaid",
      "mermaid.min.js"
    )
    Assert-HtmlNotContains -Path (Join-Path $RealDest "dlna-casting-to-xiaomi-speaker/index.html") -Label "real-site dlna mermaid article" -Tokens @(
      "katex.min.js",
      "&amp;#34;",
      "--&amp;gt;"
    )
    Assert-HtmlContains -Path (Join-Path $RealDest "fsrs-algorithm/index.html") -Label "real-site fsrs math article" -Tokens @(
      "katex.min.js",
      "katex.min.css"
    )
    Assert-HtmlNotContains -Path (Join-Path $RealDest "fsrs-algorithm/index.html") -Label "real-site fsrs math article" -Tokens @(
      "mermaid.min.js"
    )
    Assert-TocClean -RootDir $RealDest -Label "real-site"
    Write-Host "  OK: real blog build clean" -ForegroundColor DarkGreen
  } else {
    Write-Host "  SKIP: real blog not found at $RealPosts" -ForegroundColor Yellow
  }

  Write-Host "ALL CHECKS PASSED" -ForegroundColor Green
} finally {
  if (Test-Path $TmpRoot) {
    Remove-Item -Recurse -Force $TmpRoot -ErrorAction SilentlyContinue
  }
  Pop-Location
}
