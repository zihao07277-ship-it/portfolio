@echo off
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "keep-alive.ps1"
timeout /t 2 /nobreak >nul
start "" "http://localhost:27431/"
