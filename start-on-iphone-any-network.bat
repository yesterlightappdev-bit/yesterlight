@echo off
setlocal
title Pastember (any network)
cd /d "%~dp0"

if not exist package.json (
  echo This file is in the wrong place. Move it into the pastember folder, next to start-on-iphone, and run it again.
  pause
  exit /b 1
)

where node >nul 2>nul
if errorlevel 1 (
  echo Run start-on-iphone first. It installs what this PC needs.
  pause
  exit /b 1
)

echo Getting the app ready.
call npm install --no-fund --no-audit
if errorlevel 1 goto failed

call npx expo whoami >nul 2>nul
if errorlevel 1 (
  echo.
  echo Sign in with your free Expo account. Use the same one as in Expo Go on your iPhone.
  call npx expo login
  if errorlevel 1 goto failed
)

echo.
echo This connects your iPhone through the internet, so it doesn't matter which Wi-Fi it uses.
echo When the square code appears, point your iPhone's camera at it. The first load can be slow.
echo Keep this window open while you use the app.
echo.
call npx expo start --tunnel
if errorlevel 1 goto failed
goto end

:failed
echo.
echo Something went wrong. Take a screenshot of this window and send it to Claude.

:end
pause
