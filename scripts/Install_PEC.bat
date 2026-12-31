@echo off
setlocal EnableExtensions
chcp 65001 >nul
title PEC Installer - Project Expense Control

echo ========================================================
echo   PEC - Project Expense Control  ^|  Installer / Updater
echo ========================================================
echo.
echo This installer copies or updates ONLY program files.
echo Your _Data, Projects, and _Inbox folders are NEVER deleted or modified.
echo.

set "BASE=%~dp0"
if exist "%BASE%Install\PEC.html" (
  set "SRC=%BASE%Install\"
) else (
  set "SRC=%BASE%"
)
if not exist "%SRC%PEC.html" (
  echo [ERROR] PEC.html was not found inside Install\ or next to this installer.
  echo Extract the full ZIP archive before running Install_PEC.bat.
  pause
  exit /b 1
)

for /f "usebackq delims=" %%I in (`powershell -NoProfile -Command "[Console]::OutputEncoding=[System.Text.Encoding]::UTF8; Add-Type -AssemblyName System.Windows.Forms; $d = New-Object System.Windows.Forms.FolderBrowserDialog; $d.Description = 'Select the folder where PEC will be installed or updated (for example OneDrive\PEC or its parent folder):'; if ($d.ShowDialog() -eq 'OK') { $d.SelectedPath }"`) do set "PICKED=%%I"

if "%PICKED%"=="" (
  echo Installation cancelled.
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
echo Installing / updating in: "%DEST%"
if /I not "%SRC%"=="%DEST%\" (
  copy /Y "%SRC%PEC.html" "%DEST%\PEC.html" >nul
  if exist "%SRC%Open_PEC.bat" copy /Y "%SRC%Open_PEC.bat" "%DEST%\Open_PEC.bat" >nul
  if exist "%SRC%Update_PEC.bat" copy /Y "%SRC%Update_PEC.bat" "%DEST%\Update_PEC.bat" >nul
  if exist "%SRC%CHANGELOG.md" copy /Y "%SRC%CHANGELOG.md" "%DEST%\CHANGELOG.md" >nul
  if exist "%SRC%README.txt" copy /Y "%SRC%README.txt" "%DEST%\README.txt" >nul
  if exist "%SRC%Power_Automate_Guide_PEC.txt" copy /Y "%SRC%Power_Automate_Guide_PEC.txt" "%DEST%\Power_Automate_Guide_PEC.txt" >nul
  if exist "%SRC%PEC.ico" copy /Y "%SRC%PEC.ico" "%DEST%\PEC.ico" >nul
)

rem Ensure data folders exist without overwriting any existing content
if not exist "%DEST%\_Data" mkdir "%DEST%\_Data"
if not exist "%DEST%\Projects" mkdir "%DEST%\Projects"
if not exist "%DEST%\_Inbox" mkdir "%DEST%\_Inbox"

rem Create Desktop shortcut pointing to the exact installed folder
set "PEC_DEST=%DEST%"
powershell -NoProfile -Command "$ErrorActionPreference='Stop'; [Console]::OutputEncoding=[System.Text.Encoding]::UTF8; $q=[char]34; $dest=[System.IO.Path]::GetFullPath($env:PEC_DEST); if($dest.Length -gt 3){$dest=$dest.TrimEnd('\')}; $html=Join-Path $dest 'PEC.html'; $bat=Join-Path $dest 'Open_PEC.bat'; $ico=Join-Path $dest 'PEC.ico'; $uri=([System.Uri]::new($html)).AbsoluteUri; $cands=@(); foreach($k in @('HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe','HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe','HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\chrome.exe','HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\chrome.exe')){try{$v=(Get-ItemProperty -LiteralPath $k -ErrorAction SilentlyContinue).'(default)'; if($v){$cands+=$v.Trim($q)}}catch{}}; foreach($r in @([Environment]::GetEnvironmentVariable('ProgramFiles(x86)'),[Environment]::GetEnvironmentVariable('ProgramFiles'),[Environment]::GetEnvironmentVariable('LOCALAPPDATA'))){if($r){$cands+=(Join-Path $r 'Microsoft\Edge\Application\msedge.exe'); $cands+=(Join-Path $r 'Google\Chrome\Application\chrome.exe')}}; $browser=$cands | Where-Object { $_ -and (Test-Path -LiteralPath $_) } | Select-Object -First 1; $ws=New-Object -ComObject WScript.Shell; $desk=[Environment]::GetFolderPath('Desktop'); if(-not $desk){$desk=Join-Path $env:USERPROFILE 'Desktop'}; $lnkPath=Join-Path $desk 'PEC.lnk'; $lnk=$ws.CreateShortcut($lnkPath); if($browser){$lnk.TargetPath=$browser; $lnk.Arguments='--app=' + $q + $uri + $q; if(Test-Path -LiteralPath $ico){$lnk.IconLocation=$ico + ',0'}else{$lnk.IconLocation=$browser + ',0'}}else{$lnk.TargetPath=$bat; $lnk.Arguments=''; if(Test-Path -LiteralPath $ico){$lnk.IconLocation=$ico + ',0'}}; $lnk.WorkingDirectory=$dest; $lnk.Description='PEC - Project Expense Control'; $lnk.Save(); Write-Host ('[OK] Shortcut: ' + $lnkPath); Write-Host ('[OK] Target: ' + $lnk.TargetPath + ' ' + $lnk.Arguments); Write-Host ('[OK] Folder: ' + $lnk.WorkingDirectory)"
set "LNK_ERR=%ERRORLEVEL%"

echo.
echo [OK] PEC is ready in: "%DEST%"
if "%LNK_ERR%"=="0" (
  echo [OK] Desktop shortcut "PEC" created/updated.
) else (
  echo [WARN] Could not create the Desktop shortcut automatically.
  echo You can launch PEC using "%DEST%\Open_PEC.bat" or create the shortcut manually.
)
echo Your _Data, Projects, and _Inbox folders were kept intact.
echo.
set /p RUNNOW="Do you want to open PEC now? (Y/N): "
if /I "%RUNNOW%"=="Y" call "%DEST%\Open_PEC.bat"
endlocal
