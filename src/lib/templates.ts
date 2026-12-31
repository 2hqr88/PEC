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
  echo [ERROR] No se encontro "%HTML%".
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
title Instalador PEC - Project Expense Control

echo ========================================================
echo   PEC - Project Expense Control  ^|  Instalador / Actualizador
echo ========================================================
echo.
echo Este instalador copia o actualiza UNICAMENTE los archivos del programa.
echo Tus carpetas _Data, Projects e _Inbox NUNCA se borran ni se modifican.
echo.

set "BASE=%~dp0"
if exist "%BASE%Install\\PEC.html" (
  set "SRC=%BASE%Install\\"
) else (
  set "SRC=%BASE%"
)
if not exist "%SRC%PEC.html" (
  echo [ERROR] No se encontro PEC.html dentro de la carpeta Install\\ ni junto a este instalador.
  echo Extrae todo el archivo ZIP antes de ejecutar Instalar_PEC.bat.
  pause
  exit /b 1
)

for /f "usebackq delims=" %%I in (\`powershell -NoProfile -Command "[Console]::OutputEncoding=[System.Text.Encoding]::UTF8; Add-Type -AssemblyName System.Windows.Forms; $d = New-Object System.Windows.Forms.FolderBrowserDialog; $d.Description = 'Selecciona la carpeta donde instalar o actualizar PEC (por ejemplo OneDrive\\PEC o la carpeta padre):'; if ($d.ShowDialog() -eq 'OK') { $d.SelectedPath }"\`) do set "PICKED=%%I"

if "%PICKED%"=="" (
  echo Instalacion cancelada.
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
echo Instalando / actualizando en: "%DEST%"
if /I not "%SRC%"=="%DEST%\\" (
  copy /Y "%SRC%PEC.html" "%DEST%\\PEC.html" >nul
  if exist "%SRC%Abrir_PEC.bat" copy /Y "%SRC%Abrir_PEC.bat" "%DEST%\\Abrir_PEC.bat" >nul
  if exist "%SRC%Actualizar_PEC.bat" copy /Y "%SRC%Actualizar_PEC.bat" "%DEST%\\Actualizar_PEC.bat" >nul
  if exist "%SRC%CHANGELOG.md" copy /Y "%SRC%CHANGELOG.md" "%DEST%\\CHANGELOG.md" >nul
  if exist "%SRC%LEEME.txt" copy /Y "%SRC%LEEME.txt" "%DEST%\\LEEME.txt" >nul
  if exist "%SRC%Guia_Power_Automate_PEC.txt" copy /Y "%SRC%Guia_Power_Automate_PEC.txt" "%DEST%\\Guia_Power_Automate_PEC.txt" >nul
  if exist "%SRC%PEC.ico" copy /Y "%SRC%PEC.ico" "%DEST%\\PEC.ico" >nul
)

rem Garantizar que las carpetas de datos existan sin sobrescribir contenido
if not exist "%DEST%\\_Data" mkdir "%DEST%\\_Data"
if not exist "%DEST%\\Projects" mkdir "%DEST%\\Projects"
if not exist "%DEST%\\_Inbox" mkdir "%DEST%\\_Inbox"

rem Crear acceso directo en Escritorio apuntando exactamente a la ruta instalada
set "PEC_DEST=%DEST%"
powershell -NoProfile -Command "$ErrorActionPreference='Stop'; [Console]::OutputEncoding=[System.Text.Encoding]::UTF8; $q=[char]34; $dest=[System.IO.Path]::GetFullPath($env:PEC_DEST); if($dest.Length -gt 3){$dest=$dest.TrimEnd('\\')}; $html=Join-Path $dest 'PEC.html'; $bat=Join-Path $dest 'Abrir_PEC.bat'; $ico=Join-Path $dest 'PEC.ico'; $uri=([System.Uri]::new($html)).AbsoluteUri; $cands=@(); foreach($k in @('HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\App Paths\\msedge.exe','HKCU:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\App Paths\\msedge.exe','HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\App Paths\\chrome.exe','HKCU:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\App Paths\\chrome.exe')){try{$v=(Get-ItemProperty -LiteralPath $k -ErrorAction SilentlyContinue).'(default)'; if($v){$cands+=$v.Trim($q)}}catch{}}; foreach($r in @([Environment]::GetEnvironmentVariable('ProgramFiles(x86)'),[Environment]::GetEnvironmentVariable('ProgramFiles'),[Environment]::GetEnvironmentVariable('LOCALAPPDATA'))){if($r){$cands+=(Join-Path $r 'Microsoft\\Edge\\Application\\msedge.exe'); $cands+=(Join-Path $r 'Google\\Chrome\\Application\\chrome.exe')}}; $browser=$cands | Where-Object { $_ -and (Test-Path -LiteralPath $_) } | Select-Object -First 1; $ws=New-Object -ComObject WScript.Shell; $desk=[Environment]::GetFolderPath('Desktop'); if(-not $desk){$desk=Join-Path $env:USERPROFILE 'Desktop'}; $lnkPath=Join-Path $desk 'PEC.lnk'; $lnk=$ws.CreateShortcut($lnkPath); if($browser){$lnk.TargetPath=$browser; $lnk.Arguments='--app=' + $q + $uri + $q; if(Test-Path -LiteralPath $ico){$lnk.IconLocation=$ico + ',0'}else{$lnk.IconLocation=$browser + ',0'}}else{$lnk.TargetPath=$bat; $lnk.Arguments=''; if(Test-Path -LiteralPath $ico){$lnk.IconLocation=$ico + ',0'}}; $lnk.WorkingDirectory=$dest; $lnk.Description='PEC - Project Expense Control'; $lnk.Save(); Write-Host ('[OK] Acceso directo: ' + $lnkPath); Write-Host ('[OK] Destino: ' + $lnk.TargetPath + ' ' + $lnk.Arguments); Write-Host ('[OK] Carpeta: ' + $lnk.WorkingDirectory)"
set "LNK_ERR=%ERRORLEVEL%"

echo.
echo [OK] PEC quedo listo en: "%DEST%"
if "%LNK_ERR%"=="0" (
  echo [OK] Acceso directo "PEC" creado/actualizado en el Escritorio.
) else (
  echo [AVISO] No se pudo crear automaticamente el acceso directo "PEC".
  echo Puedes abrir PEC con "%DEST%\\Abrir_PEC.bat" o crear el acceso directo manualmente.
)
echo Tus carpetas _Data, Projects e _Inbox se conservaron intactas.
echo.
set /p RUNNOW="Deseas abrir PEC ahora? (S/N): "
if /I "%RUNNOW%"=="S" call "%DEST%\\Abrir_PEC.bat"
endlocal
`);
}

