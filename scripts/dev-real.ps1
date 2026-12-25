param(
  [int]$Port = 1313,
  [switch]$IncludeDrafts
)

$ErrorActionPreference = "Stop"
$RepoRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
$RealPosts = Join-Path $RepoRoot "..\bailicode.github.io\content\posts"

if (-not (Test-Path $RealPosts)) {
  throw "Real blog posts directory not found: $RealPosts"
}

$argsList = @(
  "server",
  "--config", "scripts/real-site.toml",
  "--port", "$Port",
  "--disableFastRender"
)

if ($IncludeDrafts) {
  $argsList += "--buildDrafts"
}

Push-Location $RepoRoot
try {
  Write-Host "Starting SongKe preview with read-only mount of bailicode.github.io on http://localhost:$Port/ ..." -ForegroundColor Cyan
  & hugo @argsList
} finally {
  Pop-Location
}
