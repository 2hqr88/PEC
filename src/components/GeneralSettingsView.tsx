import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  CloudDownload,
  Contrast,
  FileSearch,
  FileText,
  Globe,
  History,
  Loader2,
  Monitor,
  Moon,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Sun,
  Upload,
  X,
} from 'lucide-react';
import { PEC_CHANGELOG } from '../lib/changelog';
import {
  checkGithubUpdate,
  downloadLatestPecHtml,
  resolveGithubRepo,
  validatePecHtmlBytes,
} from '../lib/githubUpdate';
import { writeBinaryFile } from '../lib/fs';
import { readZip } from '../lib/zip';
import type { LangMode, PoFormatRules, ThemeMode } from '../types/pec';
import { PEC_VERSION } from '../types/pec';
import { ManualView } from './ManualView';

interface GeneralSettingsViewProps {
  lang: LangMode;
  theme: ThemeMode;
  poFormat: PoFormatRules;
  dirHandle: FileSystemDirectoryHandle | null;
  isSampleMode: boolean;
  t: (key: string) => string;
  onSetLang: (l: LangMode) => void;
  onSetTheme: (th: ThemeMode) => void;
  onResetPoFormat: () => void;
  onConnectFolder: () => void;
  onOpenUpdates: () => void;
  onToast: (msg: string) => void;
  onBack: () => void;
}

type UpdateState =
  | 'checking'
  | 'uptodate'
  | 'available'
  | 'updating'
  | 'updated'
  | 'none'
  | 'not_found'
  | 'rate_limited'
  | 'offline'
  | 'error';

