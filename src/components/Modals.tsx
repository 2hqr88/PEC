import { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';
import type { CurrencyCode, ExpenseRow } from '../types/pec';
import { CURRENCIES } from '../types/pec';

interface ExpenseModalProps {
  open: boolean;
  row: ExpenseRow | null;
  lines: string[];
  baseCurrency: CurrencyCode;
  rates: Partial<Record<CurrencyCode, number>>;
  t: (key: string) => string;
  onClose: () => void;
  onSave: (draft: {
    linea: string;
    prov: string;
    act: string;
    cur: CurrencyCode;
    realOrig: number;
    fx: number;
    real: number;
    pr: string;
    po: string;
  }) => void;
}

export function ExpenseModal({
  open,
  row,
  lines,
  baseCurrency,
  rates,
  t,
  onClose,
  onSave,
}: ExpenseModalProps) {
  const [linea, setLinea] = useState(lines[0] || '');
  const [prov, setProv] = useState('');
  const [act, setAct] = useState('');
  const [cur, setCur] = useState<CurrencyCode>(baseCurrency);
  const [amount, setAmount] = useState('');
  const [pr, setPr] = useState('');
  const [po, setPo] = useState('');

  useEffect(() => {
    if (!open) return;
    if (row) {
      setLinea(row.linea || lines[0] || '');
      setProv(row.prov || '');
      setAct(row.act || '');
      setCur(row.cur || baseCurrency);
      setAmount(row.realOrig ? String(row.realOrig) : '');
      setPr(row.pr || '');
      setPo(row.po || '');
    } else {
      setLinea(lines[0] || '');
      setProv('');
      setAct('');
      setCur(baseCurrency);
      setAmount('');
      setPr('');
      setPo('');
    }
  }, [open, row, lines, baseCurrency]);

  if (!open) return null;

  const computeFx = (c: CurrencyCode): number => {
    if (c === baseCurrency) return 1;
    const perBase = rates[c];
    if (perBase && perBase > 0) return 1 / perBase;
    return 1;
  };

  const numAmount = Number(amount) || 0;
  const fx = row && row.cur === cur && row.fx ? row.fx : computeFx(cur);
  const converted = Number((numAmount * fx).toFixed(2));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      linea: linea.trim(),
      prov: prov.trim(),
      act: act.trim(),
      cur,
      realOrig: numAmount,
      fx,
      real: converted,
      pr: pr.trim(),
      po: po.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="pec-surface w-full max-w-md rounded-xl border p-5 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-base font-bold">
            {row ? t('Edit Expense') : t('New Expense')}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 hover:bg-[var(--pec-subtle)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <label className="block text-xs font-medium text-[var(--pec-muted)]">
            {t('Line')}
            <select
              value={linea}
              onChange={(e) => setLinea(e.target.value)}
              className="pec-surface mt-1 w-full rounded-lg border px-3 py-2 text-sm text-[var(--pec-text)]"
            >
              {lines.map((ln) => (
                <option key={ln} value={ln}>
                  {ln}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-xs font-medium text-[var(--pec-muted)]">
            {t('Supplier')}
            <input
              type="text"
              value={prov}
              onChange={(e) => setProv(e.target.value)}
              className="pec-surface mt-1 w-full rounded-lg border px-3 py-2 text-sm text-[var(--pec-text)]"
            />
          </label>

          <label className="block text-xs font-medium text-[var(--pec-muted)]">
            {t('Activity')}
            <input
              type="text"
              maxLength={100}
              required
              value={act}
              onChange={(e) => setAct(e.target.value)}
              className="pec-surface mt-1 w-full rounded-lg border px-3 py-2 text-sm text-[var(--pec-text)]"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs font-medium text-[var(--pec-muted)]">
              {t('Invoice currency')}
              <select
                value={cur}
                onChange={(e) => setCur(e.target.value as CurrencyCode)}
                className="pec-surface mt-1 w-full rounded-lg border px-3 py-2 text-sm text-[var(--pec-text)]"
              >
                {CURRENCIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-xs font-medium text-[var(--pec-muted)]">
              {`Net Value (${cur})`}
              <input
                type="number"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="pec-surface font-mono-num mt-1 w-full rounded-lg border px-3 py-2 text-sm text-[var(--pec-text)]"
              />
            </label>
          </div>

          <p className="text-[11px] text-[var(--pec-muted)]">
            {t('Enter the Net Value (without tax), as shown in the PO.')}
            {cur !== baseCurrency && ` (≈ ${converted.toLocaleString('en-US', { minimumFractionDigits: 2 })} ${baseCurrency})`}
          </p>

          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs font-medium text-[var(--pec-muted)]">
              {t('PR# (purchase requisition)')}
              <input
                type="text"
                value={pr}
                onChange={(e) => setPr(e.target.value)}
                className="pec-surface font-mono-num mt-1 w-full rounded-lg border px-3 py-2 text-sm text-[var(--pec-text)]"
              />
            </label>
            <label className="block text-xs font-medium text-[var(--pec-muted)]">
              {t('PO# (purchase order)')}
              <input
                type="text"
                value={po}
                onChange={(e) => setPo(e.target.value)}
                className="pec-surface font-mono-num mt-1 w-full rounded-lg border px-3 py-2 text-sm text-[var(--pec-text)]"
              />
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="pec-surface rounded-lg border px-3.5 py-2 text-sm font-medium hover:bg-[var(--pec-subtle)] cursor-pointer"
            >
              {t('Cancel')}
            </button>
            <button
              type="submit"
              className="rounded-lg px-4 py-2 text-sm font-semibold text-white cursor-pointer"
              style={{ backgroundColor: 'var(--pec-accent)' }}
            >
              {t('Save')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface ConfirmModalProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel,
  danger,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="pec-surface w-full max-w-sm space-y-4 rounded-xl border p-5 shadow-xl">
        <h3 className="text-base font-bold">{title}</h3>
        <p className="text-sm text-[var(--pec-muted)]">{message}</p>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="pec-surface rounded-lg border px-3.5 py-1.5 text-sm font-medium hover:bg-[var(--pec-subtle)] cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-lg px-3.5 py-1.5 text-sm font-semibold text-white cursor-pointer"
            style={{ backgroundColor: danger ? 'var(--pec-bad-border)' : 'var(--pec-accent)' }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

interface PromptModalProps {
  open: boolean;
  title: string;
  label: string;
  defaultValue?: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: (value: string) => void;
  onCancel: () => void;
}

export function PromptModal({
  open,
  title,
  label,
  defaultValue = '',
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
}: PromptModalProps) {
  const [val, setVal] = useState(defaultValue);
  useEffect(() => {
    if (open) setVal(defaultValue);
  }, [open, defaultValue]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onConfirm(val.trim());
        }}
        className="pec-surface w-full max-w-sm space-y-4 rounded-xl border p-5 shadow-xl"
      >
        <h3 className="text-base font-bold">{title}</h3>
        <label className="block text-xs font-medium text-[var(--pec-muted)]">
          {label}
          <input
            type="text"
            autoFocus
            value={val}
            onChange={(e) => setVal(e.target.value)}
            className="pec-surface mt-1 w-full rounded-lg border px-3 py-2 text-sm text-[var(--pec-text)]"
          />
        </label>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="pec-surface rounded-lg border px-3.5 py-1.5 text-sm font-medium hover:bg-[var(--pec-subtle)] cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            type="submit"
            className="rounded-lg px-3.5 py-1.5 text-sm font-semibold text-white cursor-pointer"
            style={{ backgroundColor: 'var(--pec-accent)' }}
          >
            {confirmLabel}
          </button>
        </div>
      </form>
    </div>
  );
}

interface PdfViewerModalProps {
  open: boolean;
  title: string;
  url: string | null;
  filename: string;
  t: (key: string) => string;
  onClose: () => void;
}

export function PdfViewerModal({ open, title, url, filename, t, onClose }: PdfViewerModalProps) {
  if (!open || !url) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="pec-surface flex h-[86vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border shadow-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-[var(--pec-border)] px-4 py-3">
          <div className="truncate text-sm font-bold">{title}</div>
          <div className="flex items-center gap-2">
            <a
              href={url}
              download={filename}
              className="pec-surface inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold hover:bg-[var(--pec-subtle)]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{t('Download')}</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              className="pec-surface inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold hover:bg-[var(--pec-subtle)] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              <span>{t('Close')}</span>
            </button>
          </div>
        </div>
        <iframe src={url} title={title} className="h-full w-full flex-1 bg-white" />
      </div>
    </div>
  );
}
