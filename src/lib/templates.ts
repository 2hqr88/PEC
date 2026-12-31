import { PEC_VERSION } from '../types/pec';
import { buildZip, strToUtf8, triggerDownload } from './zip';

const STANDALONE_PEC_URL = '/assets/aistudio/PEC_3c6f3fd7.html';
const LEEME_URL = '/assets/aistudio/LEEME_b64139b6.txt';
const GUIA_PA_URL = '/assets/aistudio/Guia_Power_Automate_PEC_c3a39ca2.txt';

function toCrlf(text: string): string {
  return text.replace(/\r?\n/g, '\r\n');
}

export function generateAbrirBat(): string {
  return toCrlf(`@echo off
setlocal EnableExtensions
chcp 65001 >nul
set "APP_DIR=%~dp0"
set "HTML=%APP_DIR%PEC.html"

if not exist "%HTML%" (
  echo [ERROR] "%HTML%" was not found.
  pause
  exit /b 1
)

set "PEC_HTML=%HTML%"
set "FILE_URL="
for /f "usebackq delims=" %%U in (\`powershell -NoProfile -Command "[Console]::OutputEncoding=[System.Text.Encoding]::UTF8; [System.Uri]::new($env:PEC_HTML).AbsoluteUri"\`) do set "FILE_URL=%%U"

set "BROWSER="
for /f "usebackq delims=" %%B in (\`powershell -NoProfile -Command "[Console]::OutputEncoding=[System.Text.Encoding]::UTF8; $q=[char]34; $cands=@(); foreach($k in @('HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\App Paths\\msedge.exe','HKCU:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\App Paths\\msedge.exe','HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\App Paths\\chrome.exe','HKCU:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\App Paths\\chrome.exe')){try{$v=(Get-ItemProperty -LiteralPath $k -ErrorAction SilentlyContinue).'(default)'; if($v){$cands+=$v.Trim($q)}}catch{}}; foreach($r in @([Environment]::GetEnvironmentVariable('ProgramFiles(x86)'),[Environment]::GetEnvironmentVariable('ProgramFiles'),[Environment]::GetEnvironmentVariable('LOCALAPPDATA'))){if($r){$cands+=(Join-Path $r 'Microsoft\\Edge\\Application\\msedge.exe'); $cands+=(Join-Path $r 'Google\\Chrome\\Application\\chrome.exe')}}; $b=$cands | Where-Object { $_ -and (Test-Path -LiteralPath $_) } | Select-Object -First 1; if($b){Write-Output $b}"\`) do set "BROWSER=%%B"

if defined BROWSER if defined FILE_URL (
  start "" "%BROWSER%" --app="%FILE_URL%"
  exit /b 0
)

start "" "%HTML%"
endlocal
`);
}

