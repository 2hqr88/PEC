import type { ExpenseRow, ProjectData, ProjectIndex, PoFormatRules } from '../types/pec';
import { DEFAULT_PO_FORMAT, formatDateShort, formatTimeShort, safeFileName } from '../types/pec';
import { buildZip, strToUtf8, triggerDownload } from './zip';

declare global {
  interface Window {
    showDirectoryPicker?: (opts?: { mode?: 'read' | 'readwrite' }) => Promise<FileSystemDirectoryHandle>;
  }
}

const IDB_NAME = 'gastosApp';
const IDB_STORE = 'handles';
const IDB_KEY = 'dir';

function openHandleDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(IDB_STORE)) {
        req.result.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveDirHandle(handle: FileSystemDirectoryHandle): Promise<void> {
  const db = await openHandleDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).put(handle, IDB_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function loadDirHandle(): Promise<FileSystemDirectoryHandle | null> {
  try {
    const db = await openHandleDb();
    return new Promise((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(IDB_KEY);
      req.onsuccess = () => resolve((req.result as FileSystemDirectoryHandle) || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function ensurePermission(handle: FileSystemDirectoryHandle): Promise<boolean> {
  const h = handle as FileSystemDirectoryHandle & {
    queryPermission?: (o: { mode: string }) => Promise<string>;
    requestPermission?: (o: { mode: string }) => Promise<string>;
  };
  if (!h.queryPermission || !h.requestPermission) return true;
  if ((await h.queryPermission({ mode: 'readwrite' })) === 'granted') return true;
  return (await h.requestPermission({ mode: 'readwrite' })) === 'granted';
}

export async function getSubDir(
  parent: FileSystemDirectoryHandle,
  name: string,
  create = false
): Promise<FileSystemDirectoryHandle | null> {
  try {
    return await parent.getDirectoryHandle(name, { create });
  } catch {
    return null;
  }
}

export async function readJsonFile<T>(dir: FileSystemDirectoryHandle, name: string): Promise<T | null> {
  try {
    const fh = await dir.getFileHandle(name);
    const file = await fh.getFile();
    const text = await file.text();
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

export async function writeJsonFile(dir: FileSystemDirectoryHandle, name: string, data: unknown): Promise<void> {
  const fh = await dir.getFileHandle(name, { create: true });
  const writable = await fh.createWritable();
  await writable.write(JSON.stringify(data, null, 1));
  await writable.close();
}

export async function writeBinaryFile(dir: FileSystemDirectoryHandle, name: string, file: Blob): Promise<void> {
  const fh = await dir.getFileHandle(name, { create: true });
  const writable = await fh.createWritable();
  await writable.write(file);
  await writable.close();
}

export async function loadProjectIndex(root: FileSystemDirectoryHandle): Promise<ProjectIndex> {
  const dataDir = await getSubDir(root, '_Data', true);
  if (dataDir) {
    const idx = await readJsonFile<ProjectIndex>(dataDir, 'projects.json');
    if (idx && Array.isArray(idx.projects)) return idx;
  }
  return { layout: 2, projects: [] };
}

export async function saveProjectIndex(root: FileSystemDirectoryHandle, index: ProjectIndex): Promise<void> {
  const dataDir = await getSubDir(root, '_Data', true);
  if (!dataDir) throw new Error('Cannot access _Data folder');
  await writeJsonFile(dataDir, 'projects.json', index);
}

export async function loadPoFormat(root: FileSystemDirectoryHandle): Promise<PoFormatRules> {
  const dataDir = await getSubDir(root, '_Data', true);
  if (!dataDir) return { ...DEFAULT_PO_FORMAT };
  const poDir = await getSubDir(dataDir, 'PO_Format', false);
  if (!poDir) return { ...DEFAULT_PO_FORMAT };
  const saved = await readJsonFile<PoFormatRules>(poDir, 'po-format.json');
  return saved || { ...DEFAULT_PO_FORMAT };
}

export async function savePoFormat(root: FileSystemDirectoryHandle, format: PoFormatRules): Promise<void> {
  const dataDir = await getSubDir(root, '_Data', true);
  if (!dataDir) return;
  const poDir = await getSubDir(dataDir, 'PO_Format', true);
  if (!poDir) return;
  await writeJsonFile(poDir, 'po-format.json', {
    ...format,
    savedAt: new Date().toISOString(),
  });
}

export async function loadProjectData(root: FileSystemDirectoryHandle, folder: string): Promise<ProjectData | null> {
  const projRoot = await getSubDir(root, 'Projects', true);
  if (!projRoot) return null;
  const dir = await getSubDir(projRoot, folder, true);
  if (!dir) return null;
  const data = await readJsonFile<ProjectData>(dir, 'gastos.json');
  if (!data) return null;
  return {
    meta: data.meta,
    rows: Array.isArray(data.rows) ? data.rows : [],
    trash: Array.isArray(data.trash) ? data.trash : [],
    docs: Array.isArray(data.docs) ? data.docs : [],
  };
}

export async function saveProjectData(root: FileSystemDirectoryHandle, folder: string, data: ProjectData): Promise<void> {
  const projRoot = await getSubDir(root, 'Projects', true);
  if (!projRoot) throw new Error('Cannot access Projects folder');
  const dir = await getSubDir(projRoot, folder, true);
  if (!dir) throw new Error('Cannot access project folder');
  await writeJsonFile(dir, 'gastos.json', data);
}

export async function saveExpenseAttachment(
  root: FileSystemDirectoryHandle,
  projectFolder: string,
  row: ExpenseRow,
  kind: 'Quotation' | 'PO' | 'Invoice',
  file: File
): Promise<{ folder: string; relPath: string }> {
  const projRoot = await getSubDir(root, 'Projects', true);
  if (!projRoot) throw new Error('Missing Projects folder');
  const pDir = await getSubDir(projRoot, projectFolder, true);
  if (!pDir) throw new Error('Missing project folder');

  const d = row.created ? new Date(row.created) : new Date();
  const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const numStr = String(row.num).padStart(4, '0');
  const poPart = safeFileName(row.po || 'NOPO');
  const itemFolder = row.folder || `${stamp}-${numStr}_${poPart}`;

  const itemDir = await getSubDir(pDir, itemFolder, true);
  if (!itemDir) throw new Error('Missing item folder');
  const kindDir = await getSubDir(itemDir, kind, true);
  if (!kindDir) throw new Error(`Missing ${kind} folder`);

  const targetName = safeFileName(file.name);
  await writeBinaryFile(kindDir, targetName, file);
  return { folder: itemFolder, relPath: `${itemFolder}/${kind}/${targetName}` };
}

export async function readRelativeFile(
  root: FileSystemDirectoryHandle,
  projectFolder: string,
  relPath: string
): Promise<File | null> {
  try {
    const projRoot = await getSubDir(root, 'Projects', false);
    if (!projRoot) return null;
    let cur = await getSubDir(projRoot, projectFolder, false);
    if (!cur) return null;
    const parts = relPath.split('/').filter(Boolean);
    for (let i = 0; i < parts.length - 1; i++) {
      cur = await getSubDir(cur, parts[i], false);
      if (!cur) return null;
    }
    const fh = await cur.getFileHandle(parts[parts.length - 1]);
    return await fh.getFile();
  } catch {
    return null;
  }
}

export async function countWaitingInboxPdfs(
  root: FileSystemDirectoryHandle,
  knownNames: string[]
): Promise<{ total: number; folders: string[] }> {
  const inbox = await getSubDir(root, '_Inbox', false);
  if (!inbox) return { total: 0, folders: [] };
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  const known = new Set(knownNames.map(norm));
  let total = 0;
  const folders: string[] = [];

  const iterable = inbox as FileSystemDirectoryHandle & {
    entries: () => AsyncIterable<[string, FileSystemHandle]>;
  };
  for await (const [name, handle] of iterable.entries()) {
    if (handle.kind !== 'directory' || name.startsWith('_')) continue;
    if (known.has(norm(name))) continue;
    const sub = handle as FileSystemDirectoryHandle & {
      entries: () => AsyncIterable<[string, FileSystemHandle]>;
    };
    let subCount = 0;
    for await (const [fn, fh] of sub.entries()) {
      if (fh.kind === 'file' && fn.toLowerCase().endsWith('.pdf')) subCount++;
    }
    if (subCount > 0) {
      total += subCount;
      folders.push(`${name} (${subCount})`);
    }
  }
  return { total, folders };
}

export function exportProjectCsv(data: ProjectData): void {
  const headers = [
    'No.',
    'Line',
    'Supplier',
    'Activity',
    'Invoice Currency',
    'Net Value (invoice cur)',
    'FX (base per 1 invoice cur)',
    `Net Value (${data.meta.currency})`,
    'PR#',
    'PO#',
    'Invoice Dates',
    'SAP Approval Date',
    'Item Folder',
  ];
  const escCsv = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = [headers.map(escCsv).join(',')];
  for (const r of data.rows) {
    const invDates = (r.invoices || [])
      .map((inv, idx) => (inv.file ? `(${String(idx + 1).padStart(2, '0')}) ${formatDateShort(inv.date)}` : ''))
      .filter(Boolean)
      .join(' | ');
    lines.push(
      [
        String(r.num).padStart(4, '0'),
        r.linea,
        r.prov,
        r.act,
        r.cur,
        r.realOrig,
        r.fx,
        r.real,
        r.pr || '',
        r.po || '',
        invDates,
        r.sapDate ? `${formatDateShort(r.sapDate)} ${formatTimeShort(r.sapDate)}` : '',
        r.folder || '',
      ]
        .map(escCsv)
        .join(',')
    );
  }
  triggerDownload(
    new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }),
    `${safeFileName(data.meta.name || 'PEC')}_expenses.csv`
  );
}

export function exportProjectZipDataOnly(data: ProjectData): void {
  const payload = JSON.stringify({ pecExport: 1, exportedAt: new Date().toISOString(), data }, null, 2);
  const blob = buildZip([{ name: 'gastos.json', data: strToUtf8(payload) }]);
  triggerDownload(blob, `PEC_${safeFileName(data.meta.name || 'project')}.zip`);
}
