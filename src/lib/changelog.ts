import type { LangMode } from '../types/pec';

export interface ChangelogEntry {
  version: string;
  date: string;
  changes: Record<LangMode, string[]>;
}

export const PEC_CHANGELOG: ChangelogEntry[] = [
  {
    version: '0.31.0',
    date: '2026-12-31',
    changes: {
      en: [
        'Header refresh button now only reloads app data and connected folder state (no software updates).',
        'Moved Updates card after Theme in General Settings with a distinct cloud-download code update icon.',
        'Added crisp multi-size Windows icon (PEC.ico 16–256px) and 256×256 favicon for sharp taskbar display.',
        'Added version tracking (CHANGELOG.md, package.json) and in-app version history view.',
      ],
      es: [
        'El botón de recargar del encabezado ahora solo recarga los datos y la carpeta conectada (sin buscar actualizaciones de software).',
        'Se movió la tarjeta Actualizaciones después de Tema en Configuración general con un icono distinto de descarga de software.',
        'Nuevo icono HD multi-resolución para Windows (PEC.ico 16–256 px) y favicon 256×256 sin pixelación en la barra de tareas.',
        'Control de versiones activo (CHANGELOG.md, package.json) y botón de historial dentro de Actualizaciones.',
      ],
    },
  },
  {
    version: '0.30.0',
    date: '2026-12-31',
    changes: {
      en: [
        'Simplified Updates tile to button-only zero-config mode; GitHub repo is baked automatically on release.',
        'Fixed Restart PEC button visibility so it only appears after an update finishes.',
      ],
      es: [
        'Tarjeta Actualizaciones simplificada a solo botones sin pedir usuario ni repositorio de GitHub.',
        'Corregido el botón Reiniciar PEC para que solo aparezca después de completar una actualización.',
      ],
    },
  },
  {
    version: '0.29.0',
    date: '2026-12-30',
    changes: {
      en: [
        'Added Updates card inside General Settings with installed/available version check and Restart PEC button.',
        'Fixed Windows desktop shortcut (PEC.lnk) to launch from the exact installed folder.',
      ],
      es: [
        'Se agregó la tarjeta Actualizaciones en Configuración general con detección de versión y botón Reiniciar PEC.',
        'Se corrigió el acceso directo del escritorio (PEC.lnk) para abrir desde la carpeta instalada.',
      ],
    },
  },
  {
    version: '0.28.0',
    date: '2026-12-29',
    changes: {
      en: [
        'Added GitHub Actions release workflow, .bat scripts, and downloadable PEC_Instalador.zip package.',
        'SAP Approval column now shows date and HH:MM on two compact lines.',
      ],
      es: [
        'Flujo automático de GitHub Releases, scripts .bat y paquete descargable PEC_Instalador.zip.',
        'La columna Aprobación SAP ahora muestra fecha y hora (HH:MM) en dos renglones.',
      ],
    },
  },
  {
    version: '0.25.0',
    date: '2026-12-08',
    changes: {
      en: [
        'Initial Project Expense Control release with PDF PO parsing, multi-currency totals, reports, EN/ES and themes.',
      ],
      es: [
        'Versión inicial de Project Expense Control con lectura de PO PDF, multimoneda, reportes, idiomas EN/ES y temas.',
      ],
    },
  },
];