export function generateInstalarBat(): string {
  return toCrlf(`@echo off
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
if exist "%BASE%Install\\PEC.html" (
  set "SRC=%BASE%Install\\"
) else (
  set "SRC=%BASE%"
)
if not exist "%SRC%PEC.html" (
  echo [ERROR] PEC.html was not found inside Install\\ or next to this installer.
  echo Please extract the entire ZIP archive before running Install_PEC.bat.
  pause
  exit /b 1
)

for /f "usebackq delims=" %%I in (\`powershell -NoProfile -Command "[Console]::OutputEncoding=[System.Text.Encoding]::UTF8; Add-Type -AssemblyName System.Windows.Forms; $d = New-Object System.Windows.Forms.FolderBrowserDialog; $d.Description = 'Select the folder where PEC should be installed or updated (for example OneDrive\\PEC or its parent folder):'; if ($d.ShowDialog() -eq 'OK') { $d.SelectedPath }"\`) do set "PICKED=%%I"

if "%PICKED%"=="" (
  echo Installation canceled.
  pause
  exit /b 0
)

if "%PICKED:~-1%"=="\\" set "PICKED=%PICKED:~0,-1%"
for %%F in ("%PICKED%") do set "LEAF=%%~nxF"
if /I "%LEAF%"=="PEC" (
  set "DEST=%PICKED%"
) else (
  set "DEST=%PICKED%\\PEC"
)

if not exist "%DEST%" mkdir "%DEST%"

echo.
echo Installing / updating in: "%DEST%"
if /I not "%SRC%"=="%DEST%\\" (
  copy /Y "%SRC%PEC.html" "%DEST%\\PEC.html" >nul
  if exist "%SRC%Open_PEC.bat" copy /Y "%SRC%Open_PEC.bat" "%DEST%\\Open_PEC.bat" >nul
  if exist "%SRC%Update_PEC.bat" copy /Y "%SRC%Update_PEC.bat" "%DEST%\\Update_PEC.bat" >nul
  if exist "%SRC%CHANGELOG.md" copy /Y "%SRC%CHANGELOG.md" "%DEST%\\CHANGELOG.md" >nul
  if exist "%SRC%README.txt" copy /Y "%SRC%README.txt" "%DEST%\\README.txt" >nul
  if exist "%SRC%Power_Automate_Guide_PEC.txt" copy /Y "%SRC%Power_Automate_Guide_PEC.txt" "%DEST%\\Power_Automate_Guide_PEC.txt" >nul
  if exist "%SRC%PEC.ico" copy /Y "%SRC%PEC.ico" "%DEST%\\PEC.ico" >nul
)

rem Ensure data folders exist without overwriting contents
if not exist "%DEST%\\_Data" mkdir "%DEST%\\_Data"
if not exist "%DEST%\\Projects" mkdir "%DEST%\\Projects"
if not exist "%DEST%\\_Inbox" mkdir "%DEST%\\_Inbox"

rem Create Desktop shortcut pointing exactly to the installed path
set "PEC_DEST=%DEST%"
powershell -NoProfile -Command "$ErrorActionPreference='Stop'; [Console]::OutputEncoding=[System.Text.Encoding]::UTF8; $q=[char]34; $dest=[System.IO.Path]::GetFullPath($env:PEC_DEST); if($dest.Length -gt 3){$dest=$dest.TrimEnd('\\')}; $html=Join-Path $dest 'PEC.html'; $bat=Join-Path $dest 'Open_PEC.bat'; $ico=Join-Path $dest 'PEC.ico'; $uri=([System.Uri]::new($html)).AbsoluteUri; $cands=@(); foreach($k in @('HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\App Paths\\msedge.exe','HKCU:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\App Paths\\msedge.exe','HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\App Paths\\chrome.exe','HKCU:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\App Paths\\chrome.exe')){try{$v=(Get-ItemProperty -LiteralPath $k -ErrorAction SilentlyContinue).'(default)'; if($v){$cands+=$v.Trim($q)}}catch{}}; foreach($r in @([Environment]::GetEnvironmentVariable('ProgramFiles(x86)'),[Environment]::GetEnvironmentVariable('ProgramFiles'),[Environment]::GetEnvironmentVariable('LOCALAPPDATA'))){if($r){$cands+=(Join-Path $r 'Microsoft\\Edge\\Application\\msedge.exe'); $cands+=(Join-Path $r 'Google\\Chrome\\Application\\chrome.exe')}}; $browser=$cands | Where-Object { $_ -and (Test-Path -LiteralPath $_) } | Select-Object -First 1; $ws=New-Object -ComObject WScript.Shell; $desk=[Environment]::GetFolderPath('Desktop'); if(-not $desk){$desk=Join-Path $env:USERPROFILE 'Desktop'}; $lnkPath=Join-Path $desk 'PEC.lnk'; $lnk=$ws.CreateShortcut($lnkPath); if($browser){$lnk.TargetPath=$browser; $lnk.Arguments='--app=' + $q + $uri + $q; if(Test-Path -LiteralPath $ico){$lnk.IconLocation=$ico + ',0'}else{$lnk.IconLocation=$browser + ',0'}}else{$lnk.TargetPath=$bat; $lnk.Arguments=''; if(Test-Path -LiteralPath $ico){$lnk.IconLocation=$ico + ',0'}}; $lnk.WorkingDirectory=$dest; $lnk.Description='PEC - Project Expense Control'; $lnk.Save(); Write-Host ('[OK] Shortcut: ' + $lnkPath); Write-Host ('[OK] Target: ' + $lnk.TargetPath + ' ' + $lnk.Arguments); Write-Host ('[OK] Folder: ' + $lnk.WorkingDirectory)"
set "LNK_ERR=%ERRORLEVEL%"

echo.
echo [OK] PEC is ready in: "%DEST%"
if "%LNK_ERR%"=="0" (
  echo [OK] Desktop shortcut "PEC" created/updated.
) else (
  echo [WARN] Could not create the "PEC" Desktop shortcut automatically.
  echo You can launch PEC with "%DEST%\\Open_PEC.bat" or create the shortcut manually.
)
echo Your _Data, Projects, and _Inbox folders were kept intact.
echo.
set /p RUNNOW="Do you want to open PEC now? (Y/N): "
if /I "%RUNNOW%"=="Y" call "%DEST%\\Open_PEC.bat"
endlocal
`);
}

