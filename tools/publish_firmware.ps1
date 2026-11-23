# 发版脚本：算 SHA-256 并更新 JSON（Windows PowerShell）
param(
  [Parameter(Mandatory=$true)][string]$BinPath,
  [Parameter(Mandatory=$true)][string]$BinName,
  [Parameter(Mandatory=$true)][string]$Version,
  [ValidateSet('stable','beta')][string]$Channel = 'stable',
  [string]$Desc = ''
)

$root = Split-Path $PSScriptRoot -Parent
$dest = Join-Path $root "firmwares\$BinName\$Channel"
New-Item -ItemType Directory -Force -Path $dest | Out-Null

$fileName = "${BinName}_${Version}.bin"
Copy-Item $BinPath (Join-Path $dest $fileName) -Force

$hash = (Get-FileHash (Join-Path $dest $fileName) -Algorithm SHA256).Hash.ToLower()
Write-Host "SHA-256: $hash"

if ($Desc) {
  Set-Content -Path (Join-Path $dest "${BinName}_${Version}.txt") -Value $Desc -Encoding UTF8
}

Write-Host "已放入 $dest\$fileName"
Write-Host "下一步：cd 到包根目录，跑  node build_release.mjs  重建 JSON，然后 git push"
