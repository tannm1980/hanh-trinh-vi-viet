param(
  [ValidateSet('itch', 'crazygames', 'poki')]
  [string]$Portal = 'itch'
)

$ErrorActionPreference = 'Stop'
$env:VITE_PORTAL_MODE = $Portal

Write-Output "Building Flavors of Vietnam for portal: $Portal ..."
npm run build
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

$distDir = (Resolve-Path 'dist').Path
$zipName = if ($Portal -eq 'itch') { 'hanh-trinh-vi-viet-itch.zip' } else { "flavors-of-vietnam-$Portal.zip" }
$outZip = Join-Path (Get-Location).Path $zipName

if (Test-Path $outZip) {
  Remove-Item $outZip -Force
}

Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

$zip = [System.IO.Compression.ZipFile]::Open($outZip, [System.IO.Compression.ZipArchiveMode]::Create)
try {
  Get-ChildItem -Path $distDir -Recurse -File | ForEach-Object {
    $relPath = $_.FullName.Substring($distDir.Length).TrimStart('\', '/').Replace('\', '/')
    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile(
      $zip,
      $_.FullName,
      $relPath,
      [System.IO.Compression.CompressionLevel]::Optimal
    ) | Out-Null
  }
} finally {
  $zip.Dispose()
}

Write-Output "Created POSIX-compliant $Portal bundle: $outZip"
