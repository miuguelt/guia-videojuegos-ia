<#
.SYNOPSIS
    Empaqueta centinela-del-faro/ en downloads/centinela-del-faro.zip y genera js/data/centinela-bundle.js para descarga offline/HTTP.
#>
[CmdletBinding()]
param()

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$srcDir = Join-Path $root 'centinela-del-faro'
$outDir = Join-Path $root 'downloads'
$zipPath = Join-Path $outDir 'centinela-del-faro.zip'
$bundlePath = Join-Path $root 'js\data\centinela-bundle.js'

if (-not (Test-Path -LiteralPath (Join-Path $srcDir 'project.godot') -PathType Leaf)) {
    throw "No se encontró project.godot en $srcDir"
}

New-Item -ItemType Directory -Path $outDir -Force | Out-Null
New-Item -ItemType Directory -Path (Split-Path -Parent $bundlePath) -Force | Out-Null
if (Test-Path -LiteralPath $zipPath) {
    Remove-Item -LiteralPath $zipPath -Force
}

Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

$bundleEntries = New-Object System.Collections.Generic.List[object]
$zip = [System.IO.Compression.ZipFile]::Open($zipPath, [System.IO.Compression.ZipArchiveMode]::Create)
try {
    $files = Get-ChildItem -LiteralPath $srcDir -Recurse -File | Where-Object {
        $_.FullName -notmatch '[\\/]\.godot([\\/]|$)'
    } | Sort-Object FullName
    foreach ($file in $files) {
        $rel = $file.FullName.Substring($srcDir.Length).TrimStart('\', '/').Replace('\', '/')
        $entryName = "centinela-del-faro/$rel"
        [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $file.FullName, $entryName, [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
        $bytes = [System.IO.File]::ReadAllBytes($file.FullName)
        $b64 = [Convert]::ToBase64String($bytes)
        $bundleEntries.Add([PSCustomObject]@{
            path = $entryName
            b64  = $b64
        })
    }
} finally {
    $zip.Dispose()
}

$jsonPayload = $bundleEntries | ConvertTo-Json -Compress
$jsContent = @"
/* Generado por tools/package-centinela-zip.ps1 a partir de centinela-del-faro/ */
(function (globalScope, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    globalScope.CentinelaBundle = api;
  }
})(typeof window !== "undefined" ? window : globalThis, function () {
  return {
    filename: "centinela-del-faro.zip",
    files: $jsonPayload
  };
});
"@
[System.IO.File]::WriteAllText($bundlePath, $jsContent, [System.Text.UTF8Encoding]::new($false))

Write-Output "Empaquetado OK: $zipPath ($((Get-Item $zipPath).Length) bytes) y $bundlePath ($($bundleEntries.Count) archivos)"
