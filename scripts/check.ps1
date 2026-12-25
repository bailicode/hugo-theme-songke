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
    "/hugo-theme-songke/images/demo-cover.svg",
    "/hugo-theme-songke/posts/",
    "data-search-modal",
    "data-search-input",
    "sk-skip-link",
    "rel=canonical",
    "og:title"
  )
  Assert-HtmlContains -Path (Join-Path $ExampleDest "posts/index.html") -Label "exampleSite archive" -Tokens @(
    "sk-archive-year",
    "sk-year-nav"
  )
  Assert-HtmlContains -Path (Join-Path $ExampleDest "categories/index.html") -Label "exampleSite categories" -Tokens @(
    "sk-category-grid"
  )
  Assert-HtmlContains -Path (Join-Path $ExampleDest "tags/index.html") -Label "exampleSite tags" -Tokens @(
    "data-tag-filter"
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
  Assert-SearchIndex -JsonPath (Join-Path $ExampleDest "index.json") -MinCount 4 -Label "exampleSite"
  Assert-HtmlContains -Path (Join-Path $ExampleDest "posts/songke-typography-specimen/index.html") -Label "exampleSite article" -Tokens @(
    "data-reading-progress",
    "data-toc-nav",
    "sk-article-layout--with-toc",
    "sk-heading-anchor",
    "sk-article-cover",
    "/hugo-theme-songke/images/demo-cover.svg",
    "chroma"
  )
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
      "og:title"
    )
    Assert-HtmlContains -Path (Join-Path $RealDest "posts/index.html") -Label "real-site archive" -Tokens @(
      "sk-archive-year",
      "sk-year-nav",
      "year-2026",
      "year-2020"
    )
    Assert-HtmlContains -Path (Join-Path $RealDest "categories/index.html") -Label "real-site categories" -Tokens @(
      "sk-category-grid"
    )
    Assert-HtmlContains -Path (Join-Path $RealDest "tags/index.html") -Label "real-site tags" -Tokens @(
      "data-tag-filter"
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
    Assert-HtmlNotContains -Path (Join-Path $RealDest "grafana-loki-complete-guide/index.html") -Label "real-site loki article" -Tokens @(
      "mermaid.min.js",
      "katex.min.js"
    )
    Assert-HtmlContains -Path (Join-Path $RealDest "colab-llama-cpp-tunnel/index.html") -Label "real-site colab article" -Tokens @(
      "loading=lazy",
      "data-lightbox-img"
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
