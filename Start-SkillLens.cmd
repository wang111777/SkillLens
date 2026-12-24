@echo off
cd /d "%~dp0"
if not exist node_modules\yaml\package.json (
  echo Install Node.js 20+ and run npm ci in this folder first.
  pause
  exit /b 1
)
node cli.js
if errorlevel 1 pause
