@echo off
title Island Evolution Video - Render
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Opening the download page...
  start https://nodejs.org
  echo Install Node.js, then double-click this file again.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo Installing project packages - first time only, please wait...
  call npm install
  if errorlevel 1 (
    echo npm install failed. Check your internet connection and try again.
    pause
    exit /b 1
  )
)

echo Rendering the video - this can take several minutes...
call npx remotion render Video out\video.mp4 --gl=angle --concurrency=1 --timeout=120000
if errorlevel 1 (
  echo Render failed. Scroll up to see the error.
  pause
  exit /b 1
)

echo Done! Opening the video...
start "" "out\video.mp4"
pause
