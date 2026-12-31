@echo off
setlocal EnableExtensions
title Actualizar PEC desde GitHub o ZIP local

rem === Configura tu repositorio de GitHub (usuario/repo) ===
set "GITHUB_REPO=2hqr88/PEC"
set "GITHUB_BRANCH=main"
set "APP_DIR=%~dp0"
set "TARGET=%APP_DIR%PEC.html"
set "TMP_HTML=%TEMP%\PEC_latest.html"

echo ========================================================
echo   PEC - Actualizacion rapida (NO toca _Data ni Projects)
echo ========================================================
echo.

if /I "%GITHUB_REPO%"=="TU-USUARIO/TU-REPO" (
  echo [AVISO] Aun no configuraste GITHUB_REPO en Actualizar_PEC.bat.
  echo Buscando un archivo PEC_Instalador.zip en la misma carpeta...
  goto :TRY_LOCAL_ZIP
)

set "RELEASE_URL=https://github.com/%GITHUB_REPO%/releases/latest/download/PEC.html"
set "RAW_URL=https://raw.githubusercontent.com/%GITHUB_REPO%/%GITHUB_BRANCH%/public/assets/aistudio/PEC_3c6f3fd7.html"

echo Descargando la ultima version desde GitHub...
powershell -NoProfile -Command "$ErrorActionPreference='Stop'; try { Invoke-WebRequest -UseBasicParsing -Uri '%RELEASE_URL%' -OutFile '%TMP_HTML%'; exit 0 } catch { try { Invoke-WebRequest -UseBasicParsing -Uri '%RAW_URL%' -OutFile '%TMP_HTML%'; exit 0 } catch { Write-Host $_.Exception.Message; exit 1 } }"

if %ERRORLEVEL%==0 (
  if exist "%TARGET%" copy /Y "%TARGET%" "%APP_DIR%PEC.html.bak" >nul
  move /Y "%TMP_HTML%" "%TARGET%" >nul
  echo [OK] PEC.html actualizado correctamente desde GitHub.
  echo [OK] Respaldo previo guardado en PEC.html.bak.
  echo Tus carpetas _Data, Projects e _Inbox NO se modificaron.
  if exist "%APP_DIR%Abrir_PEC.bat" call "%APP_DIR%Abrir_PEC.bat"
  pause
  exit /b 0
)

echo [AVISO] No se pudo descargar desde GitHub. Intentando con ZIP local...

:TRY_LOCAL_ZIP
if exist "%APP_DIR%PEC_Instalador.zip" (
  echo Extrayendo PEC.html desde PEC_Instalador.zip...
  powershell -NoProfile -Command "$tmp = Join-Path $env:TEMP ('pec_upd_' + [guid]::NewGuid().ToString('N')); Expand-Archive -Path '%APP_DIR%PEC_Instalador.zip' -DestinationPath $tmp -Force; $found = Get-ChildItem -Path $tmp -Filter 'PEC.html' -Recurse | Select-Object -First 1; if (-not $found) { Remove-Item $tmp -Recurse -Force; exit 2 }; if (Test-Path '%TARGET%') { Copy-Item '%TARGET%' '%APP_DIR%PEC.html.bak' -Force }; Copy-Item $found.FullName '%TARGET%' -Force; Remove-Item $tmp -Recurse -Force"
  if %ERRORLEVEL%==0 (
    echo [OK] PEC.html actualizado desde PEC_Instalador.zip.
    echo Tus carpetas _Data, Projects e _Inbox NO se modificaron.
    if exist "%APP_DIR%Abrir_PEC.bat" call "%APP_DIR%Abrir_PEC.bat"
    pause
    exit /b 0
  )
)

echo [ERROR] No se encontro actualizacion disponible.
echo Coloca PEC_Instalador.zip en "%APP_DIR%" o configura GITHUB_REPO en este .bat.
pause
exit /b 1