export function generateActualizarBat(repo: string, branch = 'main'): string {
  const cleanRepo = repo.trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\.git$/i, '').replace(/\/+$/, '') || '2hqr88/PEC';
  const cleanBranch = branch.trim() || 'main';
  return toCrlf(`@echo off
setlocal EnableExtensions
title Update PEC from GitHub or local ZIP

set "GITHUB_REPO=${cleanRepo}"
set "GITHUB_BRANCH=${cleanBranch}"
set "APP_DIR=%~dp0"
set "TARGET=%APP_DIR%PEC.html"
set "TMP_HTML=%TEMP%\\PEC_latest.html"

echo ========================================================
echo   PEC - Quick Update (does NOT touch _Data or Projects)
echo ========================================================
echo.

if /I "%GITHUB_REPO%"=="TU-USUARIO/TU-REPO" (
  echo [WARN] GITHUB_REPO is not configured in Update_PEC.bat yet.
  goto :TRY_LOCAL_ZIP
)

set "RAW_URL=https://raw.githubusercontent.com/%GITHUB_REPO%/%GITHUB_BRANCH%/public/assets/aistudio/PEC_3c6f3fd7.html"
set "RELEASE_URL=https://github.com/%GITHUB_REPO%/releases/latest/download/PEC.html"

echo Downloading latest version from %GITHUB_REPO% (%GITHUB_BRANCH%)...
powershell -NoProfile -Command "$ErrorActionPreference='Stop'; try { Invoke-WebRequest -UseBasicParsing -Uri ('%RAW_URL%?t=' + [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()) -OutFile '%TMP_HTML%'; exit 0 } catch { try { Invoke-WebRequest -UseBasicParsing -Uri '%RELEASE_URL%' -OutFile '%TMP_HTML%'; exit 0 } catch { Write-Host $_.Exception.Message; exit 1 } }"

if %ERRORLEVEL%==0 (
  if exist "%TARGET%" copy /Y "%TARGET%" "%APP_DIR%PEC.html.bak" >nul
  move /Y "%TMP_HTML%" "%TARGET%" >nul
  echo [OK] PEC.html updated successfully from GitHub.
  echo [OK] Previous backup saved to PEC.html.bak.
  echo Your _Data, Projects, and _Inbox folders were NOT modified.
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
    echo Your _Data, Projects, and _Inbox folders were NOT modified.
    if exist "%APP_DIR%Open_PEC.bat" call "%APP_DIR%Open_PEC.bat"
    pause
    exit /b 0
  )
)

echo [ERROR] No update package found.
echo Place PEC_Installer.zip inside "%APP_DIR%" or verify GITHUB_REPO.
pause
exit /b 1
`);
}

