import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Copy,
  Download,
  FileArchive,
  FolderOpen,
  GitBranch,
  LayoutDashboard,
  Mail,
  Plus,
  ReceiptText,
  SlidersHorizontal,
  Table,
  Upload,
} from 'lucide-react';
import { DashboardView } from './components/DashboardView';
import { ExpenseTable } from './components/ExpenseTable';
import { GeneralSettingsView } from './components/GeneralSettingsView';
import { Header } from './components/Header';
import { ConfirmModal, ExpenseModal, PdfViewerModal, PromptModal } from './components/Modals';
import { SettingsView } from './components/SettingsView';
import { UpdatesPanel } from './components/UpdatesPanel';
import {
  countWaitingInboxPdfs,
  ensurePermission,
  exportProjectCsv,
  exportProjectZipDataOnly,
  loadDirHandle,
  loadPoFormat,
  loadProjectData,
  loadProjectIndex,
  readRelativeFile,
  saveDirHandle,
  saveExpenseAttachment,
  savePoFormat,
  saveProjectData,
  saveProjectIndex,
} from './lib/fs';
import { createTranslator } from './lib/i18n';
import { loadAttachedSampleBundle, resolveSamplePdfUrl } from './lib/sampleData';
import { downloadInstallerZip } from './lib/templates';
import { readZip } from './lib/zip';
import type {
  CurrencyCode,
  ExpenseRow,
  LangMode,
  MainTab,
  PoFormatRules,
  ProjectData,
  ProjectIndex,
  ProjectMeta,
  ThemeMode,
} from './types/pec';
import {
  createEmptyProjectData,
  DEFAULT_PO_FORMAT,
  PEC_DEVELOPER,
  PEC_RELEASE,
  PEC_VERSION,
  safeFileName,
} from './types/pec';

