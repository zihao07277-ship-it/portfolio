# 预览端口守护：每 8 秒确认 27431 是否在监听，掉线自动重启 vite
$ErrorActionPreference = 'SilentlyContinue'

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$node = 'C:\Users\MLTZ\AppData\Local\Doubao\User Data\sandbox_runtime\bases\fa694f517e5995233c80a9a8db5212c2\node\node.exe'
if (-not (Test-Path -LiteralPath $node)) { $node = 'node' }

$vite = Join-Path $root 'node_modules\vite\bin\vite.js'
$log = Join-Path $env:TEMP 'wzh-vite-auto.log'
$misses = 0

function Write-Log($msg) {
  "$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')  $msg" | Out-File -FilePath $log -Append -Encoding utf8
}

Write-Log "watchdog started (root=$root)"

while ($true) {
  $listen = Get-NetTCPConnection -LocalPort 27431 -State Listen -ErrorAction SilentlyContinue
  if ($listen) {
    $misses = 0
  } else {
    $misses++
    if ($misses -ge 2) {
      Write-Log 'port 27431 down -> starting vite'
      Start-Process -FilePath $node -ArgumentList @($vite, '--port', '27431', '--strictPort', '--host', '127.0.0.1') -WorkingDirectory $root -WindowStyle Hidden
      $misses = 0
      Start-Sleep -Seconds 12
    }
  }
  Start-Sleep -Seconds 8
}
