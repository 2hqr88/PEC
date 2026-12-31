import { ArrowLeft, Printer } from 'lucide-react';
import type { LangMode } from '../types/pec';
import { PEC_MANUAL_DATE, PEC_VERSION } from '../types/pec';

/*
 * MANDATORY RULE:
 * Whenever PEC is updated (any feature change or version bump),
 * update this manual AND the embedded manual inside
 * public/assets/aistudio/PEC_3c6f3fd7.html, plus PEC_MANUAL_DATE / MANUAL_DATE.
 */

interface ManualViewProps {
  lang: LangMode;
  onBack: () => void;
}

interface ManualSection {
  id: string;
  num: string;
  title: Record<LangMode, string>;
  summary: Record<LangMode, string>;
  bullets: Record<LangMode, string[]>;
  tip?: Record<LangMode, string>;
}

const SECTIONS: ManualSection[] = [
  {
    id: 'start',
    num: '01',
    title: {
      en: 'Getting Started & Folder Structure',
      es: 'Inicio y estructura de carpetas',
    },
    summary: {
      en: 'PEC stores all your projects locally inside the folder you connect (for example, OneDrive or a shared network drive).',
      es: 'PEC guarda toda la información de forma local dentro de la carpeta que conectes (por ejemplo, OneDrive o una unidad de red).',
    },
    bullets: {
      en: [
        'Open PEC in Microsoft Edge or Google Chrome and click "Connect OneDrive folder" to choose your PEC folder.',
        'PEC automatically creates and maintains three data folders: _Data (shared settings and PO format), Projects (one subfolder per expense sheet), and _Inbox (incoming PO PDFs from email).',
        'Never delete, rename, or manually move files inside _Data, Projects, or _Inbox — updates never touch those folders.',
        'On Windows, launch PEC from Open_PEC.bat or your Desktop shortcut (PEC.lnk) for a clean app window with the HD PEC icon.',
        'To install from the ZIP package, unzip it to get PEC_V<version>/ with Install_PEC.bat at the root and all program files neatly inside Install/. Double-click Install_PEC.bat, choose your destination folder, and it creates the Desktop shortcut with the HD icon automatically.',
      ],
      es: [
        'Abre PEC en Microsoft Edge o Google Chrome y haz clic en "Conectar carpeta de OneDrive" para elegir tu carpeta PEC.',
        'PEC crea y administra automáticamente tres carpetas de datos: _Data (configuración compartida y formato de PO), Projects (una subcarpeta por hoja) e _Inbox (POs recibidas por correo).',
        'Nunca borres, renombres ni muevas archivos dentro de _Data, Projects o _Inbox; las actualizaciones jamás modifican esas carpetas.',
        'En Windows, abre PEC desde Open_PEC.bat o el acceso directo del escritorio (PEC.lnk) para usarlo en ventana dedicada con el icono HD.',
        'Para instalar desde el ZIP, descomprímelo y verás la carpeta PEC_V<versión>/ con Install_PEC.bat afuera y todos los archivos del programa dentro de Install/. Haz doble clic en Install_PEC.bat, elige dónde alojar PEC y creará automáticamente el acceso directo con su icono HD.',
      ],
    },
    tip: {
      en: 'Keep only one active PEC installation folder on your PC to avoid confusion when syncing OneDrive.',
      es: 'Procura mantener una sola carpeta de instalación activa en tu equipo para evitar confusiones con OneDrive.',
    },
  },
  {
    id: 'tabs',
    num: '02',
    title: {
      en: 'Project Sheets & Main Menu',
      es: 'Hojas de proyecto y menú principal',
    },
    summary: {
      en: 'Each project has its own sheet tab. Use the prominent bordered menu bar to switch smoothly between views.',
      es: 'Cada proyecto tiene su propia pestaña. Usa la barra de menú con botones con borde para cambiar entre vistas.',
    },
    bullets: {
      en: [
        'Click "+ New sheet" to create a new project expense sheet with its own folder, budget, lines, and settings.',
        'Expenses: daily capture table, KPI strip, filters, PDF attachments, and approval status.',
        'Dashboard: visual summary of Net Value with PO vs. Invoiced vs. Authorized, broken down by Assy Line.',
        'Settings: sheet-level configuration (project metadata, currencies, exchange rates, Assy Lines, Documents, and Trash).',
        'Top-right icons: General Settings (PO Format, Documentation, Language, Theme, Updates) and the Refresh PEC icon (reloads current folder data without checking software updates).',
        'Navigation: the Back button always returns to the exact previous screen you were working on, while clicking the PEC logo (top-left) returns directly to your active project expense sheet.',
      ],
      es: [
        'Haz clic en "+ Nueva hoja" para crear un proyecto con su propia carpeta, presupuesto, líneas y configuración.',
        'Gastos: tabla diaria de captura, indicadores KPI, filtros, PDFs adjuntos y estatus de aprobación.',
        'Tablero: resumen visual de Valor Neto con PO vs. Facturado vs. Autorizado por línea de ensamble.',
        'Configuración: ajustes propios de la hoja (datos del proyecto, monedas, tipos de cambio, líneas, Documentos y Papelera).',
        'Botones superiores derechos: Configuración general (Formato de PO, Documentación, Idioma, Tema, Actualizaciones) y Recargar PEC (solo recarga los datos de la carpeta conectada).',
        'Navegación: el botón Regresar siempre te devuelve a la pantalla anterior exacta, mientras que el logo de PEC (arriba a la izquierda) regresa directo a la hoja de gastos del proyecto activo.',
      ],
    },
  },
  {
    id: 'expenses',
    num: '03',
    title: {
      en: 'Expenses Table & PDFs',
      es: 'Tabla de gastos y manejo de PDFs',
    },
    summary: {
      en: 'Track every purchase from quotation to SAP approval with automatic currency conversion and instant alerts.',
      es: 'Controla cada compra desde la cotización hasta la aprobación SAP con conversión automática de moneda y alertas.',
    },
    bullets: {
      en: [
        'Click "New Expense" to capture Station/Line, Supplier, Activity, Net Value (without tax), currency (USD/EUR/MXN), PR#, and PO#.',
        'Drag and drop PDFs directly onto Quotation, PO#, or Invoice cells — or click "+ PDF" to browse. Dropping a PO PDF automatically reads the PO# and details using your trained format.',
        'Every attached invoice receives a fixed number formatted as (01), (02), etc., paired with its upload date in the Invoice Date column. Replacing an invoice updates only its date while keeping its exact number and position.',
        'Click any underlined Line / Station name (e.g., Sta05) to open its details pop-up showing saved WBS, CTN, and Cost Center / Internal Order, each with a one-click Copy button.',
        'SAP Approval shows the exact approval date and HH:MM time in two compact lines. Once an invoice PDF is attached, change the status to "Yes" to stamp the approval.',
        'Use the search box and filters (Stations/Lines, PO without invoice, Invoiced, PR without PO, No PO, Overdue alerts, Pending review) to find records immediately.',
        'Red highlights warn about duplicate PR#/PO# numbers or POs without an invoice after 15+ days.',
      ],
      es: [
        'Haz clic en "Nuevo gasto" para capturar Estación/Línea, Proveedor, Actividad, Valor Neto (sin impuestos), moneda (USD/EUR/MXN), PR# y PO#.',
        'Arrastra y suelta PDFs directamente sobre las celdas de Cotización, PO# o Factura — o usa "+ PDF". Al subir el PDF de la PO, PEC lee automáticamente el PO# y sus datos.',
        'Cada factura adjunta recibe un número fijo en formato (01), (02), etc., vinculado con su fecha en la columna Fecha de factura. Al reemplazar una factura solo se actualiza su fecha, conservando su número y posición.',
        'Haz clic en cualquier nombre de Línea / Estación subrayado (ej. Sta05) para ver su pop-up con WBS, CTN y Centro de Costos / Orden Interna, cada uno con botón Copiar.',
        'Aprobación SAP muestra fecha y hora (HH:MM) en dos renglones compactos. Cuando exista factura adjunta, cambia el estado a "Sí" para registrar la aprobación.',
        'Usa el buscador y los filtros (Estaciones/Líneas, PO sin factura, Facturado, PR sin PO, Sin PO, Alertas vencidas y Pendiente de revisión).',
        'Los resaltados en rojo avisan sobre PR#/PO# duplicados o POs sin factura con 15 o más días.',
      ],
    },
  },
  {
    id: 'dashboard',
    num: '04',
    title: {
      en: 'Dashboard, Exports & Backups',
      es: 'Tablero, exportaciones y respaldos',
    },
    summary: {
      en: 'Monitor budget consumption in real time and share clean reports with your team.',
      es: 'Monitorea el avance del presupuesto en tiempo real y comparte reportes claros con tu equipo.',
    },
    bullets: {
      en: [
        'The stacked progress bar compares Authorized budget against Net Value with PO (blue) and Net Value Invoiced (green).',
        'Below that bar, expand "Monthly spending timeline" to view a color-coded cumulative bar by month against your Authorized amount (separate bar per year, starting at the first expense month through December and restarting in January for each new year). It starts collapsed by default and remembers how you last left it.',
        'Click the copy icon next to CapEx ID, OpEx ID, RFC, or any WBS in the table to copy the code straight to your clipboard.',
        'Export CSV opens your expense list cleanly in Excel. Report generates a formatted printable summary you can save as PDF.',
        'Export Project bundles the active sheet and all its PDFs into a single backup archive; Import Project restores it safely as a sheet.',
      ],
      es: [
        'La barra de progreso apilada compara el presupuesto Autorizado frente al Valor Neto con PO (azul) y Facturado (verde).',
        'Debajo de esa barra, despliega "Línea de tiempo de gastos mensuales" para ver el gasto acumulado por mes y por color respecto al monto Autorizado (con una barra por año: desde el primer mes de gasto hasta diciembre, iniciando nueva barra en enero). Inicia contraída por defecto y recuerda si la dejaste abierta o cerrada.',
        'Usa el icono de copiar junto a CapEx ID, OpEx ID, RFC o cualquier WBS para copiar el código al portapapeles.',
        'Exportar CSV genera la lista lista para abrir en Excel. Reporte crea un resumen imprimible que puedes guardar como PDF.',
        'Exportar proyecto empaqueta la hoja activa y todos sus PDFs en un respaldo; Importar proyecto lo restaura de forma segura.',
      ],
    },
  },
  {
    id: 'sheet-settings',
    num: '05',
    title: {
      en: 'Project Settings',
      es: 'Configuración del proyecto',
    },
    summary: {
      en: 'Customize every sheet independently without affecting other projects.',
      es: 'Personaliza cada hoja de forma independiente sin afectar a los demás proyectos.',
    },
    bullets: {
      en: [
        'Expense Sheet: project name, Leader, Project number, RFC, CapEx/OpEx IDs, base investment currency, exchange rates, Authorized amount, and optional Forecast.',
        'Lines / Stations: add, rename, or remove Assy Lines (up to 20 characters each) and assign WBS, CTN, and Cost Center / Internal Order.',
        'Documents: attach reference files (CapEx, OpEx, Customer PO, CForm, WI, etc.) stored inside the project folder.',
        'Trash: deleted expenses are moved here first so you can restore them anytime before permanently removing them.',
      ],
      es: [
        'Hoja de gastos: nombre del proyecto, Líder, Número de proyecto, RFC, IDs CapEx/OpEx, moneda base, tipos de cambio, Autorizado y Pronóstico opcional.',
        'Líneas / Estaciones: agrega, renombra o quita líneas (máx. 20 caracteres) y asigna WBS, CTN y Centro de Costos / Orden Interna.',
        'Documentos: adjunta archivos de referencia (CapEx, OpEx, PO de cliente, CForm, WI, etc.) guardados dentro de la carpeta del proyecto.',
        'Papelera: los gastos eliminados se guardan aquí primero para poder restaurarlos antes de borrarlos definitivamente.',
      ],
    },
  },
  {
    id: 'general',
    num: '06',
    title: {
      en: 'General Settings & PO Format',
      es: 'Configuración general y formato de PO',
    },
    summary: {
      en: 'Global options that apply across all sheets in PEC.',
      es: 'Opciones globales que aplican a todas las hojas dentro de PEC.',
    },
    bullets: {
      en: [
        'PO Format: upload one sample PO PDF and click each field (PO#, PR#, Supplier, Currency, Net Value) to teach PEC your company layout.',
        'PEC Documentation: opens the document library with this user manual and reserved spaces for future guides, ready to read in English or Spanish and print/save as PDF.',
        'Language: switches the entire interface and manual immediately between English and Spanish.',
        'Theme: choose Automatic, High contrast, Light, Dark, or Frutiger Aero.',
        'Updates: placed after Theme with a cloud-download icon to separate software updates from the header Refresh button.',
      ],
      es: [
        'Formato de PO: sube una PO PDF de ejemplo y haz clic en cada campo (PO#, PR#, Proveedor, Moneda, Valor Neto) para enseñarle a PEC el diseño de tu empresa.',
        'Documentación de PEC: abre la biblioteca de documentos con este manual de uso y espacios reservados para futuras guías, en español o inglés y listo para imprimir o guardar como PDF.',
        'Idioma: cambia al instante toda la interfaz y este manual entre español e inglés.',
        'Tema: elige Automático, Alto contraste, Claro, Oscuro o Frutiger Aero.',
        'Actualizaciones: ubicada después de Tema con icono de descarga en la nube para distinguirla claramente del botón Recargar del encabezado.',
      ],
    },
  },
  {
    id: 'updates',
    num: '07',
    title: {
      en: 'Updates, Safety Backups & Version History',
      es: 'Actualizaciones, respaldos e historial',
    },
    summary: {
      en: 'PEC checks GitHub for newer releases and protects your data and installation folder during every update.',
      es: 'PEC consulta GitHub para detectar versiones nuevas y protege tus datos y la ubicación de instalación en cada actualización.',
    },
    bullets: {
      en: [
        'Open General Settings → Updates to see your installed version, the exact folder currently running, and whether a newer version is available.',
        'Click "Update" to download the latest PEC.html. A safety backup (PEC.html.bak) is created automatically, and _Data, Projects, and _Inbox are never touched.',
        'Location protection: if the connected folder does not match the exact copy you opened (even when two folders are both named "PEC"), PEC stops and lets you pick the right folder before overwriting.',
        'Use "From file" to apply a downloaded PEC.html or PEC_Installer.zip manually, and "Version history" to read release notes for every version.',
        'After updating, click "Restart PEC" to load the newly installed version.',
      ],
      es: [
        'Abre Configuración general → Actualizaciones para ver tu versión instalada, la ruta exacta que estás ejecutando y si hay una versión nueva disponible.',
        'Haz clic en "Actualizar" para descargar el último PEC.html. Se crea un respaldo automático (PEC.html.bak) y nunca se tocan _Data, Projects ni _Inbox.',
        'Protección de ubicación: si la carpeta conectada no coincide con la copia que abriste (incluso si ambas se llaman "PEC"), PEC se detiene y te deja elegir la carpeta correcta.',
        'Usa "Desde archivo" para instalar manualmente un PEC.html o PEC_Installer.zip, e "Historial" para consultar los cambios de cada versión.',
        'Al terminar, pulsa "Reiniciar PEC" para cargar la nueva versión.',
      ],
    },
  },
  {
    id: 'inbox',
    num: '08',
    title: {
      en: 'Email PO Inbox (_Inbox)',
      es: 'Bandeja de POs desde correo (_Inbox)',
    },
    summary: {
      en: 'Automatically import PO PDFs saved by Power Automate into your project sheets.',
      es: 'Importa automáticamente las POs en PDF guardadas por Power Automate hacia tus hojas de proyecto.',
    },
    bullets: {
      en: [
        'When your email rule saves PDFs into the _Inbox folder, PEC detects them automatically and displays a badge counter.',
        'Click "Email POs" to review each PDF, verify the extracted fields, and assign it directly to a project expense.',
        'Refer to Power_Automate_Guide_PEC.txt inside the installer package to configure the Outlook → OneDrive flow.',
      ],
      es: [
        'Cuando tu regla de correo guarda PDFs dentro de _Inbox, PEC los detecta automáticamente y muestra un contador en la barra.',
        'Haz clic en "POs de correo" para revisar cada PDF, confirmar los datos leídos y asignarlo a un gasto de proyecto.',
        'Consulta Power_Automate_Guide_PEC.txt dentro del paquete instalador para configurar el flujo Outlook → OneDrive.',
      ],
    },
  },
  {
    id: 'tips',
    num: '09',
    title: {
      en: 'Shortcuts & Best Practices',
      es: 'Atajos y buenas prácticas',
    },
    summary: {
      en: 'Small habits that keep your project expense tracking fast, clean, and reliable.',
      es: 'Recomendaciones prácticas para mantener tu control de gastos rápido, ordenado y confiable.',
    },
    bullets: {
      en: [
        'Press Esc to close pop-ups, line detail cards, or open dialogs immediately.',
        'Use Print / Save as PDF in this manual to generate a shareable PDF copy with the PEC logo, version, and issue date.',
        'Wait for OneDrive sync to show the green checkmark before closing your laptop when sharing a project folder across computers.',
        'Export a Project backup before major budget reviews or handovers.',
      ],
      es: [
        'Presiona Esc para cerrar pop-ups, tarjetas de detalle de línea o ventanas abiertas al instante.',
        'Usa Imprimir / Guardar como PDF en este manual para generar un PDF con el logo oficial, la versión y la fecha de emisión.',
        'Espera a que OneDrive termine de sincronizar antes de cerrar tu equipo si compartes la carpeta entre varias computadoras.',
        'Exporta un respaldo del proyecto antes de revisiones importantes de presupuesto o entregas.',
      ],
    },
  },
];

