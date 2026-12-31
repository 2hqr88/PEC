# PEC — Project Expense Control

Herramienta para controlar gastos de proyecto (requisiciones PR#, órdenes de compra PO#, cotizaciones, facturas y aprobación SAP) con carpetas organizadas en OneDrive (`_Data/`, `Projects/`, `_Inbox/`).

Este repositorio está preparado para **actualizaciones rápidas en GitHub** y genera automáticamente:

- **`PEC_Instalador.zip`**: paquete completo con `PEC.html` (versión offline con PDF.js integrado), `PEC.ico` (icono HD multi-resolución 16–256 px), `Instalar_PEC.bat`, `Abrir_PEC.bat`, `Actualizar_PEC.bat`, `CHANGELOG.md`, `LEEME.txt` y `Guia_Power_Automate_PEC.txt`.
- **`Actualizar_PEC.bat`**: actualiza únicamente `PEC.html` en tu carpeta OneDrive **sin tocar `_Data/`, `Projects/` ni `_Inbox/`** (crea respaldo en `PEC.html.bak` y abre la app).
- **`PEC_Web_Dist.zip`**: compilación web lista para desplegar en GitHub Pages, Netlify o servidor propio.
- **`CHANGELOG.md`**: historial de versiones y cambios de cada entrega (actualmente **V0.31.0**).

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