export function GeneralSettingsView({
  lang,
  theme,
  poFormat,
  dirHandle,
  isSampleMode,
  t,
  onSetLang,
  onSetTheme,
  onResetPoFormat,
  onConnectFolder,
  onOpenUpdates,
  onToast,
  onBack,
}: GeneralSettingsViewProps) {
  const [resolvedRepo, setResolvedRepo] = useState<string>('');
  const [resolvedBranch, setResolvedBranch] = useState<string>('main');
  const [status, setStatus] = useState<UpdateState>('checking');
  const [availableVersion, setAvailableVersion] = useState<string | null>(null);
  const [errorDetail, setErrorDetail] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [subView, setSubView] = useState<'main' | 'docs' | 'manual'>('main');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const runCheck = useCallback(async () => {
    setStatus('checking');
    setErrorDetail(null);
    const repo = await resolveGithubRepo(dirHandle);
    setResolvedRepo(repo);
    if (!repo) {
      setStatus('none');
      setAvailableVersion(null);
      return;
    }
    const result = await checkGithubUpdate(repo, PEC_VERSION);
    if (result.branch) setResolvedBranch(result.branch);
    if (result.error === 'unconfigured') {
      setStatus('none');
      setAvailableVersion(null);
    } else if (result.error === 'not_found') {
      setStatus('not_found');
      setAvailableVersion(null);
    } else if (result.error === 'rate_limited') {
      setStatus('rate_limited');
      setAvailableVersion(null);
    } else if (result.error === 'offline') {
      setStatus('offline');
      setAvailableVersion(null);
    } else if (result.error || !result.latestVersion) {
      setStatus('error');
      setAvailableVersion(null);
    } else if (result.updateAvailable) {
      setStatus('available');
      setAvailableVersion(result.latestVersion);
    } else {
      setStatus('uptodate');
      setAvailableVersion(result.latestVersion);
    }
  }, [dirHandle]);

  useEffect(() => {
    void runCheck();
  }, [runCheck]);

  const saveHtmlBlob = async (htmlBlob: Blob) => {
    if (!dirHandle || isSampleMode) {
      setErrorDetail(t('Connect your PEC folder first to save the update.'));
      onToast(t('Connect your PEC folder first to save the update.'));
      return false;
    }
    try {
      const oldFh = await dirHandle.getFileHandle('PEC.html');
      const oldFile = await oldFh.getFile();
      await writeBinaryFile(dirHandle, 'PEC.html.bak', oldFile);
    } catch {
      // no previous PEC.html to back up
    }
    await writeBinaryFile(dirHandle, 'PEC.html', htmlBlob);
    setStatus('updated');
    setErrorDetail(null);
    onToast(`${t('Updated successfully')} — ${t('Saved in folder')}: ${dirHandle.name} (PEC.html.bak)`);
    return true;
  };

  const handleApplyUpdate = async () => {
    if (!dirHandle || isSampleMode) {
      setErrorDetail(t('Connect your PEC folder first to save the update.'));
      onToast(t('Connect your PEC folder first to save the update.'));
      return;
    }
    const repo = resolvedRepo || (await resolveGithubRepo(dirHandle));
    if (!repo) {
      setStatus('none');
      return;
    }
    setStatus('updating');
    setErrorDetail(null);
    try {
      const htmlBlob = await downloadLatestPecHtml(repo, resolvedBranch);
      if (!htmlBlob) {
        setStatus('available');
        setErrorDetail(t('Could not download update'));
        return;
      }
      const ok = await saveHtmlBlob(htmlBlob);
      if (!ok) setStatus('available');
    } catch {
      setStatus('available');
      setErrorDetail(t('Could not download update'));
    }
  };

  const handleLocalFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setErrorDetail(null);
    try {
      let bytes: Uint8Array;
      if (file.name.toLowerCase().endsWith('.zip')) {
        const entries = await readZip(await file.arrayBuffer());
        const key =
          Object.keys(entries).find((k) => /(^|\/)pec\.html$/i.test(k)) ||
          Object.keys(entries).find((k) => /\.html$/i.test(k));
        if (!key) {
          setErrorDetail(t('No PEC.html found inside the ZIP file.'));
          return;
        }
        bytes = entries[key];
      } else {
        bytes = new Uint8Array(await file.arrayBuffer());
      }
      if (!validatePecHtmlBytes(bytes)) {
        setErrorDetail(t('Invalid PEC.html file'));
        return;
      }
      const copy = new Uint8Array(bytes);
      await saveHtmlBlob(new Blob([copy], { type: 'text/html;charset=utf-8' }));
    } catch {
      setErrorDetail(t('Invalid PEC.html file'));
    }
  };

  const themes: { id: ThemeMode; label: string; icon: React.ReactNode }[] = [
    { id: 'auto', label: t('Automatic'), icon: <Monitor className="h-4 w-4" /> },
    { id: 'contrast', label: t('High contrast'), icon: <Contrast className="h-4 w-4" /> },
    { id: 'light', label: t('Light theme'), icon: <Sun className="h-4 w-4" /> },
    { id: 'dark', label: t('Dark theme'), icon: <Moon className="h-4 w-4" /> },
    { id: 'aero', label: t('Frutiger Aero'), icon: <Sparkles className="h-4 w-4" /> },
  ];

  if (subView === 'manual') {
    return <ManualView lang={lang} onBack={() => setSubView('docs')} />;
  }

  if (subView === 'docs') {
    return (
      <div className="mx-auto max-w-5xl space-y-5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSubView('main')}
            className="pec-surface inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium hover:bg-[var(--pec-subtle)] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{t('Back')}</span>
          </button>
          <h1 className="text-xl font-bold tracking-tight">{t('PEC Documentation')}</h1>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <button
            type="button"
            onClick={() => setSubView('manual')}
            className="pec-surface flex flex-col items-center justify-center gap-3 rounded-xl border p-6 text-center transition-all hover:border-[var(--pec-accent)] hover:shadow-sm cursor-pointer"
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[var(--pec-border)] bg-[var(--pec-subtle)]">
              <FileText className="h-8 w-8" style={{ color: 'var(--pec-accent)' }} />
            </div>
            <div className="space-y-1">
              <div className="text-base font-bold">{t('Manual')}</div>
              <div className="text-xs text-[var(--pec-muted)]">
                {t('Complete guide to using PEC')}
              </div>
            </div>
          </button>

          {[1, 2, 3, 4].map((slot) => (
            <div
              key={slot}
              aria-disabled="true"
              className="flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-[var(--pec-border)] p-6 text-center opacity-55 select-none"
              style={{ backgroundColor: 'color-mix(in srgb, var(--pec-surface) 38%, transparent)' }}
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-dashed border-[var(--pec-border)] bg-transparent">
                <FileText className="h-7 w-7 text-[var(--pec-muted)] opacity-60" />
              </div>
              <div className="space-y-1">
                <div className="text-sm font-semibold text-[var(--pec-muted)]">
                  {t('Coming soon')}
                </div>
                <div className="text-xs text-[var(--pec-muted)] opacity-80">
                  {t('Space reserved for future document')}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="pec-surface inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium hover:bg-[var(--pec-subtle)] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t('Back')}</span>
        </button>
        <h1 className="text-xl font-bold tracking-tight">{t('General Settings')}</h1>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {/* PO Format summary */}
        <div className="pec-surface space-y-3 rounded-lg border p-5 md:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-semibold">
              <FileSearch className="h-4 w-4" style={{ color: 'var(--pec-accent)' }} />
              <span>{t('PO Format')}</span>
            </div>
            <button
              type="button"
              onClick={onResetPoFormat}
              className="pec-surface rounded-lg border px-3 py-1.5 text-xs font-semibold hover:bg-[var(--pec-subtle)] cursor-pointer"
            >
              {t('Use default format')}
            </button>
          </div>
          <div className="grid gap-2 text-xs sm:grid-cols-2 lg:grid-cols-5">
            {(
              [
                ['PO#', poFormat.po?.label || `pos(${poFormat.po?.x},${poFormat.po?.y})`],
                ['PR#', poFormat.pr?.label || `pos(${poFormat.pr?.x},${poFormat.pr?.y})`],
                ['Supplier', poFormat.supplier?.label || `p${poFormat.supplier?.p ?? 0} (${poFormat.supplier?.x},${poFormat.supplier?.y})`],
                ['Currency', poFormat.currency?.label || '—'],
                ['Net Value', poFormat.total?.label || '—'],
              ] as const
            ).map(([k, v]) => (
              <div key={k} className="pec-subtle rounded-lg border p-2.5">
                <div className="text-[var(--pec-muted)]">{k}</div>
                <div className="font-mono-num mt-0.5 truncate font-semibold">{v}</div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--pec-border)] pt-3 text-xs text-[var(--pec-muted)]">
            <span>
              {poFormat.sample ? `Sample: ${poFormat.sample}` : 'Default format (Huf Mexico PO)'}
            </span>
            <button
              type="button"
              onClick={onOpenUpdates}
              className="font-semibold underline cursor-pointer"
              style={{ color: 'var(--pec-accent)' }}
            >
              {t('GitHub & Updates')}
            </button>
          </div>
        </div>

        {/* PEC Documentation (opens submenu with Manual) */}
        <button
          type="button"
          onClick={() => setSubView('docs')}
          className="pec-surface flex items-center justify-between gap-4 rounded-lg border p-5 text-left transition-all hover:border-[var(--pec-accent)] hover:bg-[var(--pec-subtle)] cursor-pointer md:col-span-2"
        >
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[var(--pec-border)] bg-[var(--pec-subtle)]">
              <BookOpen className="h-6 w-6" style={{ color: 'var(--pec-accent)' }} />
            </div>
            <div>
              <div className="text-base font-bold leading-tight">{t('PEC Documentation')}</div>
              <div className="mt-0.5 text-xs text-[var(--pec-muted)]">
                {t('Guides and user manual for PEC')}
              </div>
            </div>
          </div>
          <ChevronRight className="h-5 w-5 shrink-0 text-[var(--pec-muted)]" />
        </button>

        {/* Language */}
        <div className="pec-surface space-y-3 rounded-lg border p-5">
          <div className="flex items-center gap-2 font-semibold">
            <Globe className="h-4 w-4" style={{ color: 'var(--pec-accent)' }} />
            <span>{t('Language')}</span>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {(
              [
                { id: 'en', label: 'English (US)' },
                { id: 'es', label: 'Español (MX)' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onSetLang(opt.id)}
                className={`pec-surface rounded-lg border px-3 py-2.5 text-sm font-semibold transition-colors cursor-pointer ${
                  lang === opt.id ? 'border-[var(--pec-accent)] text-[var(--pec-accent)] bg-[var(--pec-subtle)]' : 'hover:bg-[var(--pec-subtle)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Theme */}
        <div className="pec-surface space-y-3 rounded-lg border p-5">
          <div className="font-semibold">{t('Theme')}</div>
          <div className="grid grid-cols-2 gap-2">
            {themes.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSetTheme(item.id)}
                className={`pec-surface inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors cursor-pointer ${
                  theme === item.id ? 'border-[var(--pec-accent)] text-[var(--pec-accent)] bg-[var(--pec-subtle)]' : 'hover:bg-[var(--pec-subtle)]'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Updates (placed after Theme, distinct cloud-download software update icon) */}
        <div className="pec-surface flex flex-col items-center justify-between gap-3 rounded-lg border p-6 text-center md:col-span-2">
          <div
            className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[var(--pec-border)] bg-[var(--pec-subtle)]"
          >
            {status === 'checking' || status === 'updating' ? (
              <Loader2 className="h-8 w-8 animate-spin" style={{ color: 'var(--pec-accent)' }} />
            ) : (
              <CloudDownload className="h-8 w-8" style={{ color: 'var(--pec-accent)' }} />
            )}
          </div>

          <div className="space-y-1">
            <div className="text-lg font-bold leading-tight">{t('Updates')}</div>
            <div className="font-mono-num text-xs text-[var(--pec-muted)]">
              {t('Installed version')}: <strong className="text-[var(--pec-text)]">V{PEC_VERSION}</strong>
            </div>
            <div className="text-xs font-semibold">
              {status === 'checking' && (
                <span className="text-[var(--pec-muted)]">{t('Checking for updates…')}</span>
              )}
              {status === 'none' && (
                <span className="text-[var(--pec-muted)]">{t('No GitHub repository linked yet')}</span>
              )}
              {status === 'uptodate' && (
                <span className="inline-flex items-center gap-1" style={{ color: 'var(--pec-ok-text)' }}>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {t('You have the latest version')}
                </span>
              )}
              {status === 'available' && availableVersion && (
                <span className="font-mono-num" style={{ color: 'var(--pec-accent)' }}>
                  {t('Available version')}: V{availableVersion}
                </span>
              )}
              {status === 'updating' && (
                <span style={{ color: 'var(--pec-accent)' }}>{t('Updating…')}</span>
              )}
              {status === 'updated' && (
                <span className="inline-flex items-center gap-1" style={{ color: 'var(--pec-ok-text)' }}>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {t('Updated successfully')}
                  {availableVersion ? ` (V${availableVersion})` : ''}
                </span>
              )}
              {status === 'not_found' && (
                <span className="block" style={{ color: 'var(--pec-warn-text)' }}>
                  {t('Repository not found or private')}
                  {resolvedRepo ? (
                    <span className="mt-0.5 block font-mono-num text-[11px] font-normal text-[var(--pec-muted)]">
                      github.com/{resolvedRepo}
                    </span>
                  ) : null}
                </span>
              )}
              {status === 'rate_limited' && (
                <span style={{ color: 'var(--pec-warn-text)' }}>
                  {t('GitHub limit reached. Try again later.')}
                </span>
              )}
              {status === 'offline' && (
                <span className="text-[var(--pec-muted)]">{t('No internet connection')}</span>
              )}
              {status === 'error' && (
                <span className="text-[var(--pec-muted)]">{t('Could not check for updates')}</span>
              )}
            </div>
            {errorDetail && (
              <div className="text-xs font-medium" style={{ color: 'var(--pec-warn-text)' }}>
                {errorDetail}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            {status === 'updated' ? (
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="inline-flex min-w-[160px] items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
                style={{ backgroundColor: 'var(--pec-ok-bar)' }}
              >
                <RotateCcw className="h-4 w-4" />
                <span>{t('Restart PEC')}</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={status !== 'available'}
                onClick={() => void handleApplyUpdate()}
                className="inline-flex min-w-[160px] items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white transition-opacity disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
                style={{ backgroundColor: 'var(--pec-accent)' }}
              >
                {status === 'updating' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CloudDownload className="h-4 w-4" />
                )}
                <span>{status === 'updating' ? t('Updating…') : t('Update')}</span>
              </button>
            )}

            {(!dirHandle || isSampleMode) && status === 'available' && (
              <button
                type="button"
                onClick={onConnectFolder}
                className="pec-surface rounded-lg border px-4 py-2.5 text-xs font-semibold hover:bg-[var(--pec-subtle)] cursor-pointer"
              >
                {t('Connect OneDrive folder')}
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => void runCheck()}
              disabled={status === 'checking' || status === 'updating'}
              className="pec-surface inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium hover:bg-[var(--pec-subtle)] disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${status === 'checking' ? 'animate-spin' : ''}`} />
              <span>{t('Check now')}</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={status === 'updating'}
              className="pec-surface inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium hover:bg-[var(--pec-subtle)] disabled:opacity-50 cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>{t('From file')}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowHistory(true)}
              className="pec-surface inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium hover:bg-[var(--pec-subtle)] cursor-pointer"
            >
              <History className="h-3.5 w-3.5" />
              <span>{t('Version history')}</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".html,.htm,.zip"
              className="hidden"
              onChange={(e) => void handleLocalFileChange(e)}
            />
          </div>
        </div>
      </div>

      {/* Release notes / version history modal */}
      {showHistory && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          onClick={() => setShowHistory(false)}
        >
          <div
            className="pec-surface flex max-h-[80vh] w-full max-w-lg flex-col rounded-xl border p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between border-b border-[var(--pec-border)] pb-3">
              <div className="flex items-center gap-2 font-bold">
                <History className="h-4 w-4" style={{ color: 'var(--pec-accent)' }} />
                <span>{t('Release notes')}</span>
              </div>
              <button
                type="button"
                onClick={() => setShowHistory(false)}
                className="rounded-md p-1 hover:bg-[var(--pec-subtle)] cursor-pointer"
                aria-label={t('Close')}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-4 overflow-y-auto pr-1 text-left text-xs">
              {PEC_CHANGELOG.map((entry) => (
                <div key={entry.version} className="space-y-1.5 border-b border-[var(--pec-border)] pb-3 last:border-b-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-num text-sm font-bold" style={{ color: entry.version === PEC_VERSION ? 'var(--pec-accent)' : 'var(--pec-text)' }}>
                      V{entry.version}
                    </span>
                    <span className="font-mono-num text-[var(--pec-muted)]">{entry.date}</span>
                  </div>
                  <ul className="list-disc space-y-1 pl-4 text-[var(--pec-text)]">
                    {entry.changes[lang].map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div className="mt-4 flex justify-end border-t border-[var(--pec-border)] pt-3">
              <button
                type="button"
                onClick={() => setShowHistory(false)}
                className="rounded-lg px-4 py-1.5 text-xs font-semibold text-white cursor-pointer"
                style={{ backgroundColor: 'var(--pec-accent)' }}
              >
                {t('Close')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
