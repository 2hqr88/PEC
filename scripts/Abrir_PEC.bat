@echo off
setlocal EnableExtensions
chcp 65001 >nul
set "APP_DIR=%~dp0"
set "HTML=%APP_DIR%PEC.html"

if not exist "%HTML%" (
  echo [ERROR] No se encontro "%HTML%".
  pause
  exit /b 1
)

set "PEC_HTML=%HTML%"
set "FILE_URL="
for /f "usebackq delims=" %%U in (`powershell -NoProfile -Command "[Console]::OutputEncoding=[System.Text.Encoding]::UTF8; [System.Uri]::new($env:PEC_HTML).AbsoluteUri"`) do set "FILE_URL=%%U"

set "BROWSER="
for /f "usebackq delims=" %%B in (`powershell -NoProfile -Command "[Console]::OutputEncoding=[System.Text.Encoding]::UTF8; $q=[char]34; $cands=@(); foreach($k in @('HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe','HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe','HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\chrome.exe','HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\chrome.exe')){try{$v=(Get-ItemProperty -LiteralPath $k -ErrorAction SilentlyContinue).'(default)'; if($v){$cands+=$v.Trim($q)}}catch{}}; foreach($r in @([Environment]::GetEnvironmentVariable('ProgramFiles(x86)'),[Environment]::GetEnvironmentVariable('ProgramFiles'),[Environment]::GetEnvironmentVariable('LOCALAPPDATA'))){if($r){$cands+=(Join-Path $r 'Microsoft\Edge\Application\msedge.exe'); $cands+=(Join-Path $r 'Google\Chrome\Application\chrome.exe')}}; $b=$cands | Where-Object { $_ -and (Test-Path -LiteralPath $_) } | Select-Object -First 1; if($b){Write-Output $b}"`) do set "BROWSER=%%B"

if defined BROWSER if defined FILE_URL (
  start "" "%BROWSER%" --app="%FILE_URL%"
  exit /b 0
)

start "" "%HTML%"
endlocal
