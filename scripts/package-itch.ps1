$ErrorActionPreference = 'Stop'
$distDir = (Resolve-Path 'dist').Path
$outZip = Join-Path (Get-Location).Path 'hanh-trinh-vi-viet-itch.zip'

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

Write-Output "Created POSIX-compliant itch.io bundle: $outZip"
