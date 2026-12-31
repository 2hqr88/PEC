/*
 * MANDATORY RULE: Every time PEC is updated (feature change or version bump),
 * update BOTH manuals (src/components/ManualView.tsx and the embedded manual
 * in public/assets/aistudio/PEC_3c6f3fd7.html) and bump PEC_MANUAL_DATE.
 */
export const PEC_VERSION = '0.37.0';
export const PEC_RELEASE = '20261231';
export const PEC_MANUAL_DATE = '2026-12-31';
export const PEC_DEVELOPER = '2HQR88';

export type CurrencyCode = 'USD' | 'EUR' | 'MXN';
export type ThemeMode = 'auto' | 'contrast' | 'dark' | 'light' | 'aero';
export type LangMode = 'en' | 'es';
export type MainTab = 'expenses' | 'dashboard' | 'settings' | 'general' | 'updates';
export type ExpenseFilterStatus = 'all' | 'pend' | 'fac' | 'prnopo' | 'nopo' | 'od' | 'rev';

export interface ProjectEntry {
  id: string;
  folder: string;
  name: string;
}

export interface ProjectIndex {
  layout: number;
  projects: ProjectEntry[];
}

export interface LineInfo {
  wbs: string;
  ctn: string;
  cc: string;
}

export interface ProjectMeta {
  name: string;
  projectNo?: string;
  rfc?: string;
  capex?: string;
  opex?: string;
  currency: CurrencyCode;
  leader: string;
  rates: Partial<Record<CurrencyCode, Partial<Record<CurrencyCode, number>>>>;
  nextNum: number;
  forecast?: number;
  authorized: number;
  lines: string[];
  lineInfo?: Record<string, LineInfo>;
}

export interface FileEntry {
  file: string | null;
  date: string | null;
}

export interface ExpenseRow {
  id: number;
  created: string;
  num: number;
  linea: string;
  act: string;
  prov: string;
  cur: CurrencyCode;
  fx: number;
  realOrig: number;
  real: number;
  pr?: string;
  po?: string;
  folder?: string;
  poFile?: string;
  prDate?: string;
  quotes?: FileEntry[];
  invoices?: FileEntry[];
  sapDate?: string;
  review?: boolean;
  deletedAt?: string;
}

export interface DocItem {
  id: string;
  name: string;
  file: string;
  orig: string;
  size: number;
  date: string;
}

export interface ProjectData {
  meta: ProjectMeta;
  rows: ExpenseRow[];
  trash: ExpenseRow[];
  docs: DocItem[];
}

export interface PoFieldRule {
  kind: 'label' | 'pos';
  label?: string;
  shape?: 'num' | 'cur' | 'money';
  re?: string;
  p?: number;
  x?: number;
  y?: number;
}

export interface PoFormatRules {
  po?: PoFieldRule;
  pr?: PoFieldRule;
  supplier?: PoFieldRule;
  currency?: PoFieldRule;
  total?: PoFieldRule;
  sample?: string;
  savedAt?: string;
  sampleFile?: string;
}

export interface InboxScanResult {
  imported: number;
  notImported: number;
  waiting: number;
  waitingFiles: string[];
}

export const CURRENCIES: CurrencyCode[] = ['USD', 'EUR', 'MXN'];

export function otherCurrencies(base: CurrencyCode): CurrencyCode[] {
  return CURRENCIES.filter((c) => c !== base);
}

export const DEFAULT_PO_FORMAT: PoFormatRules = {
  po: { kind: 'label', label: 'Document Number', shape: 'num', re: '^\\d{6,12}$' },
  pr: { kind: 'label', label: 'Purchase Requisition #', shape: 'num', re: '^\\d{6,12}$' },
  supplier: { kind: 'pos', p: 0, x: 21, y: 696 },
  currency: { kind: 'label', label: 'Currency', shape: 'cur' },
  total: { kind: 'label', label: 'Net Value', shape: 'money' },
};

export function createEmptyProjectData(name: string, leader = ''): ProjectData {
  return {
    meta: {
      name,
      projectNo: '',
      rfc: '',
      capex: '',
      opex: '',
      currency: 'USD',
      leader,
      rates: { USD: { EUR: 0.85, MXN: 18.5 } },
      nextNum: 1,
      forecast: 0,
      authorized: 0,
      lines: ['Sta05'],
      lineInfo: { Sta05: { wbs: '', ctn: '', cc: '' } },
    },
    rows: [],
    trash: [],
    docs: [],
  };
}

export function formatMoney(amount: number, currency: CurrencyCode = 'USD'): string {
  return (+amount || 0).toLocaleString('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatDateShort(iso?: string | null, lang: LangMode = 'en'): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString(lang === 'es' ? 'es-MX' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  });
}

export function formatTimeShort(iso?: string | null, lang: LangMode = 'en'): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString(lang === 'es' ? 'es-MX' : 'en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function daysSince(iso?: string | null): number {
  if (!iso) return 0;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 0;
  return Math.floor((Date.now() - d.getTime()) / 86400000);
}

export function safeFileName(value: string): string {
  return String(value).replace(/[^\w.-]+/g, '_');
}

export function formatInvoiceNum(idx: number): string {
  return `(${String(idx + 1).padStart(2, '0')})`;
}

export function computeRequiredMissing(meta: ProjectMeta): string[] {
  const missing: string[] = [];
  if (!meta.name?.trim()) missing.push('Project name');
  if (!meta.leader?.trim()) missing.push('Leader');
  if (!meta.currency) missing.push('Investment currency');
  if (!meta.authorized || meta.authorized <= 0) missing.push('Authorized amount');
  const others = otherCurrencies(meta.currency);
  const rateMap = meta.rates?.[meta.currency] || {};
  for (const c of others) {
    if (!rateMap[c] || Number(rateMap[c]) <= 0) {
      missing.push(`FX ${meta.currency} → ${c}`);
    }
  }
  return missing;
}
