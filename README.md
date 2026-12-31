# PEC — Project Expense Control

Herramienta para controlar gastos de proyecto (requisiciones PR#, órdenes de compra PO#, cotizaciones, facturas y aprobación SAP) con carpetas organizadas en OneDrive (`_Data/`, `Projects/`, `_Inbox/`).

Este repositorio está preparado para **actualizaciones rápidas en GitHub** y genera automáticamente:

- **`PEC_Instalador.zip`**: al descomprimir crea la carpeta `PEC_V<versión>/` con **`Instalar_PEC.bat`** al frente y una subcarpeta **`Install/`** con todos los archivos necesarios (`PEC.html`, `PEC.ico` HD 16–256 px, `Abrir_PEC.bat`, `Actualizar_PEC.bat`, `CHANGELOG.md`, `LEEME.txt` y `Guia_Power_Automate_PEC.txt`).
- **`Actualizar_PEC.bat`**: actualiza únicamente `PEC.html` en tu carpeta OneDrive **sin tocar `_Data/`, `Projects/` ni `_Inbox/`** (crea respaldo en `PEC.html.bak` y abre la app).
- **`PEC_Web_Dist.zip`**: compilación web lista para desplegar en GitHub Pages, Netlify o servidor propio.
- **`CHANGELOG.md`**: historial de versiones y cambios de cada entrega (actualmente **V0.35.0**).

## Regla obligatoria: actualización de manuales

Cada vez que se actualice **PEC** (nueva función, ajuste de interfaz, cambio en flujos o incremento de versión):

1. Actualizar **ambos manuales** con los cambios correspondientes:
   - App web: `src/components/ManualView.tsx`
   - Versión offline: `#genManualView` dentro de `public/assets/aistudio/PEC_3c6f3fd7.html`
2. Sincronizar la **versión** (`PEC_VERSION` / `VERSION`) y la **fecha de emisión** (`PEC_MANUAL_DATE` / `MANUAL_DATE`) mostradas en el pie de página del manual.
3. Registrar el cambio en `CHANGELOG.md`, `src/lib/changelog.ts`, `package.json` y el `CHANGELOG` interno de `PEC.html`.

## Desarrollo local

```bash
npm install
npm run dev
```

Compilación de producción:

```bash
npm run build
```

## Cómo actualizar más rápido con GitHub

1. Conecta este proyecto a tu repositorio de GitHub y haz `git push` a la rama `main`.
2. GitHub Actions (`.github/workflows/release.yml`) compilará automáticamente la app y publicará una **Release** con `PEC_Instalador.zip`, `PEC.html` y `Actualizar_PEC.bat` ya apuntando a tu `usuario/repo`.
3. En tu PC (dentro de la carpeta donde ya tienes PEC), solo haz doble clic en **`Actualizar_PEC.bat`**. En segundos tendrás la última versión sin perder tus datos.

> **Seguridad de datos:** Ninguno de los scripts (`Instalar_PEC.bat` ni `Actualizar_PEC.bat`) elimina o sobrescribe tus carpetas `_Data`, `Projects` o `_Inbox`.

## Estructura de carpetas de datos

```text
PEC/
├── _Data/
│   ├── projects.json
│   └── PO_Format/
│       └── po-format.json
├── _Inbox/
│   └── <Hoja>/              # PDFs dejados por Power Automate
└── Projects/
    └── <Hoja>/
        ├── gastos.json
        ├── Reports/
        ├── Documents/
        └── <AAAAMMDD>-<####>_<PO#>/
            ├── Quotation/
            ├── PO/
            └── Invoice/
```

También puedes generar y descargar **`PEC_Instalador.zip`** y los scripts **`.bat`** personalizados directamente desde el panel **GitHub y Actualizaciones** dentro de la aplicación web.
