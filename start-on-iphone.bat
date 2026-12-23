@echo off
setlocal
title History app
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo This PC needs Node.js to run the app. Installing it now. Say yes if Windows asks.
  winget install --id OpenJS.NodeJS.LTS -e --accept-source-agreements --accept-package-agreements
  if errorlevel 1 (
    echo.
    echo That didn't work. Install the LTS version from https://nodejs.org and run this file again.
    pause
    exit /b 1
  )
  echo.
  echo Node.js is installed. Close this window and double-click this file again.
  pause
  exit /b 0
)

echo Getting the app ready. The first time takes a few minutes.
call npm install --no-fund --no-audit
if errorlevel 1 goto failed

call npx expo whoami >nul 2>nul
if errorlevel 1 (
  echo.
  echo Sign in with your free Expo account. Use the same one as in Expo Go on your iPhone.
  echo If you don't have one yet, make it at https://expo.dev/signup
  call npx expo login
  if errorlevel 1 goto failed
)

echo.
echo When the square code appears, point your iPhone's camera at it.
echo Keep this window open while you use the app. If Windows asks about network access, allow it.
echo.
call npx expo start
goto end

:failed
echo.
echo Something went wrong. Take a screenshot of this window and send it to Claude.

:end
pause