export function ManualView({ lang, onBack }: ManualViewProps) {
  const es = lang === 'es';

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      {/* Screen-only action bar */}
      <div className="pec-no-print flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="pec-surface inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium hover:bg-[var(--pec-subtle)] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{es ? 'Volver' : 'Back'}</span>
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90 cursor-pointer"
          style={{ backgroundColor: 'var(--pec-accent)' }}
        >
          <Printer className="h-4 w-4" />
          <span>{es ? 'Imprimir / Guardar como PDF' : 'Print / Save as PDF'}</span>
        </button>
      </div>

      {/* Printable editorial manual document */}
      <article className="pec-manual-doc pec-surface rounded-2xl border p-6 shadow-sm sm:p-10">
        {/* Document Header with official PEC logo top-left */}
        <header className="flex flex-col gap-5 border-b-2 pb-6 sm:flex-row sm:items-center sm:justify-between" style={{ borderColor: 'var(--pec-accent)' }}>
          <div className="flex items-center gap-4">
            <svg
              viewBox="0 0 230 100"
              width="136"
              height="59"
              role="img"
              aria-label="PEC - Project Expense Control"
              className="shrink-0"
            >
              <rect
                x="2.25"
                y="2.25"
                width="225.5"
                height="95.5"
                rx="16"
                fill="var(--pec-subtle)"
                stroke="var(--pec-accent)"
                strokeWidth="4.5"
              />
              <text
                x="24"
                y="46"
                fill="var(--pec-accent)"
                style={{ font: '800 38px "Plus Jakarta Sans", Segoe UI, Arial, sans-serif' }}
              >
                PEC
              </text>
              <rect x="24" y="56" width="109" height="8" rx="4" fill="var(--pec-accent)" />
              <rect x="133" y="56" width="73" height="8" rx="4" fill="var(--pec-ok-bar)" />
              <text
                x="24"
                y="84"
                textLength="182"
                lengthAdjust="spacingAndGlyphs"
                fill="var(--pec-text)"
                style={{ font: '600 15px "Plus Jakarta Sans", Segoe UI, Arial, sans-serif' }}
              >
                Project Expense Control
              </text>
            </svg>

            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.14em]" style={{ color: 'var(--pec-accent)' }}>
                {es ? 'Documentación oficial' : 'Official documentation'}
              </div>
              <h1 className="mt-0.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
                {es ? 'Manual de uso de PEC' : 'PEC User Manual'}
              </h1>
              <p className="mt-1 text-xs text-[var(--pec-muted)] sm:text-sm">
                {es
                  ? 'Guía práctica para administrar presupuestos, POs, facturas y reportes.'
                  : 'Practical guide to managing budgets, POs, invoices, and reports.'}
              </p>
            </div>
          </div>
        </header>

        {/* Quick Table of Contents */}
        <nav className="pec-subtle mt-6 rounded-xl border p-4">
          <div className="mb-2.5 text-xs font-bold uppercase tracking-wider text-[var(--pec-muted)]">
            {es ? 'Contenido' : 'Contents'}
          </div>
          <div className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
            {SECTIONS.map((sec) => (
              <a
                key={sec.id}
                href={`#manual-${sec.id}`}
                className="flex items-center gap-2 rounded-md px-2 py-1 text-xs font-medium transition-colors hover:bg-[var(--pec-surface)] hover:text-[var(--pec-accent)]"
              >
                <span className="font-mono-num text-[11px] font-bold" style={{ color: 'var(--pec-accent)' }}>
                  {sec.num}
                </span>
                <span className="truncate">{sec.title[lang]}</span>
              </a>
            ))}
          </div>
        </nav>

        {/* Sections */}
        <div className="mt-8 space-y-6">
          {SECTIONS.map((sec) => (
            <section
              key={sec.id}
              id={`manual-${sec.id}`}
              className="pec-manual-section scroll-mt-6 rounded-xl border border-[var(--pec-border)] p-5"
            >
              <div className="flex items-baseline gap-3">
                <span
                  className="font-mono-num inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold text-white"
                  style={{ backgroundColor: 'var(--pec-accent)' }}
                >
                  {sec.num}
                </span>
                <h2 className="text-lg font-bold tracking-tight">{sec.title[lang]}</h2>
              </div>

              <p className="mt-2.5 text-sm text-[var(--pec-muted)]">{sec.summary[lang]}</p>

              <ul className="mt-3 space-y-2 text-sm leading-relaxed">
                {sec.bullets[lang].map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: 'var(--pec-ok-bar)' }}
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              {sec.tip && (
                <div
                  className="mt-4 rounded-lg border-l-4 px-3.5 py-2.5 text-xs leading-relaxed"
                  style={{
                    backgroundColor: 'var(--pec-subtle)',
                    borderColor: 'var(--pec-accent)',
                  }}
                >
                  <strong className="font-bold">{es ? 'Recomendación: ' : 'Tip: '}</strong>
                  <span>{sec.tip[lang]}</span>
                </div>
              )}
            </section>
          ))}
        </div>

        {/* Document Footer: Left = PEC Version | Right = Issue Date */}
        <footer className="pec-manual-footer mt-10 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--pec-border)] pt-4 text-xs text-[var(--pec-muted)]">
          <div className="font-mono-num font-semibold">
            {es ? `Manual correspondiente a PEC V${PEC_VERSION}` : `Manual for PEC Version V${PEC_VERSION}`}
          </div>
          <div className="font-mono-num">
            {es ? `Fecha de emisión: ${PEC_MANUAL_DATE}` : `Issued: ${PEC_MANUAL_DATE}`}
          </div>
        </footer>
      </article>
    </div>
  );
}