export function generateReleaseWorkflow(): string {
  return `name: Build and Release PEC

on:
  push:
    branches: [ main ]
    tags: [ 'v*' ]
  workflow_dispatch:

permissions:
  contents: write

jobs:
  build-and-package:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '22'
          cache: 'npm'
      - run: npm ci
      - env:
          VITE_GITHUB_REPO: \${{ github.repository }}
        run: npm run build
      - name: Package PEC_Installer.zip
        shell: bash
        run: |
          VER="$(node -p "require('./package.json').version")"
          ROOT="PEC_V\${VER}"
          rm -rf release_pkg && mkdir -p "release_pkg/\${ROOT}/Install"
          cp scripts/Install_PEC.bat "release_pkg/\${ROOT}/Install_PEC.bat"
          cp public/assets/aistudio/PEC_3c6f3fd7.html "release_pkg/\${ROOT}/Install/PEC.html"
          cp public/PEC.ico "release_pkg/\${ROOT}/Install/PEC.ico"
          cp scripts/Open_PEC.bat "release_pkg/\${ROOT}/Install/Open_PEC.bat"
          cp scripts/Update_PEC.bat "release_pkg/\${ROOT}/Install/Update_PEC.bat"
          sed -i "s|TU-USUARIO/TU-REPO|\${GITHUB_REPOSITORY}|g; s|2hqr88/PEC|\${GITHUB_REPOSITORY}|g" "release_pkg/\${ROOT}/Install/PEC.html"
          sed -i "s|TU-USUARIO/TU-REPO|\${GITHUB_REPOSITORY}|g; s|2hqr88/PEC|\${GITHUB_REPOSITORY}|g" "release_pkg/\${ROOT}/Install/Update_PEC.bat"
          cp public/assets/aistudio/LEEME_b64139b6.txt "release_pkg/\${ROOT}/Install/README.txt"
          cp public/assets/aistudio/Guia_Power_Automate_PEC_c3a39ca2.txt "release_pkg/\${ROOT}/Install/Power_Automate_Guide_PEC.txt"
          cp CHANGELOG.md "release_pkg/\${ROOT}/Install/CHANGELOG.md"
          cd release_pkg && zip -r ../PEC_Installer.zip "\${ROOT}" && cd ..
          cp "release_pkg/\${ROOT}/Install/PEC.html" ./PEC.html
          cp "release_pkg/\${ROOT}/Install/PEC.ico" ./PEC.ico
          cp "release_pkg/\${ROOT}/Install/Update_PEC.bat" ./Update_PEC.bat
      - name: Publish Release
        if: github.event_name == 'push'
        uses: softprops/action-gh-release@v2
        with:
          tag_name: \${{ startsWith(github.ref, 'refs/tags/') && github.ref_name || 'latest' }}
          files: |
            PEC_Installer.zip
            PEC.html
            PEC.ico
            Update_PEC.bat
          make_latest: "true"
`;
}

export async function downloadInstallerZip(repo: string, branch = 'main'): Promise<void> {
  const [pecRes, icoRes, leemeRes, guiaRes] = await Promise.all([
    fetch(STANDALONE_PEC_URL),
    fetch('/PEC.ico'),
    fetch(LEEME_URL),
    fetch(GUIA_PA_URL),
  ]);
  if (!pecRes.ok) throw new Error('Could not load PEC.html');
  const pecBytes = new Uint8Array(await pecRes.arrayBuffer());
  const icoBytes = icoRes.ok ? new Uint8Array(await icoRes.arrayBuffer()) : null;
  const leemeBytes = leemeRes.ok ? new Uint8Array(await leemeRes.arrayBuffer()) : strToUtf8('PEC - Project Expense Control');
  const guiaBytes = guiaRes.ok ? new Uint8Array(await guiaRes.arrayBuffer()) : strToUtf8('Power Automate Guide');

  const rootFolder = `PEC_V${PEC_VERSION}`;
  const files = [
    { name: `${rootFolder}/Install_PEC.bat`, data: strToUtf8(generateInstalarBat()) },
    { name: `${rootFolder}/Install/PEC.html`, data: pecBytes },
    ...(icoBytes ? [{ name: `${rootFolder}/Install/PEC.ico`, data: icoBytes }] : []),
    { name: `${rootFolder}/Install/Open_PEC.bat`, data: strToUtf8(generateAbrirBat()) },
    { name: `${rootFolder}/Install/Update_PEC.bat`, data: strToUtf8(generateActualizarBat(repo, branch)) },
    { name: `${rootFolder}/Install/README.txt`, data: leemeBytes },
    { name: `${rootFolder}/Install/Power_Automate_Guide_PEC.txt`, data: guiaBytes },
  ];

  const zipBlob = buildZip(files);
  triggerDownload(zipBlob, `${rootFolder}_Installer.zip`);
}

export function downloadTextFile(content: string, filename: string, mime = 'text/plain;charset=utf-8'): void {
  triggerDownload(new Blob([content], { type: mime }), filename);
}
