@echo off
cd /d "%~dp0"
node -e "if (+process.versions.node.split('.')[0] < 24) process.exit(1)" 2>nul
if errorlevel 1 (
  echo Please install Node.js 24 or newer from https://nodejs.org/ and try again.
  pause
  exit /b 1
)
node "..\backend\server.cjs" --open
if errorlevel 1 pause
