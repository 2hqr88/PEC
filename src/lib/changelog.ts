import type { LangMode } from '../types/pec';

export interface ChangelogEntry {
  version: string;
  date: string;
  changes: Record<LangMode, string[]>;
}

export const PEC_CHANGELOG: ChangelogEntry[] = [
  {
    version: '0.37.0',
    date: '2026-12-31',
    changes: {
      en: [
        'Added a collapsible Monthly spending timeline right after the Net Value vs Authorized bar in Dashboard, with a color-coded cumulative bar per month and separate bars per year (first expense month through Dec, restarting in Jan). Collapsed by default and remembers its last state per project.',
        'Numbered attached invoices as (01), (02), etc., paired with their matching upload date in the Invoice Date column (and CSV/report exports).',
        'Replacing an invoice now updates only its date while keeping its exact number and position.',
        'Updated both user manuals.',
      ],
      es: [
        'Se agregó la Línea de tiempo de gastos mensuales desplegable justo debajo de la barra Valor neto vs Autorizado en el Tablero, con barra acumulable por colores de cada mes y una barra separada por año (desde el primer mes de gasto hasta diciembre, reiniciando en enero). Inicia contraída por defecto y recuerda su estado por proyecto.',
        'Las facturas adjuntas ahora se numeran como (01), (02), etc., vinculadas con su fecha correspondiente en la columna Fecha de factura (y en CSV/reporte).',
        'Al reemplazar una factura solo se actualiza su fecha, conservando su número y posición exactos.',
        'Se actualizaron ambos manuales.',
      ],
    },
  },
  {
    version: '0.36.0',
    date: '2026-12-31',
    changes: {
      en: [
        'Standardized all installer, package, script, and doc filenames and .bat messages in English: PEC_Installer.zip (PEC_V0.36.0_Installer.zip), Install_PEC.bat, Open_PEC.bat, Update_PEC.bat, README.txt, and Power_Automate_Guide_PEC.txt.',
        'Kept backward compatibility for legacy Actualizar_PEC.bat and PEC_Instalador.zip and left all data folders (_Data, Projects, _Inbox, Documents, Quotation, PO, Invoice) untouched.',
        'Updated both user manuals.',
      ],
      es: [
        'Se estandarizaron todos los nombres del instalador, scripts y documentos (y mensajes de los .bat) en inglés: PEC_Installer.zip (PEC_V0.36.0_Installer.zip), Install_PEC.bat, Open_PEC.bat, Update_PEC.bat, README.txt y Power_Automate_Guide_PEC.txt.',
        'Se mantiene compatibilidad con Actualizar_PEC.bat y PEC_Instalador.zip antiguos; las carpetas _Data, Projects, _Inbox, Documents, Quotation, PO e Invoice no se modificaron.',
        'Se actualizaron ambos manuales.',
      ],
    },
  },
  {
    version: '0.35.2',
    date: '2026-12-31',
    changes: {
      en: [
        'Back button now strictly returns to the exact previous screen you were working on; clicking the PEC logo takes you straight home to your active project/expense sheet.',
        'Updated both user manuals.',
      ],
      es: [
        'El botón Regresar ahora vuelve estrictamente a la pantalla anterior exacta; hacer clic en el logo de PEC te lleva directo al inicio del proyecto u hoja de gastos activa.',
        'Se actualizaron ambos manuales.',
      ],
    },
  },
  {
    version: '0.35.1',
    date: '2026-12-31',
    changes: {
      en: [
        'Added 4 translucent dashed placeholder slots inside PEC Documentation next to Manual for upcoming documents.',
        'Updated both user manuals.',
      ],
      es: [
        'Se agregaron 4 espacios semitransparentes con borde punteado dentro de Documentación de PEC junto al Manual para próximos documentos.',
        'Se actualizaron ambos manuales.',
      ],
    },
  },
  {
    version: '0.35.0',
    date: '2026-12-31',
    changes: {
      en: [
        'Simplified the installer ZIP layout: unzipping creates PEC_V0.35.0/ with only Instalar_PEC.bat at the root and all runtime files neatly inside Install/.',
        'Updated both user manuals with the new installer instructions.',
      ],
      es: [
        'Se simplificó la estructura del ZIP instalador: al descomprimir crea PEC_V0.35.0/ con solo Instalar_PEC.bat al frente y los demás archivos dentro de la carpeta Install/.',
        'Se actualizaron ambos manuales con las nuevas instrucciones de instalación.',
      ],
    },
  },
  {
    version: '0.34.0',
    date: '2026-12-31',
    changes: {
      en: [
        'Added a modern, clean, printable PEC User Manual linked from General Settings → PEC Documentation → Manual (official logo top-left, bilingual EN/ES, version + issue date footer).',
        'Established a mandatory rule to keep both manuals updated on every future PEC release.',
      ],
      es: [
        'Se agregó un Manual de uso moderno y limpio en Configuración general → Documentación de PEC → Manual (logo oficial arriba a la izquierda, bilingüe ES/EN, imprimir/PDF y pie de página con versión y fecha de emisión).',
        'Se estableció la regla obligatoria de actualizar ambos manuales en cada nueva versión de PEC.',
      ],
    },
  },
  {
    version: '0.33.3',
    date: '2026-12-31',
    changes: {
      en: [
        'Added a Copy button next to every field (WBS, CTN, Cost Center / Internal Order) inside the Line/Station popover in the Expenses table, matching Dashboard.',
      ],
      es: [
        'Se agregó el botón Copiar junto a cada campo (WBS, CTN, Centro de Costos / Orden Interna) en el pop-up de Línea/Estación de la tabla de Gastos, igual que en Tablero.',
      ],
    },
  },
  {
    version: '0.33.2',
    date: '2026-12-31',
    changes: {
      en: [
        'Updates now show the exact running folder and verify that the connected folder matches the open PEC copy (even when two folders are both named "PEC").',
        'If they do not match, PEC stops before overwriting and lets you select the exact running folder directly.',
      ],
      es: [
        'Ahora el actualizador muestra la ruta exacta desde donde abriste PEC y verifica que la carpeta conectada corresponda a esa misma copia (incluso si ambas carpetas se llaman "PEC").',
        'Si no coinciden, se detiene antes de sobrescribir y te permite elegir directamente la carpeta correcta.',
      ],
    },
  },
  {
    version: '0.33.1',
    date: '2026-12-31',
    changes: {
      en: [
        'Fixed "Could not download update." error caused by the HD embedded favicon pushing "PEC" past the first 1 KB during HTML validation.',
        'Added a <!-- PEC --> marker in <head> so older installed versions (V0.31/V0.32) can update smoothly, and added cache-busting to GitHub raw fetches.',
      ],
      es: [
        'Se corrigió el error "Could not download update." causado porque el icono HD incrustado desplazaba la palabra "PEC" fuera del primer KB en la validación.',
        'Se agregó la marca <!-- PEC --> en el encabezado para que versiones anteriores (V0.31/V0.32) también puedan actualizarse, además de evitar caché antiguo de GitHub.',
      ],
    },
  },
  {
    version: '0.33.0',
    date: '2026-12-31',
    changes: {
      en: [
        'Added PEC Documentation tile in General Settings with a submenu starting with the Manual item (placeholder ready for the user guide).',
      ],
      es: [
        'Se agregó la tarjeta Documentación de PEC en Configuración general con su submenú inicial incluyendo Manual (sin enlace por ahora, lista para agregar la guía).',
      ],
    },
  },
  {
    version: '0.32.0',
    date: '2026-12-31',
    changes: {
      en: [
        'Redesigned Expenses, Dashboard, and Settings tabs into a prominent bordered button menu bar with icons and bold active styling.',
      ],
      es: [
        'Las pestañas Gastos, Tablero y Configuración ahora son un menú claro de botones con borde, iconos, texto más grande en negrita y resaltado en la pestaña activa.',
      ],
    },
  },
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
