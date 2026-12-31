@echo off
setlocal EnableExtensions
title Update PEC from GitHub or local ZIP

set "GITHUB_REPO=2hqr88/PEC"
set "GITHUB_BRANCH=main"
set "APP_DIR=%~dp0"
set "TARGET=%APP_DIR%PEC.html"
set "TMP_HTML=%TEMP%\PEC_latest.html"

echo ========================================================
echo   PEC - Quick Update (does NOT touch _Data or Projects)
echo ========================================================
echo.

if /I "%GITHUB_REPO%"=="TU-USUARIO/TU-REPO" (
  echo [WARN] GITHUB_REPO is not configured in Update_PEC.bat yet.
  goto :TRY_LOCAL_ZIP
)

set "RELEASE_URL=https://github.com/%GITHUB_REPO%/releases/latest/download/PEC.html"
set "RAW_URL=https://raw.githubusercontent.com/%GITHUB_REPO%/%GITHUB_BRANCH%/public/assets/aistudio/PEC_3c6f3fd7.html"

echo Downloading latest version from %GITHUB_REPO% (%GITHUB_BRANCH%)...
powershell -NoProfile -Command "$ErrorActionPreference='Stop'; try { Invoke-WebRequest -UseBasicParsing -Uri '%RAW_URL%' -OutFile '%TMP_HTML%'; exit 0 } catch { try { Invoke-WebRequest -UseBasicParsing -Uri '%RELEASE_URL%' -OutFile '%TMP_HTML%'; exit 0 } catch { Write-Host $_.Exception.Message; exit 1 } }"

if %ERRORLEVEL%==0 (
  if exist "%TARGET%" copy /Y "%TARGET%" "%APP_DIR%PEC.html.bak" >nul
  move /Y "%TMP_HTML%" "%TARGET%" >nul
  echo [OK] PEC.html updated successfully from GitHub.
  echo [OK] Previous backup saved to PEC.html.bak.
  echo Your _Data, Projects, and _Inbox folders were not modified.
  if exist "%APP_DIR%Open_PEC.bat" call "%APP_DIR%Open_PEC.bat"
  pause
  exit /b 0
)

echo [WARN] Could not download from GitHub. Looking for local PEC_Installer.zip...

:TRY_LOCAL_ZIP
set "LOCAL_ZIP="
if exist "%APP_DIR%PEC_Installer.zip" set "LOCAL_ZIP=%APP_DIR%PEC_Installer.zip"
if not defined LOCAL_ZIP if exist "%APP_DIR%PEC_Instalador.zip" set "LOCAL_ZIP=%APP_DIR%PEC_Instalador.zip"

if defined LOCAL_ZIP (
  powershell -NoProfile -Command "$tmp = Join-Path $env:TEMP ('pec_upd_' + [guid]::NewGuid().ToString('N')); Expand-Archive -Path '%LOCAL_ZIP%' -DestinationPath $tmp -Force; $found = Get-ChildItem -Path $tmp -Filter 'PEC.html' -Recurse | Select-Object -First 1; if (-not $found) { Remove-Item $tmp -Recurse -Force; exit 2 }; if (Test-Path '%TARGET%') { Copy-Item '%TARGET%' '%APP_DIR%PEC.html.bak' -Force }; Copy-Item $found.FullName '%TARGET%' -Force; Remove-Item $tmp -Recurse -Force"
  if %ERRORLEVEL%==0 (
    echo [OK] PEC.html updated from local ZIP package.
    echo Your _Data, Projects, and _Inbox folders were not modified.
    if exist "%APP_DIR%Open_PEC.bat" call "%APP_DIR%Open_PEC.bat"
    pause
    exit /b 0
  )
)

echo [ERROR] No update was found.
echo Place PEC_Installer.zip in "%APP_DIR%" or verify GITHUB_REPO.
pause
exit /b 1
