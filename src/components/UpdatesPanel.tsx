import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  FileArchive,
  GitBranch,
  RefreshCw,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import {
  downloadInstallerZip,
  downloadTextFile,
  generateAbrirBat,
  generateActualizarBat,
  generateInstalarBat,
  generateReleaseWorkflow,
} from '../lib/templates';
import { PEC_RELEASE, PEC_VERSION } from '../types/pec';

interface UpdatesPanelProps {
  onBack: () => void;
  onToast: (msg: string) => void;
}

export function UpdatesPanel({ onBack, onToast }: UpdatesPanelProps) {
  const [repo, setRepo] = useState(() => {
    try {
      return localStorage.getItem('pecGithubRepo') || '2hqr88/PEC';
    } catch {
      return '2hqr88/PEC';
    }
  });
  const [branch, setBranch] = useState('main');
  const [buildingZip, setBuildingZip] = useState(false);

  const saveRepo = (value: string) => {
    setRepo(value);
    try {
      localStorage.setItem('pecGithubRepo', value);
    } catch {
      // ignore storage errors
    }
  };

  const handleDownloadZip = async () => {
    setBuildingZip(true);
    try {
      await downloadInstallerZip(repo || '2hqr88/PEC', branch || 'main');
      onToast('PEC_Installer.zip descargado');
    } catch {
      onToast('No se pudo generar PEC_Installer.zip');
    } finally {
      setBuildingZip(false);
    }
  };

  const handleCopySnippet = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      onToast(`${label} copiado`);
    } catch {
      onToast('No se pudo copiar');
    }
  };

  const normalizedRepo =
    repo.trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\.git$/i, '').replace(/\/+$/, '') ||
    '2hqr88/PEC';

  const quickCommands = `git init
git add .
git commit -m "PEC V${PEC_VERSION} listo para actualizaciones rapidas"
git branch -M ${branch || 'main'}
git remote add origin https://github.com/${normalizedRepo}.git
git push -u origin ${branch || 'main'}`;

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="pec-surface inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium hover:bg-[var(--pec-subtle)] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Regresar</span>
          </button>
          <div>
            <h1 className="text-xl font-bold tracking-tight">GitHub y Actualizaciones Rápidas</h1>
            <p className="text-xs text-[var(--pec-muted)]">
              <span className="font-mono-num">PEC V{PEC_VERSION}</span> · Build {PEC_RELEASE} · Paquetes descargables (.zip y .bat)
            </p>
          </div>
        </div>
      </div>

      {/* Repo configuration */}
      <div className="pec-surface rounded-lg border p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-semibold">
              <GitBranch className="h-4 w-4" style={{ color: 'var(--pec-accent)' }} />
              <span>1. Configura tu repositorio de GitHub</span>
            </div>
            <p className="text-sm text-[var(--pec-muted)]">
              Al escribir tu <span className="font-mono-num">usuario/repo</span>, el archivo{' '}
              <span className="font-mono-num">Update_PEC.bat</span> y el paquete{' '}
              <span className="font-mono-num">PEC_Installer.zip</span> quedan preconfigurados para descargar tu última versión en un clic.
            </p>
          </div>
          <div
            className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium"
            style={{
              backgroundColor: 'var(--pec-ok-bg)',
              borderColor: 'var(--pec-ok-bar)',
              color: 'var(--pec-ok-text)',
            }}
          >
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span>Nunca toca _Data ni Projects</span>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_180px]">
          <label className="text-xs font-medium text-[var(--pec-muted)]">
            Repositorio GitHub (usuario/repo)
            <input
              type="text"
              value={repo}
              onChange={(e) => saveRepo(e.target.value)}
              placeholder="ejemplo: hhqrugerio/PEC-Control"
              className="pec-surface font-mono-num mt-1 w-full rounded-lg border px-3 py-2 text-sm text-[var(--pec-text)] focus:border-[var(--pec-accent)] focus:outline-none"
            />
          </label>
          <label className="text-xs font-medium text-[var(--pec-muted)]">
            Rama principal
            <input
              type="text"
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              placeholder="main"
              className="pec-surface font-mono-num mt-1 w-full rounded-lg border px-3 py-2 text-sm text-[var(--pec-text)] focus:border-[var(--pec-accent)] focus:outline-none"
            />
          </label>
        </div>
      </div>

      {/* Downloads grid */}
      <div className="grid gap-3 md:grid-cols-2">
        <div className="pec-surface flex flex-col justify-between gap-4 rounded-lg border p-5">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 font-semibold">
              <FileArchive className="h-4 w-4" style={{ color: 'var(--pec-accent)' }} />
              <span>PEC_Installer.zip (completo)</span>
            </div>
            <p className="text-sm text-[var(--pec-muted)]">
              Incluye <span className="font-mono-num">PEC.html</span> offline (PDF.js integrado),{' '}
              <span className="font-mono-num">Install_PEC.bat</span>,{' '}
              <span className="font-mono-num">Open_PEC.bat</span>,{' '}
              <span className="font-mono-num">Update_PEC.bat</span>, <span className="font-mono-num">README.txt</span> y{' '}
              <span className="font-mono-num">Power_Automate_Guide_PEC.txt</span>.
            </p>
          </div>
          <button
            type="button"
            disabled={buildingZip}
            onClick={handleDownloadZip}
            className="inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
            style={{ backgroundColor: 'var(--pec-accent)' }}
          >
            {buildingZip ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            <span>{buildingZip ? 'Generando ZIP...' : 'Descargar PEC_Installer.zip'}</span>
          </button>
        </div>

        <div className="pec-surface flex flex-col justify-between gap-4 rounded-lg border p-5">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 font-semibold">
              <RefreshCw className="h-4 w-4" style={{ color: 'var(--pec-ok-bar)' }} />
              <span>Update_PEC.bat (actualización en 1 clic)</span>
            </div>
            <p className="text-sm text-[var(--pec-muted)]">
              Colócalo en tu carpeta PEC de OneDrive. Descarga el último <span className="font-mono-num">PEC.html</span> desde{' '}
              <span className="font-mono-num">{normalizedRepo}</span> (o desde un zip local), guarda respaldo <span className="font-mono-num">.bak</span> y abre la app.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              downloadTextFile(generateActualizarBat(normalizedRepo, branch), 'Update_PEC.bat');
              onToast('Update_PEC.bat descargado');
            }}
            className="pec-surface inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold hover:bg-[var(--pec-subtle)] cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>Descargar Update_PEC.bat</span>
          </button>
        </div>

        <div className="pec-surface flex items-center justify-between gap-3 rounded-lg border p-4">
          <div>
            <div className="font-mono-num text-sm font-semibold">Install_PEC.bat</div>
            <div className="text-xs text-[var(--pec-muted)]">Elige carpeta y crea acceso directo en Escritorio</div>
          </div>
          <button
            type="button"
            onClick={() => {
              downloadTextFile(generateInstalarBat(), 'Install_PEC.bat');
              onToast('Install_PEC.bat descargado');
            }}
            className="pec-surface inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold hover:bg-[var(--pec-subtle)] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Descargar</span>
          </button>
        </div>

        <div className="pec-surface flex items-center justify-between gap-3 rounded-lg border p-4">
          <div>
            <div className="font-mono-num text-sm font-semibold">Open_PEC.bat</div>
            <div className="text-xs text-[var(--pec-muted)]">Abre PEC.html en Edge/Chrome como ventana propia</div>
          </div>
          <button
            type="button"
            onClick={() => {
              downloadTextFile(generateAbrirBat(), 'Open_PEC.bat');
              onToast('Open_PEC.bat descargado');
            }}
            className="pec-surface inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold hover:bg-[var(--pec-subtle)] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Descargar</span>
          </button>
        </div>
      </div>

      {/* Automated GitHub Actions flow */}
      <div className="pec-surface space-y-4 rounded-lg border p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-semibold">
            <Terminal className="h-4 w-4" style={{ color: 'var(--pec-accent)' }} />
            <span>2. Flujo automático incluido (.github/workflows/release.yml)</span>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                downloadTextFile(generateReleaseWorkflow(), 'release.yml', 'text/yaml;charset=utf-8');
                onToast('release.yml descargado');
              }}
              className="pec-surface inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium hover:bg-[var(--pec-subtle)] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>release.yml</span>
            </button>
            <button
              type="button"
              onClick={() => handleCopySnippet(quickCommands, 'Comandos Git')}
              className="pec-surface inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium hover:bg-[var(--pec-subtle)] cursor-pointer"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>Copiar comandos</span>
            </button>
          </div>
        </div>

        <ol className="grid gap-3 text-sm sm:grid-cols-3">
          <li className="pec-subtle rounded-lg border p-3">
            <div className="flex items-center gap-1.5 font-semibold">
              <Check className="h-4 w-4" style={{ color: 'var(--pec-ok-bar)' }} />
              <span>Haces un cambio</span>
            </div>
            <p className="mt-1 text-xs text-[var(--pec-muted)]">
              Editas el proyecto y haces <span className="font-mono-num">git push</span> a <span className="font-mono-num">{branch || 'main'}</span>.
            </p>
          </li>
          <li className="pec-subtle rounded-lg border p-3">
            <div className="flex items-center gap-1.5 font-semibold">
              <Check className="h-4 w-4" style={{ color: 'var(--pec-ok-bar)' }} />
              <span>GitHub compila</span>
            </div>
            <p className="mt-1 text-xs text-[var(--pec-muted)]">
              Actions genera una Release con <span className="font-mono-num">PEC_Installer.zip</span>, <span className="font-mono-num">PEC.html</span> y <span className="font-mono-num">Update_PEC.bat</span>.
            </p>
          </li>
          <li className="pec-subtle rounded-lg border p-3">
            <div className="flex items-center gap-1.5 font-semibold">
              <Check className="h-4 w-4" style={{ color: 'var(--pec-ok-bar)' }} />
              <span>Actualizas en PC</span>
            </div>
            <p className="mt-1 text-xs text-[var(--pec-muted)]">
              Doble clic en <span className="font-mono-num">Update_PEC.bat</span> actualiza la app en segundos sin tocar tus carpetas.
            </p>
          </li>
        </ol>

        <pre className="pec-subtle font-mono-num overflow-x-auto rounded-lg border p-3 text-xs leading-relaxed">
          {quickCommands}
        </pre>
      </div>
    </div>
  );
}
