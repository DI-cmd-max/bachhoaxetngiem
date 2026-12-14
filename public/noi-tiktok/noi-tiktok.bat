@echo off
chcp 65001 >nul
title Bo noi TikTok LIVE - Bach Hoa Xet Nghiem
if exist "%ProgramFiles%\nodejs\node.exe" set "PATH=%ProgramFiles%\nodejs;%APPDATA%\npm;%PATH%"
if exist "%LOCALAPPDATA%\Programs\nodejs\node.exe" set "PATH=%LOCALAPPDATA%\Programs\nodejs;%PATH%"
where node >nul 2>nul
if errorlevel 1 (
  echo May chua co Node.js. Trang tai Node.js se mo ra: bam nut LTS, cai xong thi KHOI DONG LAI MAY roi bam lai file nay.
  start "" https://nodejs.org/vi/download
  pause
  exit /b
)
set "DIR=%USERPROFILE%\noi-tiktok"
if not exist "%DIR%" mkdir "%DIR%"
cd /d "%DIR%"
echo Dang tai ban moi nhat cua bo noi...
curl -fsSL -o noi-tiktok.mjs https://bachhoaxetnghiemvercel.vercel.app/noi-tiktok/noi-tiktok.mjs
curl -fsSL -o package.json https://bachhoaxetnghiemvercel.vercel.app/noi-tiktok/package.json
if not exist node_modules\tiktok-live-connector (
  echo Lan dau: dang cai dat, mat khoang 1 phut...
  call npm install --omit=dev --no-audit --no-fund
)
node noi-tiktok.mjs
pause
