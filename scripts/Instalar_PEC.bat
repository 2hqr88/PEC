@echo off
setlocal EnableExtensions
chcp 65001 >nul
title Instalador PEC - Project Expense Control

echo ========================================================
echo   PEC - Project Expense Control  ^|  Instalador / Actualizador
echo ========================================================
echo.
echo Este instalador copia o actualiza UNICAMENTE los archivos del programa.
echo Tus carpetas _Data, Projects e _Inbox NUNCA se borran ni se modifican.
echo.

set "BASE=%~dp0"
if exist "%BASE%Install\PEC.html" (
  set "SRC=%BASE%Install\"
) else (
  set "SRC=%BASE%"
)
if not exist "%SRC%PEC.html" (
  echo [ERROR] No se encontro PEC.html dentro de la carpeta Install\ ni junto a este instalador.
  echo Extrae todo el archivo ZIP antes de ejecutar Instalar_PEC.bat.
  pause
  exit /b 1
)

for /f "usebackq delims=" %%I in (`powershell -NoProfile -Command "[Console]::OutputEncoding=[System.Text.Encoding]::UTF8; Add-Type -AssemblyName System.Windows.Forms; $d = New-Object System.Windows.Forms.FolderBrowserDialog; $d.Description = 'Selecciona la carpeta donde instalar o actualizar PEC (por ejemplo OneDrive\PEC o la carpeta padre):'; if ($d.ShowDialog() -eq 'OK') { $d.SelectedPath }"`) do set "PICKED=%%I"

if "%PICKED%"=="" (
  echo Instalacion cancelada.
  pause
  exit /b 0
)

if "%PICKED:~-1%"=="\" set "PICKED=%PICKED:~0,-1%"
for %%F in ("%PICKED%") do set "LEAF=%%~nxF"
if /I "%LEAF%"=="PEC" (
  set "DEST=%PICKED%"
) else (
  set "DEST=%PICKED%\PEC"
)

if not exist "%DEST%" mkdir "%DEST%"

echo.
echo Instalando / actualizando en: "%DEST%"
if /I not "%SRC%"=="%DEST%\" (
  copy /Y "%SRC%PEC.html" "%DEST%\PEC.html" >nul
  if exist "%SRC%Abrir_PEC.bat" copy /Y "%SRC%Abrir_PEC.bat" "%DEST%\Abrir_PEC.bat" >nul
  if exist "%SRC%Actualizar_PEC.bat" copy /Y "%SRC%Actualizar_PEC.bat" "%DEST%\Actualizar_PEC.bat" >nul
  if exist "%SRC%CHANGELOG.md" copy /Y "%SRC%CHANGELOG.md" "%DEST%\CHANGELOG.md" >nul
  if exist "%SRC%LEEME.txt" copy /Y "%SRC%LEEME.txt" "%DEST%\LEEME.txt" >nul
  if exist "%SRC%Guia_Power_Automate_PEC.txt" copy /Y "%SRC%Guia_Power_Automate_PEC.txt" "%DEST%\Guia_Power_Automate_PEC.txt" >nul
  if exist "%SRC%PEC.ico" copy /Y "%SRC%PEC.ico" "%DEST%\PEC.ico" >nul
)

rem Garantizar que las carpetas de datos existan sin sobrescribir contenido
if not exist "%DEST%\_Data" mkdir "%DEST%\_Data"
if not exist "%DEST%\Projects" mkdir "%DEST%\Projects"
if not exist "%DEST%\_Inbox" mkdir "%DEST%\_Inbox"

rem Crear acceso directo en Escritorio apuntando exactamente a la ruta instalada
set "PEC_DEST=%DEST%"
powershell -NoProfile -Command "$ErrorActionPreference='Stop'; [Console]::OutputEncoding=[System.Text.Encoding]::UTF8; $q=[char]34; $dest=[System.IO.Path]::GetFullPath($env:PEC_DEST); if($dest.Length -gt 3){$dest=$dest.TrimEnd('\')}; $html=Join-Path $dest 'PEC.html'; $bat=Join-Path $dest 'Abrir_PEC.bat'; $ico=Join-Path $dest 'PEC.ico'; $uri=([System.Uri]::new($html)).AbsoluteUri; $cands=@(); foreach($k in @('HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe','HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe','HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\chrome.exe','HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\chrome.exe')){try{$v=(Get-ItemProperty -LiteralPath $k -ErrorAction SilentlyContinue).'(default)'; if($v){$cands+=$v.Trim($q)}}catch{}}; foreach($r in @([Environment]::GetEnvironmentVariable('ProgramFiles(x86)'),[Environment]::GetEnvironmentVariable('ProgramFiles'),[Environment]::GetEnvironmentVariable('LOCALAPPDATA'))){if($r){$cands+=(Join-Path $r 'Microsoft\Edge\Application\msedge.exe'); $cands+=(Join-Path $r 'Google\Chrome\Application\chrome.exe')}}; $browser=$cands | Where-Object { $_ -and (Test-Path -LiteralPath $_) } | Select-Object -First 1; $ws=New-Object -ComObject WScript.Shell; $desk=[Environment]::GetFolderPath('Desktop'); if(-not $desk){$desk=Join-Path $env:USERPROFILE 'Desktop'}; $lnkPath=Join-Path $desk 'PEC.lnk'; $lnk=$ws.CreateShortcut($lnkPath); if($browser){$lnk.TargetPath=$browser; $lnk.Arguments='--app=' + $q + $uri + $q; if(Test-Path -LiteralPath $ico){$lnk.IconLocation=$ico + ',0'}else{$lnk.IconLocation=$browser + ',0'}}else{$lnk.TargetPath=$bat; $lnk.Arguments=''; if(Test-Path -LiteralPath $ico){$lnk.IconLocation=$ico + ',0'}}; $lnk.WorkingDirectory=$dest; $lnk.Description='PEC - Project Expense Control'; $lnk.Save(); Write-Host ('[OK] Acceso directo: ' + $lnkPath); Write-Host ('[OK] Destino: ' + $lnk.TargetPath + ' ' + $lnk.Arguments); Write-Host ('[OK] Carpeta: ' + $lnk.WorkingDirectory)"
set "LNK_ERR=%ERRORLEVEL%"

echo.
echo [OK] PEC quedo listo en: "%DEST%"
if "%LNK_ERR%"=="0" (
  echo [OK] Acceso directo "PEC" creado/actualizado en el Escritorio.
) else (
  echo [AVISO] No se pudo crear automaticamente el acceso directo "PEC".
  echo Puedes abrir PEC con "%DEST%\Abrir_PEC.bat" o crear el acceso directo manualmente.
)
echo Tus carpetas _Data, Projects e _Inbox se conservaron intactas.
echo.
set /p RUNNOW="Deseas abrir PEC ahora? (S/N): "
if /I "%RUNNOW%"=="S" call "%DEST%\Abrir_PEC.bat"
endlocal
