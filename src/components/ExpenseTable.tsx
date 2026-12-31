import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Eye,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  ExpenseFilterStatus,
  ExpenseRow,
  LangMode,
  ProjectData,
} from '../types/pec';
import {
  computeRequiredMissing,
  daysSince,
  formatDateShort,
  formatInvoiceNum,
  formatMoney,
  formatTimeShort,
  otherCurrencies,
} from '../types/pec';

interface ExpenseTableProps {
  data: ProjectData;
  lang: LangMode;
  t: (key: string) => string;
  onNewExpense: () => void;
  onEditExpense: (row: ExpenseRow) => void;
  onDeleteExpense: (row: ExpenseRow) => void;
  onViewFile: (relPath: string, title: string) => void;
  onUploadFile: (row: ExpenseRow, kind: 'Quotation' | 'PO' | 'Invoice', file: File, slotIdx?: number) => void;
  onToggleSap: (row: ExpenseRow, approved: boolean) => void;
  onGoToSettings: () => void;
  onCopy: (text: string, label: string) => void;
}

export function ExpenseTable({
  data,
  lang,
  t,
  onNewExpense,
  onEditExpense,
  onDeleteExpense,
  onViewFile,
  onUploadFile,
  onToggleSap,
  onGoToSettings,
  onCopy,
}: ExpenseTableProps) {
  const [query, setQuery] = useState('');
  const [lineFilter, setLineFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<ExpenseFilterStatus>('all');
  const [dragKey, setDragKey] = useState<string | null>(null);
  const [linePop, setLinePop] = useState<{ line: string; left: number; top: number } | null>(null);

  useEffect(() => {
    if (!linePop) return;
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target?.closest('[data-line-pop]') && !target?.closest('[data-line-btn]')) {
        setLinePop(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLinePop(null);
    };
    const onScroll = () => setLinePop(null);
    document.addEventListener('click', onDocClick);
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScroll, true);
    return () => {
      document.removeEventListener('click', onDocClick);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', onScroll, true);
    };
  }, [linePop]);

  const openLinePop = (e: React.MouseEvent<HTMLButtonElement>, line: string) => {
    const r = e.currentTarget.getBoundingClientRect();
    const width = 300;
    const left = Math.max(8, Math.min(r.left, window.innerWidth - width - 12));
    setLinePop((prev) => (prev?.line === line && Math.abs(prev.top - (r.bottom + 6)) < 2 ? null : { line, left, top: r.bottom + 6 }));
  };

  const baseCur = data.meta.currency || 'USD';
  const fxOther = otherCurrencies(baseCur);
  const rateMap = data.meta.rates?.[baseCur] || {};
  const missingReq = computeRequiredMissing(data.meta);

  const stats = useMemo(() => {
    let withPo = 0;
    let invoiced = 0;
    let poNoInv = 0;
    let prNoPo = 0;
    let overdue = 0;
    let pendingReview = 0;

    const poCounts = new Map<string, number>();
    const prCounts = new Map<string, number>();

    for (const r of data.rows) {
      const hasInv = (r.invoices || []).some((i) => i.file);
      const isSap = Boolean(r.sapDate);
      if (isSap) {
        invoiced += r.real || 0;
      } else if (r.po || r.poFile) {
        withPo += r.real || 0;
      }
      if (r.po && !hasInv) poNoInv++;
      if (r.pr && !r.po) prNoPo++;
      if (r.po && !hasInv && r.prDate && daysSince(r.prDate) >= 15) overdue++;
      if (r.review) pendingReview++;

      if (r.po) poCounts.set(r.po.trim(), (poCounts.get(r.po.trim()) || 0) + 1);
      if (r.pr) prCounts.set(r.pr.trim(), (prCounts.get(r.pr.trim()) || 0) + 1);
    }

    const dupPos = new Set([...poCounts.entries()].filter(([, n]) => n > 1).map(([k]) => k));
    const dupPrs = new Set([...prCounts.entries()].filter(([, n]) => n > 1).map(([k]) => k));
    const totalSpent = withPo + invoiced;
    const auth = data.meta.authorized || 0;
    const remaining = auth - totalSpent;

    return {
      withPo,
      invoiced,
      totalSpent,
      remaining,
      poNoInv,
      prNoPo,
      overdue,
      pendingReview,
      dupCount: dupPos.size + dupPrs.size,
      dupPos,
      dupPrs,
      pctWithPo: auth > 0 ? (withPo / auth) * 100 : 0,
      pctInvoiced: auth > 0 ? (invoiced / auth) * 100 : 0,
    };
  }, [data]);

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.rows.filter((r) => {
      if (lineFilter && r.linea !== lineFilter) return false;
      const hasInv = (r.invoices || []).some((i) => i.file);
      const isOverdue = Boolean(r.po && !hasInv && r.prDate && daysSince(r.prDate) >= 15);
      if (statusFilter === 'pend' && !(r.po && !hasInv)) return false;
      if (statusFilter === 'fac' && !hasInv) return false;
      if (statusFilter === 'prnopo' && !(r.pr && !r.po)) return false;
      if (statusFilter === 'nopo' && Boolean(r.po)) return false;
      if (statusFilter === 'od' && !isOverdue) return false;
      if (statusFilter === 'rev' && !r.review) return false;
      if (q) {
        const hay = `${String(r.num).padStart(4, '0')} ${r.prov} ${r.act} ${r.pr || ''} ${r.po || ''} ${r.linea}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [data.rows, query, lineFilter, statusFilter]);

  const handleDrop = (
    e: React.DragEvent,
    row: ExpenseRow,
    kind: 'Quotation' | 'PO' | 'Invoice',
    slotIdx?: number
  ) => {
    e.preventDefault();
    setDragKey(null);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    onUploadFile(row, kind, file, slotIdx);
  };

  const triggerFilePick = (
    row: ExpenseRow,
    kind: 'Quotation' | 'PO' | 'Invoice',
    slotIdx?: number
  ) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/pdf,.pdf';
    input.onchange = () => {
      const f = input.files?.[0];
      if (f) onUploadFile(row, kind, f, slotIdx);
    };
    input.click();
  };

  return (
    <div className="space-y-4">
      {missingReq.length > 0 && (
        <button
          type="button"
          onClick={onGoToSettings}
          className="flex w-full items-center gap-2 rounded-lg border px-3.5 py-2.5 text-left text-sm font-medium cursor-pointer"
          style={{
            backgroundColor: 'var(--pec-warn-bg)',
            borderColor: 'var(--pec-warn-border)',
            color: 'var(--pec-warn-text)',
          }}
        >
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>
            {lang === 'es'
              ? `Completa la configuración obligatoria: ${missingReq.join(', ')}`
              : `Complete the required settings: ${missingReq.join(', ')}`}
          </span>
        </button>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-7">
        <div className="pec-surface rounded-lg border p-3">
          <div className="text-xs text-[var(--pec-muted)]">{t('Authorized')}</div>
          <div className="font-mono-num mt-1 text-lg font-bold tracking-tight">
            {formatMoney(data.meta.authorized, baseCur)}
          </div>
        </div>

        {(data.meta.forecast || 0) > 0 && (
          <div className="pec-surface rounded-lg border p-3">
            <div className="text-xs text-[var(--pec-muted)]">{t('Forecast (reference)')}</div>
            <div className="font-mono-num mt-1 text-lg font-bold tracking-tight">
              {formatMoney(data.meta.forecast || 0, baseCur)}
            </div>
          </div>
        )}

        <div className="pec-surface rounded-lg border p-3">
          <div className="text-xs" style={{ color: 'var(--pec-po-bar)' }}>
            {t('Net Value with PO')}
          </div>
          <div className="font-mono-num mt-1 text-lg font-bold tracking-tight">
            {formatMoney(stats.withPo, baseCur)}
          </div>
          <div className="font-mono-num text-xs text-[var(--pec-muted)]">
            {stats.pctWithPo.toFixed(1)}%
          </div>
        </div>

        <div className="pec-surface rounded-lg border p-3">
          <div className="text-xs" style={{ color: 'var(--pec-ok-text)' }}>
            {t('Net Value Invoiced')}
          </div>
          <div className="font-mono-num mt-1 text-lg font-bold tracking-tight">
            {formatMoney(stats.invoiced, baseCur)}
          </div>
          <div className="font-mono-num text-xs text-[var(--pec-muted)]">
            {stats.pctInvoiced.toFixed(1)}%
          </div>
        </div>

        <div
          className="rounded-lg border p-3"
          style={
            stats.remaining < 0
              ? {
                  backgroundColor: 'var(--pec-bad-bg)',
                  borderColor: 'var(--pec-bad-border)',
                  color: 'var(--pec-bad-text)',
                }
              : {
                  backgroundColor: 'var(--pec-surface)',
                  borderColor: 'var(--pec-border)',
                }
          }
        >
          <div className="text-xs opacity-80">{t('Remaining vs authorized')}</div>
          <div className="font-mono-num mt-1 text-lg font-bold tracking-tight">
            {formatMoney(stats.remaining, baseCur)}
          </div>
        </div>

        <button
          type="button"
          onClick={onGoToSettings}
          className="pec-surface rounded-lg border border-dashed p-3 text-left transition-colors hover:bg-[var(--pec-subtle)] cursor-pointer"
        >
          <div className="text-xs text-[var(--pec-muted)]">{t('Exchange rates')}</div>
          <div className="font-mono-num mt-1 space-y-0.5 text-xs font-semibold">
            {fxOther.map((c) => (
              <div key={c}>
                1 {baseCur} = {rateMap[c] ? Number(rateMap[c]).toFixed(2) : '—'} {c}
              </div>
            ))}
          </div>
        </button>

        <div className="pec-surface rounded-lg border p-3">
          <div className="text-xs text-[var(--pec-muted)]">{t('POs without invoice')}</div>
          <div className="font-mono-num mt-1 text-lg font-bold tracking-tight">
            {stats.poNoInv}
          </div>
          <div className="tnum text-[11px] text-[var(--pec-muted)]">
            {t('PRs without PO')}: {stats.prNoPo} · {t('Overdue')}: {stats.overdue}
          </div>
        </div>

        <div
          className="rounded-lg border p-3"
          style={
            stats.dupCount > 0 || stats.overdue > 0
              ? {
                  backgroundColor: 'var(--pec-bad-bg)',
                  borderColor: 'var(--pec-bad-border)',
                  color: 'var(--pec-bad-text)',
                }
              : {
                  backgroundColor: 'var(--pec-surface)',
                  borderColor: 'var(--pec-border)',
                }
          }
        >
          <div className="text-xs opacity-80">{t('Duplicate PR# / PO#')}</div>
          <div className="font-mono-num mt-1 text-lg font-bold tracking-tight">
            {stats.dupCount}
          </div>
          {stats.pendingReview > 0 && (
            <div className="tnum text-[11px] font-semibold">
              {t('Pending review')}: {stats.pendingReview}
            </div>
          )}
        </div>
      </div>

      {/* Action & Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <button
          type="button"
          onClick={onNewExpense}
          className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90 cursor-pointer"
          style={{ backgroundColor: 'var(--pec-accent)' }}
        >
          <Plus className="h-4 w-4" />
          <span>{t('New Expense')}</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--pec-muted)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('Search no., supplier, activity, PR# or PO#')}
              className="pec-surface w-64 rounded-lg border py-1.5 pl-8 pr-3 text-sm focus:border-[var(--pec-accent)] focus:outline-none sm:w-72"
            />
          </div>

          <select
            value={lineFilter}
            onChange={(e) => setLineFilter(e.target.value)}
            className="pec-surface rounded-lg border px-2.5 py-1.5 text-sm focus:border-[var(--pec-accent)] focus:outline-none"
          >
            <option value="">{t('All Stations/Lines')}</option>
            {(data.meta.lines || []).map((ln) => (
              <option key={ln} value={ln}>
                {ln}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as ExpenseFilterStatus)}
            className="pec-surface rounded-lg border px-2.5 py-1.5 text-sm focus:border-[var(--pec-accent)] focus:outline-none"
          >
            <option value="all">{t('All statuses')}</option>
            <option value="pend">{t('PO without invoice')}</option>
            <option value="fac">{t('Invoiced')}</option>
            <option value="prnopo">{t('PR without PO')}</option>
            <option value="nopo">{t('No PO')}</option>
            <option value="od">{t('Overdue alerts')}</option>
            <option value="rev">{t('Pending review')}</option>
          </select>
        </div>
      </div>

      {/* Expense Table */}
      <div className="pec-surface overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[1180px] border-collapse text-sm">
          <thead>
            <tr className="pec-subtle border-b text-xs font-semibold text-[var(--pec-muted)]">
              <th className="w-16 px-3 py-2.5 text-left">No.</th>
              <th className="w-24 px-3 py-2.5 text-left">{t('Line')}</th>
              <th className="px-3 py-2.5 text-left">{t('Supplier')}</th>
              <th className="px-3 py-2.5 text-left">{t('Activity')}</th>
              <th className="w-32 px-3 py-2.5 text-right">{`Net Value (${baseCur})`}</th>
              <th className="w-28 px-3 py-2.5 text-center">{t('Quotation')}</th>
              <th className="w-32 px-3 py-2.5 text-left">PR#</th>
              <th className="w-36 px-3 py-2.5 text-left">PO#</th>
              <th className="w-36 px-3 py-2.5 text-center">{t('Invoice')}</th>
              <th className="w-28 px-3 py-2.5 text-center">{t('Invoice Date')}</th>
              <th className="w-32 px-3 py-2.5 text-center">{t('SAP Approval')}</th>
              <th className="w-24 px-3 py-2.5 text-center">{t('Actions')}</th>
            </tr>
          </thead>
          <tbody>
            {filteredRows.length === 0 ? (
              <tr>
                <td colSpan={12} className="px-4 py-10 text-center text-[var(--pec-muted)]">
                  {data.rows.length === 0 ? (
                    <div className="space-y-3">
                      <div>{t('No records yet. Use New Expense.')}</div>
                      <button
                        type="button"
                        onClick={onNewExpense}
                        className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                        style={{ backgroundColor: 'var(--pec-accent)' }}
                      >
                        <Plus className="h-3.5 w-3.5" />
                        {t('New Expense')}
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div>{t('No expenses match your filter.')}</div>
                      <button
                        type="button"
                        onClick={() => {
                          setQuery('');
                          setLineFilter('');
                          setStatusFilter('all');
                        }}
                        className="text-xs font-semibold underline cursor-pointer"
                        style={{ color: 'var(--pec-accent)' }}
                      >
                        {t('Clear filters')}
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ) : (
              filteredRows.map((row) => {
                const quotes = (row.quotes || []).filter((q) => q.file);
                const rawInvoices = row.invoices || [];
                const numberedInvoices = rawInvoices
                  .map((inv, idx) => ({ inv, idx }))
                  .filter((entry) => Boolean(entry.inv?.file));
                const hasInv = numberedInvoices.length > 0;
                const isDupPo = Boolean(row.po && stats.dupPos.has(row.po.trim()));
                const isDupPr = Boolean(row.pr && stats.dupPrs.has(row.pr.trim()));
                const isOverdue = Boolean(row.po && !hasInv && row.prDate && daysSince(row.prDate) >= 15);
                const poDrag = dragKey === `po-${row.id}`;
                const qDrag = dragKey === `q-${row.id}`;
                const invDrag = dragKey === `inv-${row.id}`;

                return (
                  <tr
                    key={row.id}
                    className="border-b border-[var(--pec-border)] last:border-b-0 transition-colors hover:bg-[var(--pec-subtle)]"
                    style={isOverdue ? { backgroundColor: 'var(--pec-bad-bg)' } : undefined}
                  >
                    <td className="font-mono-num px-3 py-2.5 text-xs font-semibold">
                      {String(row.num).padStart(4, '0')}
                    </td>

                    <td className="px-3 py-2.5 text-xs font-medium">
                      {row.linea ? (
                        <button
                          type="button"
                          data-line-btn="true"
                          onClick={(e) => openLinePop(e, row.linea)}
                          title={t('Click for details')}
                          className="underline decoration-dotted underline-offset-2 transition-colors hover:text-[var(--pec-accent)] cursor-pointer"
                        >
                          {row.linea}
                        </button>
                      ) : (
                        '—'
                      )}
                      {row.review && (
                        <div className="mt-0.5 text-[10px] font-bold uppercase tracking-wide" style={{ color: 'var(--pec-warn-text)' }}>
                          {t('Review')}
                        </div>
                      )}
                    </td>

                    <td className="px-3 py-2.5 text-left font-medium">{row.prov || '—'}</td>

                    <td className="max-w-[240px] px-3 py-2.5 text-left text-[var(--pec-muted)]">
                      {row.act || '—'}
                    </td>

                    <td className="font-mono-num px-3 py-2.5 text-right">
                      <div className="font-semibold">{formatMoney(row.real, baseCur)}</div>
                      {row.cur && row.cur !== baseCur && (
                        <div className="text-[11px] text-[var(--pec-muted)]">
                          {formatMoney(row.realOrig, row.cur)}
                        </div>
                      )}
                    </td>

                    <td
                      className={`px-2 py-2 text-center ${qDrag ? 'outline-2 outline-dashed outline-[var(--pec-accent)]' : ''}`}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDragKey(`q-${row.id}`);
                      }}
                      onDragLeave={() => setDragKey(null)}
                      onDrop={(e) => handleDrop(e, row, 'Quotation')}
                    >
                      <div className="flex flex-col items-center gap-1">
                        {quotes.map((q, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => q.file && onViewFile(q.file, `${t('Quotation')} #${idx + 1} · ${row.prov}`)}
                            className="inline-flex items-center gap-1 rounded border border-[var(--pec-accent)] px-2 py-0.5 text-xs font-semibold cursor-pointer"
                            style={{ color: 'var(--pec-accent)' }}
                          >
                            <Eye className="h-3 w-3" />
                            <span>{quotes.length > 1 ? `#${idx + 1}` : t('View')}</span>
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => triggerFilePick(row, 'Quotation')}
                          className="inline-flex items-center gap-1 rounded border border-[var(--pec-border)] px-1.5 py-0.5 text-[11px] text-[var(--pec-muted)] hover:border-[var(--pec-accent)] hover:text-[var(--pec-accent)] cursor-pointer"
                        >
                          <Upload className="h-3 w-3" />
                          <span>+ PDF</span>
                        </button>
                      </div>
                    </td>

                    <td
                      className="font-mono-num px-3 py-2.5 text-xs"
                      style={
                        isDupPr
                          ? { backgroundColor: 'var(--pec-bad-bg)', color: 'var(--pec-bad-text)', fontWeight: 700 }
                          : undefined
                      }
                    >
                      {row.pr || '—'}
                    </td>

                    <td
                      className={`px-3 py-2 text-xs ${poDrag ? 'outline-2 outline-dashed outline-[var(--pec-accent)]' : ''}`}
                      style={
                        isDupPo
                          ? { backgroundColor: 'var(--pec-bad-bg)', color: 'var(--pec-bad-text)', fontWeight: 700 }
                          : undefined
                      }
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDragKey(`po-${row.id}`);
                      }}
                      onDragLeave={() => setDragKey(null)}
                      onDrop={(e) => handleDrop(e, row, 'PO')}
                    >
                      <div className="flex items-center gap-1.5">
                        {row.poFile ? (
                          <button
                            type="button"
                            onClick={() => row.poFile && onViewFile(row.poFile, `PO# ${row.po || ''} · ${row.prov}`)}
                            className="font-mono-num inline-flex items-center gap-1 font-semibold underline decoration-dotted cursor-pointer"
                            style={{ color: isDupPo ? 'var(--pec-bad-text)' : 'var(--pec-accent)' }}
                          >
                            {row.po || 'PO PDF'}
                          </button>
                        ) : (
                          <span className="font-mono-num">{row.po || '—'}</span>
                        )}
                        <button
                          type="button"
                          onClick={() => triggerFilePick(row, 'PO')}
                          className="ml-auto rounded border border-[var(--pec-border)] px-1.5 py-0.5 text-[10px] text-[var(--pec-muted)] hover:border-[var(--pec-accent)] hover:text-[var(--pec-accent)] cursor-pointer"
                          title="PO PDF"
                        >
                          {row.poFile ? '↺' : '+ PDF'}
                        </button>
                      </div>
                      {isOverdue && (
                        <div className="mt-0.5 text-[10px] font-bold" style={{ color: 'var(--pec-bad-text)' }}>
                          {daysSince(row.prDate)}d
                        </div>
                      )}
                    </td>

                    <td
                      className={`px-2 py-2 text-center ${invDrag ? 'outline-2 outline-dashed outline-[var(--pec-accent)]' : ''}`}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDragKey(`inv-${row.id}`);
                      }}
                      onDragLeave={() => setDragKey(null)}
                      onDrop={(e) => handleDrop(e, row, 'Invoice', rawInvoices.length)}
                    >
                      <div className="flex flex-col items-center gap-1">
                        {numberedInvoices.map(({ inv, idx }) => {
                          const numLabel = formatInvoiceNum(idx);
                          return (
                            <div
                              key={idx}
                              className="flex items-center gap-1"
                              onDragOver={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setDragKey(`inv-${row.id}-${idx}`);
                              }}
                              onDragLeave={() => setDragKey(null)}
                              onDrop={(e) => {
                                e.stopPropagation();
                                handleDrop(e, row, 'Invoice', idx);
                              }}
                            >
                              <button
                                type="button"
                                onClick={() => inv.file && onViewFile(inv.file, `${t('Invoice')} ${numLabel} · ${row.prov}`)}
                                className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-xs font-semibold cursor-pointer ${dragKey === `inv-${row.id}-${idx}` ? 'outline-2 outline-dashed outline-[var(--pec-accent)]' : ''}`}
                                style={{
                                  borderColor: 'var(--pec-ok-bar)',
                                  color: 'var(--pec-ok-text)',
                                  backgroundColor: 'var(--pec-ok-bg)',
                                }}
                                title={`${t('Invoice')} ${numLabel}`}
                              >
                                <span className="font-mono-num">{numLabel}</span>
                                <Eye className="h-3 w-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => triggerFilePick(row, 'Invoice', idx)}
                                className="rounded border border-[var(--pec-border)] px-1.5 py-0.5 text-[10px] text-[var(--pec-muted)] hover:border-[var(--pec-accent)] hover:text-[var(--pec-accent)] cursor-pointer"
                                title={`${t('Replace invoice')} ${numLabel}`}
                              >
                                ↺
                              </button>
                            </div>
                          );
                        })}
                        {rawInvoices.length < 12 && (
                          <button
                            type="button"
                            onClick={() => triggerFilePick(row, 'Invoice', rawInvoices.length)}
                            className="inline-flex items-center gap-1 rounded border border-[var(--pec-border)] px-1.5 py-0.5 text-[11px] text-[var(--pec-muted)] hover:border-[var(--pec-accent)] hover:text-[var(--pec-accent)] cursor-pointer"
                            title={t('Add invoice PDF')}
                          >
                            <Upload className="h-3 w-3" />
                            <span>+ PDF</span>
                          </button>
                        )}
                      </div>
                    </td>

                    <td className="font-mono-num px-2.5 py-2.5 text-center text-xs text-[var(--pec-muted)]">
                      {hasInv ? (
                        <div className="flex flex-col items-center gap-1">
                          {numberedInvoices.map(({ inv, idx }) => (
                            <div
                              key={idx}
                              className="inline-flex items-center gap-1 whitespace-nowrap rounded px-1.5 py-0.5 text-[11px]"
                              style={{
                                backgroundColor: 'var(--pec-ok-bg)',
                                color: 'var(--pec-ok-text)',
                              }}
                              title={`${t('Invoice')} ${formatInvoiceNum(idx)} · ${formatDateShort(inv.date, lang)}`}
                            >
                              <span className="font-bold">{formatInvoiceNum(idx)}</span>
                              <span>{formatDateShort(inv.date, lang)}</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        '—'
                      )}
                    </td>

                    <td className="px-3 py-2.5 text-center text-xs">
                      {row.sapDate ? (
                        <button
                          type="button"
                          onClick={() => onToggleSap(row, false)}
                          className="inline-flex items-center gap-1.5 rounded px-2 py-1 text-left font-semibold cursor-pointer"
                          style={{
                            backgroundColor: 'var(--pec-ok-bg)',
                            color: 'var(--pec-ok-text)',
                          }}
                          title={`${t('SAP Approval')}: ${formatDateShort(row.sapDate, lang)} ${formatTimeShort(row.sapDate, lang)}`}
                        >
                          <Check className="h-3.5 w-3.5 shrink-0" />
                          <span className="font-mono-num flex flex-col leading-tight">
                            <span>{formatDateShort(row.sapDate, lang)}</span>
                            <span>{formatTimeShort(row.sapDate, lang)}</span>
                          </span>
                        </button>
                      ) : (
                        <select
                          value="no"
                          onChange={(e) => {
                            if (e.target.value === 'yes') onToggleSap(row, true);
                          }}
                          className="pec-surface rounded border px-2 py-1 text-xs cursor-pointer"
                        >
                          <option value="no">{hasInv ? t('Pending') : '—'}</option>
                          <option value="yes" disabled={!hasInv}>
                            {t('Yes')}
                          </option>
                        </select>
                      )}
                    </td>

                    <td className="px-3 py-2.5 text-center">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEditExpense(row)}
                          className="rounded p-1.5 text-[var(--pec-accent)] transition-colors hover:bg-[var(--pec-subtle)] cursor-pointer"
                          title={t('Edit')}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteExpense(row)}
                          className="rounded p-1.5 transition-colors hover:bg-[var(--pec-bad-bg)] cursor-pointer"
                          style={{ color: 'var(--pec-bad-text)' }}
                          title={t('Delete')}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {linePop && (() => {
        const info = data.meta.lineInfo?.[linePop.line];
        const fields = [
          { label: 'WBS', value: info?.wbs || '' },
          { label: 'CTN', value: info?.ctn || '' },
          { label: t('Cost Center / Internal Order'), value: info?.cc || '' },
        ].filter((f) => f.value.trim());

        return (
          <div
            data-line-pop="true"
            className="pec-surface fixed z-50 min-w-[230px] max-w-[320px] rounded-xl border p-3 shadow-lg"
            style={{ left: linePop.left, top: linePop.top }}
          >
            <div className="mb-1.5 text-sm font-bold">{linePop.line}</div>
            {fields.length > 0 ? (
              <div className="space-y-1.5">
                {fields.map((f) => (
                  <div key={f.label} className="flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <span className="text-[var(--pec-muted)]">{f.label} </span>
                      <span className="font-mono-num font-bold break-all">{f.value}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onCopy(f.value, `${f.label} ${linePop.line}`)}
                      className="shrink-0 rounded p-1 text-[var(--pec-muted)] transition-colors hover:bg-[var(--pec-subtle)] hover:text-[var(--pec-accent)] cursor-pointer"
                      title={t('Copy')}
                      aria-label={t('Copy')}
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-xs text-[var(--pec-muted)]">
                {t('No details saved for this line')}
              </div>
            )}
          </div>
        );
      })()}
    </div>
  );
}
