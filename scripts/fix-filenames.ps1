<#
  Fix file names such as "index (1).html" (Windows PowerShell 5+ or PowerShell 7).
  Usage, from the repository root:
    powershell -ExecutionPolicy Bypass -File scripts\fix-filenames.ps1          # scan and fix, then stage
    powershell -ExecutionPolicy Bypass -File scripts\fix-filenames.ps1 -Check   # report only
  Rules: name (N).ext -> name.ext. An identical existing copy means the duplicate is removed;
  a different existing copy is replaced by the "(N)" file, treated as the newer upload.
#>
param([switch]$Check)
$ErrorActionPreference = 'Stop'
$inGit = $false
try { git rev-parse --is-inside-work-tree *> $null; if ($LASTEXITCODE -eq 0) { $inGit = $true } } catch {}
function Tracked($p) { if (-not $inGit) { return $false }; git ls-files --error-unmatch -- $p *> $null; return ($LASTEXITCODE -eq 0) }

$found = 0
$files = Get-ChildItem -Recurse -File -Force | Where-Object {
  $_.FullName -notmatch '[\\/]\.git[\\/]' -and $_.Name -match ' \(\d+\)(\.[^.]+)?$'
}
foreach ($f in $files) {
  $found++
  $clean = $f.Name -replace ' \(\d+\)(\.[^.]+)?$', '$1'
  $target = Join-Path $f.DirectoryName $clean
  $rel = Resolve-Path -Relative $f.FullName
  $relT = Join-Path (Split-Path $rel) $clean
  if ($Check) { Write-Host "PROBLEM  $rel  ->  should be  $relT"; continue }
  if (Test-Path -LiteralPath $target) {
    if ((Get-FileHash -LiteralPath $target).Hash -eq (Get-FileHash -LiteralPath $f.FullName).Hash) {
      Write-Host "REMOVE   $rel  (identical copy of $relT)"
      if (Tracked $rel) { git rm -q -- $rel } else { Remove-Item -LiteralPath $f.FullName }
      continue
    }
    Write-Host "REPLACE  $relT  with newer  $rel"
    if (Tracked $relT) { git rm -q -- $relT } else { Remove-Item -LiteralPath $target }
  } else { Write-Host "RENAME   $rel  ->  $relT" }
  if (Tracked $rel) { git mv -- $rel $relT } else { Move-Item -LiteralPath $f.FullName -Destination $target; if ($inGit) { git add -- $relT } }
}
foreach ($need in 'index.html', '404.html', '.nojekyll') { if (-not (Test-Path -LiteralPath $need)) { Write-Host "WARNING  $need is missing at the repository root" } }
if ($found -eq 0) { Write-Host 'OK: no duplicated file names found.'; exit 0 }
if ($Check) { Write-Host "$found file(s) need fixing. Run: scripts\fix-filenames.ps1"; exit 1 }
Write-Host "Fixed $found file(s). Review with 'git status', then: git commit -m `"Fix file names`"; git push"