export default function App() {
  const [lang, setLang] = useState<LangMode>(() => {
    try {
      return localStorage.getItem('pecLang') === 'es' ? 'es' : 'en';
    } catch {
      return 'en';
    }
  });
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem('pecTheme') as ThemeMode | null;
      return saved && ['auto', 'contrast', 'dark', 'light', 'aero'].includes(saved) ? saved : 'auto';
    } catch {
      return 'auto';
    }
  });

  const [dirHandle, setDirHandle] = useState<FileSystemDirectoryHandle | null>(null);
  const [savedHandle, setSavedHandle] = useState<FileSystemDirectoryHandle | null>(null);
  const [isSampleMode, setIsSampleMode] = useState(false);

  const [index, setIndex] = useState<ProjectIndex>({ layout: 2, projects: [] });
  const [projects, setProjects] = useState<Record<string, ProjectData>>({});
  const [activeFolder, setActiveFolder] = useState<string>('');
  const [poFormat, setPoFormat] = useState<PoFormatRules>({ ...DEFAULT_PO_FORMAT });
  const [activeTab, setActiveTab] = useState<MainTab>('expenses');
  const [tabHistory, setTabHistory] = useState<MainTab[]>([]);

  const navigateTab = useCallback((next: MainTab) => {
    setActiveTab((prev) => {
      if (prev === next) return prev;
      setTabHistory((h) => [...h.slice(-15), prev]);
      return next;
    });
  }, []);

  const goBackTab = useCallback(() => {
    setTabHistory((h) => {
      if (h.length === 0) {
        setActiveTab('expenses');
        return h;
      }
      const prev = h[h.length - 1];
      setActiveTab(prev);
      return h.slice(0, -1);
    });
  }, []);

  const goProjectHome = useCallback(() => {
    setTabHistory([]);
    setActiveTab('expenses');
  }, []);
  const [inboxWaiting, setInboxWaiting] = useState(0);
  const [isUpdating, setIsUpdating] = useState(false);

  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);

  // Modals
  const [expenseModal, setExpenseModal] = useState<{ open: boolean; row: ExpenseRow | null }>({
    open: false,
    row: null,
  });
  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    title: string;
    message: string;
    danger?: boolean;
    onConfirm: () => void;
  }>({ open: false, title: '', message: '', onConfirm: () => {} });
  const [promptState, setPromptState] = useState<{
    open: boolean;
    title: string;
    label: string;
    defaultValue?: string;
    onConfirm: (val: string) => void;
  }>({ open: false, title: '', label: '', onConfirm: () => {} });
  const [pdfModal, setPdfModal] = useState<{
    open: boolean;
    title: string;
    url: string | null;
    filename: string;
    revoke?: boolean;
  }>({ open: false, title: '', url: null, filename: 'document.pdf' });

  const t = useMemo(() => createTranslator(lang), [lang]);

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2800);
  };

  // Apply theme cleanly
  useEffect(() => {
    try {
      localStorage.setItem('pecTheme', theme);
    } catch {
      // ignore
    }
    const root = document.documentElement;
    if (theme === 'auto') {
      delete root.dataset.theme;
      const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
      root.classList.toggle('dark', Boolean(prefersDark));
    } else {
      root.dataset.theme = theme;
      root.classList.toggle('dark', theme === 'dark');
    }
  }, [theme]);

  // Persist language
  useEffect(() => {
    try {
      localStorage.setItem('pecLang', lang);
    } catch {
      // ignore
    }
  }, [lang]);

  // Load saved folder handle hint on mount and auto-load the attached sample preview so the app is immediately useful
  useEffect(() => {
    void loadDirHandle().then((h) => {
      if (h) setSavedHandle(h);
    });
    void loadAttachedSampleBundle().then((bundle) => {
      setIndex(bundle.index);
      setProjects(bundle.projects);
      setPoFormat(bundle.poFormat);
      setActiveFolder(bundle.index.projects[0]?.folder || '');
      setIsSampleMode(true);
    });
  }, []);

  const currentProject = activeFolder ? projects[activeFolder] : undefined;

  const hydrateFromHandle = async (handle: FileSystemDirectoryHandle) => {
    const idx = await loadProjectIndex(handle);
    const fmt = await loadPoFormat(handle);
    const loaded: Record<string, ProjectData> = {};
    for (const p of idx.projects) {
      const pd = await loadProjectData(handle, p.folder);
      loaded[p.folder] = pd || createEmptyProjectData(p.name);
    }
    setDirHandle(handle);
    setSavedHandle(handle);
    setIsSampleMode(false);
    setIndex(idx);
    setProjects(loaded);
    setPoFormat(fmt);
    setActiveFolder(idx.projects[0]?.folder || '');
    setActiveTab('expenses');

    const wait = await countWaitingInboxPdfs(
      handle,
      idx.projects.map((p) => p.name)
    );
    setInboxWaiting(wait.total);
    showToast(`${t('Connected folder')}: ${handle.name}`);
  };

  const handleConnectFolder = async () => {
    if (!window.showDirectoryPicker) {
      showToast('Use Microsoft Edge or Google Chrome to connect a local folder.');
      return;
    }
    try {
      const handle = await window.showDirectoryPicker({ mode: 'readwrite' });
      await saveDirHandle(handle);
      await hydrateFromHandle(handle);
    } catch {
      // user cancelled picker
    }
  };

  const handleReconnect = async () => {
    if (!savedHandle) return handleConnectFolder();
    const ok = await ensurePermission(savedHandle);
    if (ok) await hydrateFromHandle(savedHandle);
  };

  const persistCurrentProject = async (folder: string, nextData: ProjectData) => {
    setProjects((prev) => ({ ...prev, [folder]: nextData }));
    if (dirHandle && !isSampleMode) {
      try {
        await saveProjectData(dirHandle, folder, nextData);
      } catch {
        showToast('Could not write gastos.json to folder.');
      }
    }
  };

  const handleCreateSheet = () => {
    setPromptState({
      open: true,
      title: t('+ New sheet'),
      label: lang === 'es' ? 'Nombre de la nueva hoja:' : 'Name of the new expense sheet:',
      onConfirm: async (rawName) => {
        setPromptState((p) => ({ ...p, open: false }));
        if (!rawName) return;
        const folder = safeFileName(rawName);
        const entry = { id: `p${Date.now()}`, folder, name: rawName };
        const nextIndex = { ...index, projects: [...index.projects, entry] };
        const nextData = createEmptyProjectData(rawName);
        setIndex(nextIndex);
        setProjects((prev) => ({ ...prev, [folder]: nextData }));
        setActiveFolder(folder);
        setActiveTab('settings');
        if (dirHandle && !isSampleMode) {
          await saveProjectIndex(dirHandle, nextIndex);
          await saveProjectData(dirHandle, folder, nextData);
        }
        showToast(rawName);
      },
    });
  };

  const handleSaveExpense = async (draft: {
    linea: string;
    prov: string;
    act: string;
    cur: CurrencyCode;
    realOrig: number;
    fx: number;
    real: number;
    pr: string;
    po: string;
  }) => {
    if (!currentProject || !activeFolder) return;
    const editing = expenseModal.row;
    let nextRows: ExpenseRow[];
    let nextNum = currentProject.meta.nextNum || currentProject.rows.length + 1;

    if (editing) {
      nextRows = currentProject.rows.map((r) =>
        r.id === editing.id
          ? {
              ...r,
              ...draft,
              review: false,
            }
          : r
      );
    } else {
      const nowIso = new Date().toISOString();
      const newRow: ExpenseRow = {
        id: Date.now(),
        created: nowIso,
        num: nextNum,
        ...draft,
        prDate: draft.pr ? nowIso : undefined,
      };
      nextNum++;
      nextRows = [...currentProject.rows, newRow];
    }

    const updated: ProjectData = {
      ...currentProject,
      meta: { ...currentProject.meta, nextNum },
      rows: nextRows,
    };
    setExpenseModal({ open: false, row: null });
    await persistCurrentProject(activeFolder, updated);
    showToast(t('Saved'));
  };

  const handleDeleteExpense = (row: ExpenseRow) => {
    if (!currentProject || !activeFolder) return;
    setConfirmState({
      open: true,
      title: t('Delete'),
      message: t('Move this expense to the Trash? You can restore it later.'),
      danger: true,
      onConfirm: async () => {
        setConfirmState((s) => ({ ...s, open: false }));
        const updated: ProjectData = {
          ...currentProject,
          rows: currentProject.rows.filter((r) => r.id !== row.id),
          trash: [...currentProject.trash, { ...row, deletedAt: new Date().toISOString() }],
        };
        await persistCurrentProject(activeFolder, updated);
        showToast(t('Trash Bin'));
      },
    });
  };

  const handleToggleSap = async (row: ExpenseRow, approved: boolean) => {
    if (!currentProject || !activeFolder) return;
    const updated: ProjectData = {
      ...currentProject,
      rows: currentProject.rows.map((r) =>
        r.id === row.id ? { ...r, sapDate: approved ? new Date().toISOString() : undefined } : r
      ),
    };
    await persistCurrentProject(activeFolder, updated);
    showToast(approved ? `${t('SAP Approval')}: ${t('Yes')}` : t('Pending'));
  };

  const handleUploadFile = async (
    row: ExpenseRow,
    kind: 'Quotation' | 'PO' | 'Invoice',
    file: File,
    slotIdx?: number
  ) => {
    if (!currentProject || !activeFolder) return;
    let folder = row.folder || `${safeFileName(row.po || 'NOPO')}`;
    let relPath = `${folder}/${kind}/${safeFileName(file.name)}`;

    if (dirHandle && !isSampleMode) {
      const saved = await saveExpenseAttachment(dirHandle, activeFolder, row, kind, file);
      folder = saved.folder;
      relPath = saved.relPath;
    }

    const nowIso = new Date().toISOString();
    const updated: ProjectData = {
      ...currentProject,
      rows: currentProject.rows.map((r) => {
        if (r.id !== row.id) return r;
        if (kind === 'PO') return { ...r, folder, poFile: relPath };
        if (kind === 'Quotation') {
          return { ...r, folder, quotes: [...(r.quotes || []), { file: relPath, date: nowIso }] };
        }
        const nextInv = [...(r.invoices || [])];
        if (typeof slotIdx === 'number' && slotIdx >= 0 && slotIdx < nextInv.length) {
          // Replace in place: keep slot number and position, update only the date
          nextInv[slotIdx] = { file: relPath, date: nowIso };
        } else {
          nextInv.push({ file: relPath, date: nowIso });
        }
        return { ...r, folder, invoices: nextInv };
      }),
    };
    await persistCurrentProject(activeFolder, updated);
    showToast(`${kind} PDF saved`);
  };

  const handleViewFile = async (relPath: string, title: string) => {
    if (isSampleMode || !dirHandle) {
      const sampleUrl = resolveSamplePdfUrl(relPath);
      if (sampleUrl) {
        setPdfModal({
          open: true,
          title,
          url: sampleUrl,
          filename: relPath.split('/').pop() || 'document.pdf',
          revoke: false,
        });
      } else {
        showToast(lang === 'es' ? 'Conecta la carpeta OneDrive para abrir este PDF.' : 'Connect your OneDrive folder to preview this PDF.');
      }
      return;
    }

    const file = await readRelativeFile(dirHandle, activeFolder, relPath);
    if (!file) {
      showToast('File not found in connected folder.');
      return;
    }
    const url = URL.createObjectURL(file);
    setPdfModal({ open: true, title, url, filename: file.name, revoke: true });
  };

  const handleClosePdf = () => {
    if (pdfModal.revoke && pdfModal.url) URL.revokeObjectURL(pdfModal.url);
    setPdfModal({ open: false, title: '', url: null, filename: 'document.pdf' });
  };

  const handleCopy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(`${label}: ${text}`);
    } catch {
      showToast('Copy failed');
    }
  };

  const handleImportProject = async (file: File) => {
    try {
      const buf = await file.arrayBuffer();
      let parsed: ProjectData | null = null;
      if (file.name.toLowerCase().endsWith('.zip')) {
        const files = await readZip(buf);
        const key = Object.keys(files).find((k) => k.endsWith('gastos.json'));
        if (key) {
          const text = new TextDecoder().decode(files[key]);
          const json = JSON.parse(text) as { data?: ProjectData } & ProjectData;
          parsed = json.data || json;
        }
      } else {
        const text = new TextDecoder().decode(buf);
        const json = JSON.parse(text) as { data?: ProjectData } & ProjectData;
        parsed = json.data || json;
      }
      if (!parsed || !parsed.meta?.name) {
        showToast('Not a valid PEC project export file.');
        return;
      }
      const folder = safeFileName(parsed.meta.name);
      const nextIndex = {
        ...index,
        projects: index.projects.some((p) => p.folder === folder)
          ? index.projects
          : [...index.projects, { id: `p${Date.now()}`, folder, name: parsed.meta.name }],
      };
      setIndex(nextIndex);
      setProjects((prev) => ({ ...prev, [folder]: parsed as ProjectData }));
      setActiveFolder(folder);
      if (dirHandle && !isSampleMode) {
        await saveProjectIndex(dirHandle, nextIndex);
        await saveProjectData(dirHandle, folder, parsed);
      }
      showToast(`Imported: ${parsed.meta.name}`);
    } catch {
      showToast('Could not import file.');
    }
  };

  const handleQuickZipDownload = async () => {
    try {
      const savedRepo = localStorage.getItem('pecGithubRepo') || '2hqr88/PEC';
      await downloadInstallerZip(savedRepo, 'main');
      showToast('PEC_Installer.zip descargado');
    } catch {
      showToast('No se pudo generar el ZIP');
    }
  };

  const handleQuickHeaderUpdate = async () => {
    setIsUpdating(true);
    try {
      if (dirHandle && !isSampleMode) {
        const idx = await loadProjectIndex(dirHandle);
        const fmt = await loadPoFormat(dirHandle);
        const loaded: Record<string, ProjectData> = {};
        for (const p of idx.projects) {
          const pd = await loadProjectData(dirHandle, p.folder);
          loaded[p.folder] = pd || createEmptyProjectData(p.name);
        }
        setIndex(idx);
        setProjects(loaded);
        setPoFormat(fmt);
        if (activeFolder && !loaded[activeFolder]) {
          setActiveFolder(idx.projects[0]?.folder || '');
        }
        const wait = await countWaitingInboxPdfs(
          dirHandle,
          idx.projects.map((p) => p.name)
        );
        setInboxWaiting(wait.total);
        showToast(t('PEC refreshed'));
      } else {
        const bundle = await loadAttachedSampleBundle();
        setIndex(bundle.index);
        setProjects(bundle.projects);
        setPoFormat(bundle.poFormat);
        if (!activeFolder || !bundle.projects[activeFolder]) {
          setActiveFolder(bundle.index.projects[0]?.folder || '');
        }
        showToast(t('PEC refreshed'));
      }
    } catch {
      showToast(lang === 'es' ? 'No se pudo recargar la carpeta. Verifica tu conexión.' : 'Could not refresh folder. Check your connection.');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        lang={lang}
        t={t}
        connectedName={dirHandle?.name || null}
        isSampleMode={isSampleMode}
        activeTab={activeTab}
        isUpdating={isUpdating}
        onConnect={handleConnectFolder}
        onOpenUpdates={() => navigateTab('updates')}
        onOpenGeneral={() => navigateTab('general')}
        onQuickUpdate={handleQuickHeaderUpdate}
        onGoHome={goProjectHome}
      />

      <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-4 sm:px-6">
        {activeTab === 'updates' ? (
          <UpdatesPanel onBack={goBackTab} onToast={showToast} />
        ) : activeTab === 'general' ? (
          <GeneralSettingsView
            lang={lang}
            theme={theme}
            poFormat={poFormat}
            dirHandle={dirHandle}
            isSampleMode={isSampleMode}
            t={t}
            onSetLang={setLang}
            onSetTheme={setTheme}
            onResetPoFormat={async () => {
              const next = { ...DEFAULT_PO_FORMAT };
              setPoFormat(next);
              if (dirHandle && !isSampleMode) await savePoFormat(dirHandle, next);
              showToast('Default PO format restored');
            }}
            onConnectFolder={handleConnectFolder}
            onOpenUpdates={() => navigateTab('updates')}
            onToast={showToast}
            onBack={goBackTab}
          />
        ) : (
          <div className="space-y-4">
            {/* GitHub & Sample Mode Notice Bar */}
            <div className="pec-surface flex flex-wrap items-center justify-between gap-3 rounded-lg border px-4 py-2.5 text-sm">
              <div className="flex flex-wrap items-center gap-2 text-[var(--pec-muted)]">
                <span className="font-semibold text-[var(--pec-text)]">
                  {dirHandle
                    ? `${t('Connected folder')}: ${dirHandle.name}`
                    : isSampleMode
                      ? `${t('Sample Preview')} · F-150 Bracket`
                      : t('Connect OneDrive folder')}
                </span>
                {savedHandle && !dirHandle && (
                  <button
                    type="button"
                    onClick={handleReconnect}
                    className="inline-flex items-center gap-1 font-semibold underline cursor-pointer"
                    style={{ color: 'var(--pec-accent)' }}
                  >
                    <FolderOpen className="h-3.5 w-3.5" />
                    <span>{t('Reconnect folder')}</span>
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleQuickZipDownload}
                  className="pec-surface inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold hover:bg-[var(--pec-subtle)] cursor-pointer"
                >
                  <FileArchive className="h-3.5 w-3.5" style={{ color: 'var(--pec-accent)' }} />
                  <span>PEC_Installer.zip</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('updates')}
                  className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold text-white cursor-pointer"
                  style={{ backgroundColor: 'var(--pec-accent)' }}
                >
                  <GitBranch className="h-3.5 w-3.5" />
                  <span>{t('GitHub & Updates')}</span>
                </button>
              </div>
            </div>

            {/* Project Sheet Tabs */}
            <div className="flex flex-wrap items-center gap-1 border-b border-[var(--pec-border)]">
              {index.projects.map((p) => {
                const active = p.folder === activeFolder;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setActiveFolder(p.folder)}
                    className={`rounded-t-lg border px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'pec-surface -mb-px border-[var(--pec-accent)] border-b-transparent text-[var(--pec-accent)]'
                        : 'border-transparent text-[var(--pec-muted)] hover:text-[var(--pec-text)]'
                    }`}
                  >
                    {p.name}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={handleCreateSheet}
                className="inline-flex items-center gap-1 rounded-t-lg px-3 py-2 text-sm font-medium text-[var(--pec-muted)] hover:text-[var(--pec-accent)] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>{t('+ New sheet')}</span>
              </button>
            </div>

            {currentProject && (
              <>
                {/* Sheet header */}
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h1 className="text-2xl font-bold tracking-tight">{currentProject.meta.name}</h1>
                      <button
                        type="button"
                        onClick={() => handleCopy(`PO# ${currentProject.meta.name}`, t('Copy email subject'))}
                        className="rounded p-1 text-[var(--pec-muted)] hover:text-[var(--pec-accent)] cursor-pointer"
                        title={t('Copy email subject')}
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="mt-0.5 flex flex-wrap gap-x-2 text-xs text-[var(--pec-muted)]">
                      {currentProject.meta.projectNo && (
                        <span className="font-mono-num">Project #{currentProject.meta.projectNo}</span>
                      )}
                      {currentProject.meta.rfc && <span className="font-mono-num">· RFC {currentProject.meta.rfc}</span>}
                      {currentProject.meta.currency && <span>· {currentProject.meta.currency}</span>}
                      {currentProject.meta.leader && (
                        <span className="font-semibold text-[var(--pec-text)]">
                          · {t('Leader')}: {currentProject.meta.leader}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        if (!dirHandle || isSampleMode) {
                          showToast(lang === 'es' ? 'Conecta la carpeta OneDrive para revisar _Inbox.' : 'Connect your OneDrive folder to scan _Inbox.');
                          return;
                        }
                        const res = await countWaitingInboxPdfs(
                          dirHandle,
                          index.projects.map((p) => p.name)
                        );
                        setInboxWaiting(res.total);
                        showToast(`_Inbox: ${res.total} waiting`);
                      }}
                      className="pec-surface relative inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold hover:bg-[var(--pec-subtle)] cursor-pointer"
                    >
                      <Mail className="h-3.5 w-3.5" style={{ color: 'var(--pec-accent)' }} />
                      <span>{t('Email POs')}</span>
                      {inboxWaiting > 0 && (
                        <span
                          className="font-mono-num ml-1 rounded-full px-1.5 text-[10px] font-bold text-white"
                          style={{ backgroundColor: 'var(--pec-bad-border)' }}
                        >
                          {inboxWaiting}
                        </span>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => exportProjectCsv(currentProject)}
                      className="pec-surface inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold hover:bg-[var(--pec-subtle)] cursor-pointer"
                    >
                      <Table className="h-3.5 w-3.5" style={{ color: 'var(--pec-ok-bar)' }} />
                      <span>{t('Export CSV')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => exportProjectZipDataOnly(currentProject)}
                      className="pec-surface inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold hover:bg-[var(--pec-subtle)] cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" style={{ color: 'var(--pec-accent)' }} />
                      <span>{t('Export Project')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        const inp = document.createElement('input');
                        inp.type = 'file';
                        inp.accept = '.zip,.json';
                        inp.onchange = () => {
                          const f = inp.files?.[0];
                          if (f) void handleImportProject(f);
                        };
                        inp.click();
                      }}
                      className="pec-surface inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold hover:bg-[var(--pec-subtle)] cursor-pointer"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      <span>{t('Import Project')}</span>
                    </button>
                  </div>
                </div>

                {/* Inner view tabs — clear segmented menu bar */}
                <div
                  role="tablist"
                  aria-label="Project navigation"
                  className="pec-subtle inline-flex w-fit max-w-full flex-wrap items-center gap-1.5 rounded-xl border border-[var(--pec-border)] p-1.5 shadow-xs"
                >
                  {(['expenses', 'dashboard', 'settings'] as const).map((tab) => {
                    const isActive = activeTab === tab;
                    const label =
                      tab === 'expenses'
                        ? t('Expenses')
                        : tab === 'dashboard'
                          ? t('Dashboard')
                          : t('Settings');
                    const icon =
                      tab === 'expenses' ? (
                        <ReceiptText className="h-4 w-4 shrink-0" />
                      ) : tab === 'dashboard' ? (
                        <LayoutDashboard className="h-4 w-4 shrink-0" />
                      ) : (
                        <SlidersHorizontal className="h-4 w-4 shrink-0" />
                      );
                    return (
                      <button
                        key={tab}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setActiveTab(tab)}
                        className={`inline-flex items-center gap-2 rounded-lg border px-5 py-2.5 text-[15px] font-bold tracking-tight transition-all cursor-pointer ${
                          isActive
                            ? 'border-transparent text-white shadow-sm'
                            : 'pec-surface border-[var(--pec-border)] text-[var(--pec-text)] opacity-85 hover:opacity-100 hover:border-[var(--pec-accent)]'
                        }`}
                        style={
                          isActive
                            ? { backgroundColor: 'var(--pec-accent)' }
                            : undefined
                        }
                      >
                        {icon}
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>

                {activeTab === 'expenses' && (
                  <ExpenseTable
                    data={currentProject}
                    lang={lang}
                    t={t}
                    onNewExpense={() => setExpenseModal({ open: true, row: null })}
                    onEditExpense={(row) => setExpenseModal({ open: true, row })}
                    onDeleteExpense={handleDeleteExpense}
                    onViewFile={handleViewFile}
                    onUploadFile={handleUploadFile}
                    onToggleSap={handleToggleSap}
                    onGoToSettings={() => setActiveTab('settings')}
                    onCopy={handleCopy}
                  />
                )}

                {activeTab === 'dashboard' && (
                  <DashboardView
                    data={currentProject}
                    projectKey={activeFolder}
                    lang={lang}
                    t={t}
                    onCopy={handleCopy}
                  />
                )}

                {activeTab === 'settings' && (
                  <SettingsView
                    data={currentProject}
                    t={t}
                    onSaveMeta={(meta: ProjectMeta) => {
                      const updated: ProjectData = { ...currentProject, meta };
                      void persistCurrentProject(activeFolder, updated);
                      showToast(t('Saved'));
                    }}
                    onRestoreTrash={(id) => {
                      const found = currentProject.trash.find((r) => r.id === id);
                      if (!found) return;
                      const { deletedAt: _, ...clean } = found;
                      void persistCurrentProject(activeFolder, {
                        ...currentProject,
                        rows: [...currentProject.rows, clean],
                        trash: currentProject.trash.filter((r) => r.id !== id),
                      });
                    }}
                    onDeleteTrashForever={(id) => {
                      void persistCurrentProject(activeFolder, {
                        ...currentProject,
                        trash: currentProject.trash.filter((r) => r.id !== id),
                      });
                    }}
                    onEmptyTrash={() => {
                      void persistCurrentProject(activeFolder, {
                        ...currentProject,
                        trash: [],
                      });
                    }}
                    onRemoveSheet={async () => {
                      const nextProjects = index.projects.filter((p) => p.folder !== activeFolder);
                      const nextIndex = { ...index, projects: nextProjects };
                      setIndex(nextIndex);
                      setActiveFolder(nextProjects[0]?.folder || '');
                      setActiveTab('expenses');
                      if (dirHandle && !isSampleMode) await saveProjectIndex(dirHandle, nextIndex);
                      showToast('Sheet tab removed');
                    }}
                    onDeleteSheetPermanently={() => {
                      setConfirmState({
                        open: true,
                        title: t('Delete permanently'),
                        message: `${currentProject.meta.name}`,
                        danger: true,
                        onConfirm: async () => {
                          setConfirmState((s) => ({ ...s, open: false }));
                          const nextProjects = index.projects.filter((p) => p.folder !== activeFolder);
                          const nextIndex = { ...index, projects: nextProjects };
                          setIndex(nextIndex);
                          const clone = { ...projects };
                          delete clone[activeFolder];
                          setProjects(clone);
                          setActiveFolder(nextProjects[0]?.folder || '');
                          setActiveTab('expenses');
                          if (dirHandle && !isSampleMode) await saveProjectIndex(dirHandle, nextIndex);
                          showToast('Sheet deleted');
                        },
                      });
                    }}
                    onViewDoc={handleViewFile}
                    onUploadDoc={async (file) => {
                      const nowIso = new Date().toISOString();
                      const doc = {
                        id: `d${Date.now()}`,
                        name: file.name.replace(/\.[^.]+$/, ''),
                        file: `Documents/${safeFileName(file.name)}`,
                        orig: file.name,
                        size: file.size,
                        date: nowIso,
                      };
                      await persistCurrentProject(activeFolder, {
                        ...currentProject,
                        docs: [...currentProject.docs, doc],
                      });
                      showToast(`${file.name} added`);
                    }}
                    onDeleteDoc={(id) => {
                      void persistCurrentProject(activeFolder, {
                        ...currentProject,
                        docs: currentProject.docs.filter((d) => d.id !== id),
                      });
                    }}
                  />
                )}
              </>
            )}
          </div>
        )}
      </main>

      <footer className="mx-auto flex w-full max-w-[1600px] items-center justify-end px-4 py-4 text-right text-xs text-[var(--pec-muted)] sm:px-6">
        <div className="font-mono-num">
          <span className="font-bold text-[var(--pec-text)]">PEC V{PEC_VERSION}</span> · {PEC_RELEASE} ·{' '}
          {t('Developer')}: {PEC_DEVELOPER}
        </div>
      </footer>

      {/* Modals */}
      <ExpenseModal
        open={expenseModal.open}
        row={expenseModal.row}
        lines={currentProject?.meta.lines || ['Sta05']}
        baseCurrency={currentProject?.meta.currency || 'USD'}
        rates={currentProject?.meta.rates?.[currentProject?.meta.currency || 'USD'] || {}}
        t={t}
        onClose={() => setExpenseModal({ open: false, row: null })}
        onSave={handleSaveExpense}
      />

      <ConfirmModal
        open={confirmState.open}
        title={confirmState.title}
        message={confirmState.message}
        confirmLabel={t('Yes')}
        cancelLabel={t('Cancel')}
        danger={confirmState.danger}
        onConfirm={confirmState.onConfirm}
        onCancel={() => setConfirmState((s) => ({ ...s, open: false }))}
      />

      <PromptModal
        open={promptState.open}
        title={promptState.title}
        label={promptState.label}
        defaultValue={promptState.defaultValue}
        confirmLabel={t('Save')}
        cancelLabel={t('Cancel')}
        onConfirm={promptState.onConfirm}
        onCancel={() => setPromptState((s) => ({ ...s, open: false }))}
      />

      <PdfViewerModal
        open={pdfModal.open}
        title={pdfModal.title}
        url={pdfModal.url}
        filename={pdfModal.filename}
        t={t}
        onClose={handleClosePdf}
      />

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
