@echo off
setlocal
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is required. Install it from https://nodejs.org and run this file again.
  pause
  exit /b 1
)

if not exist node_modules (
  echo Installing packages for the first time...
  call npm install || (pause & exit /b 1)
)

if not exist dist\index.html (
  echo Building the app for the first time...
  call npm run build || (pause & exit /b 1)
)

start "" powershell -NoProfile -WindowStyle Hidden -Command "Start-Sleep -Seconds 2; Start-Process 'http://localhost:3001'"
echo Starting Money Map at http://localhost:3001
echo Press Ctrl+C to stop it.
node server.js
pause
