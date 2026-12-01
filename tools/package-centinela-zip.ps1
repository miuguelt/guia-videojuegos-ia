<#
.SYNOPSIS
    Empaqueta los proyectos Godot de la guía en downloads/*.zip y genera sus módulos
    js/data/*-bundle.js para descarga offline (file://) y por HTTP.

.DESCRIPTION
    Empaqueta dos carpetas:
      - centinela-del-faro/     -> downloads/centinela-del-faro.zip     (global CentinelaBundle)
      - plantilla-juego-propio/ -> downloads/plantilla-juego-propio.zip (global PlantillaBundle)
    La caché .godot/ se excluye siempre.
#>
[CmdletBinding()]
param()

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$outDir = Join-Path $root 'downloads'

$targets = @(
    [PSCustomObject]@{
        Folder     = 'centinela-del-faro'
        ZipName    = 'centinela-del-faro.zip'
        BundleFile = 'centinela-bundle.js'
        GlobalName = 'CentinelaBundle'
    },
    [PSCustomObject]@{
        Folder     = 'plantilla-juego-propio'
        ZipName    = 'plantilla-juego-propio.zip'
        BundleFile = 'plantilla-bundle.js'
        GlobalName = 'PlantillaBundle'
    }
)

New-Item -ItemType Directory -Path $outDir -Force | Out-Null
New-Item -ItemType Directory -Path (Join-Path $root 'js\data') -Force | Out-Null

Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

foreach ($target in $targets) {
    $srcDir = Join-Path $root $target.Folder
    $zipPath = Join-Path $outDir $target.ZipName
    $bundlePath = Join-Path $root (Join-Path 'js\data' $target.BundleFile)

    if (-not (Test-Path -LiteralPath (Join-Path $srcDir 'project.godot') -PathType Leaf)) {
        throw "No se encontró project.godot en $srcDir"
    }

    if (Test-Path -LiteralPath $zipPath) {
        Remove-Item -LiteralPath $zipPath -Force
    }

    $bundleEntries = New-Object System.Collections.Generic.List[object]
    $zip = [System.IO.Compression.ZipFile]::Open($zipPath, [System.IO.Compression.ZipArchiveMode]::Create)
    try {
        $files = Get-ChildItem -LiteralPath $srcDir -Recurse -File | Where-Object {
            $_.FullName -notmatch '[\\/]\.godot([\\/]|$)'
        } | Sort-Object FullName
        foreach ($file in $files) {
            $rel = $file.FullName.Substring($srcDir.Length).TrimStart('\', '/').Replace('\', '/')
            $entryName = "$($target.Folder)/$rel"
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

    $jsonPayload = $bundleEntries | ConvertTo-Json -Compress -Depth 4
    if ($bundleEntries.Count -eq 1) {
        $jsonPayload = "[$jsonPayload]"
    }
    $jsContent = @"
/* Generado por tools/package-centinela-zip.ps1 a partir de $($target.Folder)/ */
(function (globalScope, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    globalScope.$($target.GlobalName) = api;
  }
})(typeof window !== "undefined" ? window : globalThis, function () {
  return {
    filename: "$($target.ZipName)",
    files: $jsonPayload
  };
});
"@
    [System.IO.File]::WriteAllText($bundlePath, $jsContent, [System.Text.UTF8Encoding]::new($false))

    Write-Output "Empaquetado OK: $zipPath ($((Get-Item $zipPath).Length) bytes) y $bundlePath ($($bundleEntries.Count) archivos)"
}
