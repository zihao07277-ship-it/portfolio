# 一键发布：提交全部改动并推送到 GitHub，由 Actions 自动构建上线
# 用法：.\发布到GitHub.ps1 "这次改了什么"

param([string]$Message = "更新作品集内容")

$ErrorActionPreference = 'Stop'
$git = 'git'
if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
  $git = 'E:\各软件安装\Clode\Git\Git\cmd\git.exe'
}
$gh = Join-Path $env:LOCALAPPDATA 'gh-portable\bin\gh.exe'

Set-Location -LiteralPath $PSScriptRoot

# 用 gh 提供凭据，避免每次弹窗输密码
if (Test-Path -LiteralPath $gh) {
  & $gh auth setup-git 2>&1 | Out-Null
}

& $git add -A
& $git commit -m $Message
if ($LASTEXITCODE -ne 0) {
  Write-Host '没有需要提交的改动。'
}
& $git push origin main

Write-Host ''
Write-Host '已推送。约 1～2 分钟后线上生效：' -ForegroundColor Cyan
Write-Host 'https://zihao07277-ship-it.github.io/portfolio/'