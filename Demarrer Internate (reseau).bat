@echo off
title Internate
cd /d "%~dp0"
node -e "process.exit(Number(process.versions.node.split('.')[0])>=24?0:1)" >nul 2>nul
if errorlevel 1 (
  echo.
  echo   Il faut Node.js 24 ou plus recent : https://nodejs.org
  echo.
  pause
  exit /b 1
)
if not exist "dist\index.html" (
  echo   Premiere installation, une minute...
  call npm ci && call npm run build
)
node server/index.js --ouvrir --reseau
if errorlevel 1 pause