export function generateActualizarBat(repo: string, branch = 'main'): string {
  const cleanRepo = repo.trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\.git$/i, '').replace(/\/+$/, '') || '2hqr88/PEC';
  const cleanBranch = branch.trim() || 'main';
  return toCrlf(`@echo off
setlocal EnableExtensions
title Actualizar PEC desde GitHub o ZIP local

set "GITHUB_REPO=${cleanRepo}"
set "GITHUB_BRANCH=${cleanBranch}"
set "APP_DIR=%~dp0"
set "TARGET=%APP_DIR%PEC.html"
set "TMP_HTML=%TEMP%\\PEC_latest.html"

echo ========================================================
echo   PEC - Actualizacion rapida (NO toca _Data ni Projects)
echo ========================================================
echo.

if /I "%GITHUB_REPO%"=="TU-USUARIO/TU-REPO" (
  echo [AVISO] Aun no configuraste GITHUB_REPO en Actualizar_PEC.bat.
  goto :TRY_LOCAL_ZIP
)

set "RELEASE_URL=https://github.com/%GITHUB_REPO%/releases/latest/download/PEC.html"
set "RAW_URL=https://raw.githubusercontent.com/%GITHUB_REPO%/%GITHUB_BRANCH%/public/assets/aistudio/PEC_3c6f3fd7.html"

echo Descargando ultima version desde %GITHUB_REPO% (%GITHUB_BRANCH%)...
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

echo [AVISO] No se pudo descargar desde GitHub. Buscando PEC_Instalador.zip local...

:TRY_LOCAL_ZIP
if exist "%APP_DIR%PEC_Instalador.zip" (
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
echo Coloca PEC_Instalador.zip en "%APP_DIR%" o verifica GITHUB_REPO.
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
      - name: Package PEC_Instalador.zip
        shell: bash
        run: |
          VER="$(node -p "require('./package.json').version")"
          ROOT="PEC_V\${VER}"
          rm -rf release_pkg && mkdir -p "release_pkg/\${ROOT}/Install"
          cp scripts/Instalar_PEC.bat "release_pkg/\${ROOT}/Instalar_PEC.bat"
          cp public/assets/aistudio/PEC_3c6f3fd7.html "release_pkg/\${ROOT}/Install/PEC.html"
          cp public/PEC.ico "release_pkg/\${ROOT}/Install/PEC.ico"
          cp scripts/Abrir_PEC.bat "release_pkg/\${ROOT}/Install/Abrir_PEC.bat"
          cp scripts/Actualizar_PEC.bat "release_pkg/\${ROOT}/Install/Actualizar_PEC.bat"
          sed -i "s|TU-USUARIO/TU-REPO|\${GITHUB_REPOSITORY}|g; s|2hqr88/PEC|\${GITHUB_REPOSITORY}|g" "release_pkg/\${ROOT}/Install/PEC.html"
          sed -i "s|TU-USUARIO/TU-REPO|\${GITHUB_REPOSITORY}|g; s|2hqr88/PEC|\${GITHUB_REPOSITORY}|g" "release_pkg/\${ROOT}/Install/Actualizar_PEC.bat"
          cp public/assets/aistudio/LEEME_b64139b6.txt "release_pkg/\${ROOT}/Install/LEEME.txt"
          cp public/assets/aistudio/Guia_Power_Automate_PEC_c3a39ca2.txt "release_pkg/\${ROOT}/Install/Guia_Power_Automate_PEC.txt"
          cp CHANGELOG.md "release_pkg/\${ROOT}/Install/CHANGELOG.md"
          cd release_pkg && zip -r ../PEC_Instalador.zip "\${ROOT}" && cd ..
          cp "release_pkg/\${ROOT}/Install/PEC.html" ./PEC.html
          cp "release_pkg/\${ROOT}/Install/PEC.ico" ./PEC.ico
          cp "release_pkg/\${ROOT}/Install/Actualizar_PEC.bat" ./Actualizar_PEC.bat
      - name: Publish Release
        if: github.event_name == 'push'
        uses: softprops/action-gh-release@v2
        with:
          tag_name: \${{ startsWith(github.ref, 'refs/tags/') && github.ref_name || 'latest' }}
          files: |
            PEC_Instalador.zip
            PEC.html
            PEC.ico
            Actualizar_PEC.bat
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
  if (!pecRes.ok) throw new Error('No se pudo cargar PEC.html');
  const pecBytes = new Uint8Array(await pecRes.arrayBuffer());
  const icoBytes = icoRes.ok ? new Uint8Array(await icoRes.arrayBuffer()) : null;
  const leemeBytes = leemeRes.ok ? new Uint8Array(await leemeRes.arrayBuffer()) : strToUtf8('PEC - Project Expense Control');
  const guiaBytes = guiaRes.ok ? new Uint8Array(await guiaRes.arrayBuffer()) : strToUtf8('Guia Power Automate');

  const rootFolder = `PEC_V${PEC_VERSION}`;
  const files = [
    { name: `${rootFolder}/Instalar_PEC.bat`, data: strToUtf8(generateInstalarBat()) },
    { name: `${rootFolder}/Install/PEC.html`, data: pecBytes },
    ...(icoBytes ? [{ name: `${rootFolder}/Install/PEC.ico`, data: icoBytes }] : []),
    { name: `${rootFolder}/Install/Abrir_PEC.bat`, data: strToUtf8(generateAbrirBat()) },
    { name: `${rootFolder}/Install/Actualizar_PEC.bat`, data: strToUtf8(generateActualizarBat(repo, branch)) },
    { name: `${rootFolder}/Install/LEEME.txt`, data: leemeBytes },
    { name: `${rootFolder}/Install/Guia_Power_Automate_PEC.txt`, data: guiaBytes },
  ];

  const zipBlob = buildZip(files);
  triggerDownload(zipBlob, `${rootFolder}_Instalador.zip`);
}

export function downloadTextFile(content: string, filename: string, mime = 'text/plain;charset=utf-8'): void {
  triggerDownload(new Blob([content], { type: mime }), filename);
}
