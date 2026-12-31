# Changelog — PEC (Project Expense Control)

Todos los cambios importantes de **PEC** se registran en este archivo.
El formato sigue [Semantic Versioning](https://semver.org/lang/es/).

## [0.37.0] - 2026-12-31
### Agregado
- **Línea de tiempo mensual desplegable en Tablero (Dashboard)**: nuevo menú desplegable justo debajo de la barra **Valor neto vs Autorizado** con barra acumulable por colores de cada mes respecto al monto autorizado. Si el proyecto abarca más de un año, separa una barra por año (desde el primer mes de gastos hasta diciembre, iniciando nueva barra en enero). Inicia contraído por defecto y recuerda su estado abierto/cerrado por proyecto.
- **Numeración y fecha vinculada en Facturas**: cada factura adjunta en la tabla de **Gastos** ahora se identifica como **`(01)`**, **`(02)`**, etc., vinculada a su fecha en **Fecha de factura** (y en CSV/reporte).

### Corregido
- **Reemplazo de facturas**: al reemplazar una factura existente en `PEC.html` o en la app web, ahora se **actualiza únicamente su fecha** al día del reemplazo, conservando exactamente su número y posición.
- **Manuales actualizados** (app web y `PEC.html`) siguiendo la regla obligatoria de mantenimiento.

## [0.36.0] - 2026-12-31
### Cambiado
- **Nombres del instalador y scripts estandarizados en inglés**: `PEC_Installer.zip` (descarga interna `PEC_V0.36.0_Installer.zip`), `Install_PEC.bat`, `Open_PEC.bat`, `Update_PEC.bat`, `README.txt` y `Power_Automate_Guide_PEC.txt`, junto con los mensajes de consola de los scripts `.bat`.
- **Compatibilidad hacia atrás**: se mantiene detección de `Actualizar_PEC.bat` y `PEC_Instalador.zip` antiguos en el actualizador para instalaciones previas.
- **Carpetas de datos intactas**: `_Data`, `Projects`, `_Inbox`, `Documents`, `Quotation`, `PO` e `Invoice` no se modificaron.
- **Manuales actualizados** (app web y `PEC.html`) siguiendo la regla obligatoria de mantenimiento.

## [0.35.2] - 2026-12-31
### Mejorado
- **Navegación con botón Regresar y Logo de PEC**: el botón **Regresar / Volver** ahora te devuelve exclusivamente a la **pantalla anterior** donde estabas trabajando (por ejemplo: Manual → Documentación → Configuración general → la pestaña exacta previa), mientras que hacer clic en el **logo de PEC** te lleva directo al inicio del **proyecto u hoja de gastos activa** (tanto en la app web como en `PEC.html`).
- **Manuales actualizados** siguiendo la regla obligatoria de mantenimiento.

## [0.35.1] - 2026-12-31
### Agregado
- **Espacios reservados en Documentación de PEC**: junto al **Manual** ahora se muestran 4 espacios semitransparentes con borde punteado reservados para próximos documentos (tanto en la app web como en `PEC.html`).
- **Manuales actualizados** siguiendo la regla obligatoria de mantenimiento.

## [0.35.0] - 2026-12-31
### Cambiado
- **Instalador ZIP más simple y ordenado**: al descomprimir el ZIP se crea una carpeta llamada **`PEC_V0.35.0`** (con la versión actual) que contiene únicamente **`Instalar_PEC.bat`** al frente y una subcarpeta **`Install/`** con todos los archivos necesarios (`PEC.html`, `PEC.ico`, `Abrir_PEC.bat`, `Actualizar_PEC.bat`, `CHANGELOG.md`, `LEEME.txt` y `Guia_Power_Automate_PEC.txt`). El instalador mantiene el mismo flujo de elegir la carpeta de destino y crear el acceso directo con el icono HD.
- **Manuales actualizados** (app web y `PEC.html`) siguiendo la regla obligatoria de mantenimiento.

## [0.34.0] - 2026-12-31
### Agregado
- **Manual de uso de PEC**: nuevo manual moderno y limpio integrado directamente en **Configuración general → Documentación de PEC → Manual** (tanto en la app web como en `PEC.html`). Incluye el logo oficial de PEC en la parte superior izquierda, índice interactivo, 9 secciones bilingües (ES/EN), botón **Imprimir / Guardar como PDF**, y pie de página fijo con la **versión de PEC** a la izquierda y la **fecha de emisión** a la derecha.
- **Regla obligatoria de mantenimiento**: documentada en `README.md`, `src/types/pec.ts`, `ManualView.tsx` y `PEC.html` para actualizar ambos manuales y su fecha de emisión cada vez que se actualice PEC.

## [0.33.3] - 2026-12-31
### Agregado
- **Botón de copiar en el pop-up de Línea/Estación**: al abrir una estación o línea en la tabla de **Gastos**, cada campo guardado (**WBS**, **CTN** y **Cost Center / Internal Order**) ahora muestra un botón de copiar igual al del **Tablero** (tanto en `PEC.html` como en la app web).

## [0.33.2] - 2026-12-31
### Agregado
- **Protección de ubicación al actualizar (`PEC.html`)**: antes de sobrescribir, PEC muestra la ruta exacta desde donde se está ejecutando y verifica que la carpeta conectada corresponda realmente a esa misma copia (incluso si existen dos carpetas distintas llamadas `PEC`). Si no coinciden, detiene la actualización y te permite elegir la carpeta correcta para actualizar exactamente la copia abierta y guardarla como carpeta conectada.
- **Actualización del nombre de archivo real**: si ejecutaste el archivo con otro nombre (por ejemplo `PEC_3c6f3fd7.html`), actualiza ese mismo archivo para que **Reiniciar PEC** cargue la nueva versión al instante.

## [0.33.1] - 2026-12-31
### Corregido
- **Descarga de actualizaciones desde GitHub (`Could not download update`)**: se corrigió la validación del archivo `PEC.html` descargado (el icono HD incrustado en el encabezado desplazaba la palabra `PEC` fuera del primer KB) y se añadió la etiqueta `<!-- PEC -->` al inicio del archivo para que incluso versiones anteriores instaladas puedan actualizarse sin errores.
- **Descarga sin caché antiguo**: se priorizó `raw.githubusercontent.com` con parámetro anti-caché para evitar recibir versiones viejas tras publicar cambios.

## [0.33.0] - 2026-12-31
### Agregado
- **Documentación de PEC en Configuración general**: nuevo botón/tarjeta bilingüe (**PEC Documentation / Documentación de PEC**) con submenú propio que incluye la primera opción **Manual** (sin enlace por ahora, lista para conectar la guía de uso más adelante).

## [0.32.0] - 2026-12-31
### Cambiado
- **Menú visible de pestañas (Gastos, Tablero y Configuración)**: se transformaron en una barra tipo menú segmentado con botones con borde, iconos, texto más grande en negrita y resaltado azul sólido en la pestaña activa para distinguirlas claramente en todos los temas.

## [0.31.0] - 2026-12-31
### Cambiado
- **Botón de recargar en el encabezado**: el icono circular junto a Configuración general ahora solo recarga los datos de la aplicación (carpeta conectada, hojas y bandeja de correo) en caso de cambios externos o desconexión de internet; ya no descarga actualizaciones de software.
- **Tarjeta de Actualizaciones**: se movió **después de Tema** dentro de Configuración general y ahora usa un icono distinto de descarga de código/nube (`CloudDownload`) para diferenciarla claramente del botón de recargar.
- **Icono de aplicación HD**: nuevo icono de alta nitidez (`PEC.ico` multi-resolución 16–256 px y `pec-icon.png` 256×256 con fondo transparente) incluido en el instalador `PEC_Instalador.zip`, en la web y en `PEC.html` para eliminar el efecto pixeleado en la barra de tareas de Windows.

### Agregado
- **Control de versiones**: archivo `CHANGELOG.md`, sincronización de versión en `package.json`, `PEC_VERSION` y `PEC.html`, además de un botón de **Historial** dentro de **Actualizaciones** para consultar los cambios de cada versión.

## [0.30.0] - 2026-12-31
### Cambiado
- **Actualizaciones automáticas sin configuración manual**: se eliminó el campo de repositorio de GitHub y el botón *Configure repo* de la tarjeta **Actualizaciones**. Ahora GitHub Actions incrusta el repositorio automáticamente en cada versión y el usuario solo usa botones simples (**Actualizar**, **Reiniciar PEC**, **Buscar ahora** y **Desde archivo**).
- **Corrección visual**: el botón **Reiniciar PEC** ahora permanece oculto hasta que termina de aplicarse una actualización.

## [0.29.0] - 2026-12-30
### Agregado
- **Tarjeta de Actualizaciones en Configuración general**: muestra la versión instalada, detecta si existe una nueva versión en GitHub, permite actualizar `PEC.html` (con respaldo `PEC.html.bak` sin tocar `_Data`, `Projects` ni `_Inbox`) y ofrece el botón **Reiniciar PEC**.
- **Acceso directo corregido**: `Instalar_PEC.bat` genera `PEC.lnk` en el escritorio apuntando exactamente a la carpeta donde se instaló PEC.

## [0.28.0] - 2026-12-29
### Agregado
- **Preparación para GitHub y descargas rápidas**: flujo automático `.github/workflows/release.yml`, scripts `Instalar_PEC.bat`, `Abrir_PEC.bat`, `Actualizar_PEC.bat` y descarga directa de `PEC_Instalador.zip`.
- **Fecha y hora en SAP Approval**: la columna ahora muestra la fecha en la primera línea y la hora (`HH:MM`) en la segunda línea para mantener el ancho compacto.

## [0.25.0] - 2026-12-08
### Agregado
- Versión base de **Project Expense Control (PEC)** con gestión de hojas de proyecto, cotizaciones, POs, facturas, aprobación SAP, lectura automática de PDFs de PO, exportación de reportes/CSV/ZIP, idiomas EN/ES y temas (Automático, Alto contraste, Oscuro, Claro y Frutiger Aero).
