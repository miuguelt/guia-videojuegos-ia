<#
.SYNOPSIS
    Abre o ejecuta Centinela del Faro en Godot Engine 4.
.EXAMPLE
    .\abrir-en-godot.ps1
    .\abrir-en-godot.ps1 -Play
    .\abrir-en-godot.ps1 -Scene3D
#>
[CmdletBinding()]
param(
    [switch]$Play,
    [switch]$Scene3D
)

$ErrorActionPreference = 'Stop'
$projectDir = Join-Path $PSScriptRoot 'centinela-del-faro'

$candidates = @(
    (Join-Path $env:LOCALAPPDATA 'Programs\Godot\Godot_v4.7.2-stable_win64.exe'),
    (Get-ChildItem -LiteralPath (Join-Path $env:LOCALAPPDATA 'Programs\Godot') -Filter '*.exe' -ErrorAction SilentlyContinue | Where-Object { $_.Name -notmatch 'console' } | Select-Object -First 1 -ExpandProperty FullName),
    (Get-Command godot, godot4 -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty Source)
) | Where-Object { $_ -and (Test-Path -LiteralPath $_ -PathType Leaf) }

$godotExe = $candidates | Select-Object -First 1
if (-not $godotExe) {
    throw 'No se encontró Godot Engine 4 en %LOCALAPPDATA%\Programs\Godot ni en PATH.'
}

if ($Scene3D) {
    Start-Process -FilePath $godotExe -ArgumentList @('--path', $projectDir, 'res://scenes/niveles/prototipo_3d.tscn') -WindowStyle Normal
} elseif ($Play) {
    Start-Process -FilePath $godotExe -ArgumentList @('--path', $projectDir) -WindowStyle Normal
} else {
    Start-Process -FilePath $godotExe -ArgumentList @('--editor', '--path', $projectDir) -WindowStyle Normal
}
