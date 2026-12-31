import { ChevronDown, ChevronRight, Copy } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { LangMode, ProjectData } from '../types/pec';
import { formatMoney } from '../types/pec';

interface DashboardViewProps {
  data: ProjectData;
  projectKey: string;
  lang: LangMode;
  t: (key: string) => string;
  onCopy: (text: string, label: string) => void;
}

const MONTH_COLORS = [
  '#2563eb', // Jan
  '#0891b2', // Feb
  '#059669', // Mar
  '#65a30d', // Apr
  '#ca8a04', // May
  '#ea580c', // Jun
  '#dc2626', // Jul
  '#db2777', // Aug
  '#9333ea', // Sep
  '#4f46e5', // Oct
  '#0d9488', // Nov
  '#1e3a8a', // Dec
];

const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_ES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

function readTimelineOpen(projectKey: string): boolean {
  try {
    return localStorage.getItem(`pecDashMonthlyOpen:${projectKey}`) === '1';
  } catch {
    return false;
  }
}

export function DashboardView({ data, projectKey, lang, t, onCopy }: DashboardViewProps) {
  const baseCur = data.meta.currency || 'USD';
  const monthNames = lang === 'es' ? MONTHS_ES : MONTHS_EN;
  const [timelineOpen, setTimelineOpen] = useState(() => readTimelineOpen(projectKey));

  useEffect(() => {
    setTimelineOpen(readTimelineOpen(projectKey));
  }, [projectKey]);

  const toggleTimeline = () => {
    setTimelineOpen((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(`pecDashMonthlyOpen:${projectKey}`, next ? '1' : '0');
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const summary = useMemo(() => {
    let withPo = 0;
    let invoiced = 0;
    const byLine = new Map<string, { withPo: number; invoiced: number; count: number }>();

    for (const ln of data.meta.lines || []) {
      byLine.set(ln, { withPo: 0, invoiced: 0, count: 0 });
    }

    for (const r of data.rows) {
      const ln = r.linea || '—';
      const entry = byLine.get(ln) || { withPo: 0, invoiced: 0, count: 0 };
      entry.count++;
      if (r.sapDate) {
        invoiced += r.real || 0;
        entry.invoiced += r.real || 0;
      } else if (r.po || r.poFile) {
        withPo += r.real || 0;
        entry.withPo += r.real || 0;
      }
      byLine.set(ln, entry);
    }

    const auth = data.meta.authorized || 0;
    const total = withPo + invoiced;
    return {
      auth,
      withPo,
      invoiced,
      total,
      remaining: auth - total,
      pctWithPo: auth > 0 ? Math.min(100, (withPo / auth) * 100) : 0,
      pctInvoiced: auth > 0 ? Math.min(100, (invoiced / auth) * 100) : 0,
      pctTotal: auth > 0 ? (total / auth) * 100 : 0,
      lines: [...byLine.entries()],
    };
  }, [data]);

  const monthlyByYear = useMemo(() => {
    const auth = data.meta.authorized || 0;
    const buckets = new Map<string, { year: number; month: number; amount: number; count: number }>();
    let minKey: number | null = null;
    let maxKey: number | null = null;

    for (const r of data.rows) {
      const countsInTotal = Boolean(r.sapDate || r.po || r.poFile);
      if (!countsInTotal) continue;
      const amt = Number(r.real) || 0;
      if (amt <= 0) continue;

      const rawDate =
        r.created ||
        r.prDate ||
        (r.invoices || []).find((i) => i.file && i.date)?.date ||
        r.sapDate ||
        (r.id > 1e12 ? new Date(r.id).toISOString() : null);
      if (!rawDate) continue;
      const d = new Date(rawDate);
      if (Number.isNaN(d.getTime())) continue;

      const year = d.getFullYear();
      const month = d.getMonth();
      const sortKey = year * 12 + month;
      if (minKey === null || sortKey < minKey) minKey = sortKey;
      if (maxKey === null || sortKey > maxKey) maxKey = sortKey;

      const k = `${year}-${month}`;
      const existing = buckets.get(k) || { year, month, amount: 0, count: 0 };
      existing.amount += amt;
      existing.count += 1;
      buckets.set(k, existing);
    }

    if (minKey === null || maxKey === null) return [];

    const firstYear = Math.floor(minKey / 12);
    const firstMonth = minKey % 12;
    const lastYear = Math.floor(maxKey / 12);

    const totalProject = [...buckets.values()].reduce((acc, b) => acc + b.amount, 0);
    const denom = auth > 0 ? auth : Math.max(1, totalProject);

    let runningProject = 0;
    const years: Array<{
      year: number;
      startMonth: number;
      yearTotal: number;
      yearPct: number;
      cumProjectEnd: number;
      cumProjectPct: number;
      months: Array<{
        month: number;
        amount: number;
        count: number;
        pct: number;
        widthPct: number;
        color: string;
        cumYear: number;
        cumProject: number;
      }>;
    }> = [];

    for (let y = firstYear; y <= lastYear; y++) {
      const startMonth = y === firstYear ? firstMonth : 0;
      let yearTotal = 0;
      let usedWidth = 0;
      const months: (typeof years)[number]['months'] = [];

      for (let m = startMonth; m <= 11; m++) {
        const b = buckets.get(`${y}-${m}`);
        const amount = b ? b.amount : 0;
        const count = b ? b.count : 0;
        yearTotal += amount;
        runningProject += amount;
        const pct = denom > 0 ? (amount / denom) * 100 : 0;
        const widthPct = Math.max(0, Math.min(100 - usedWidth, pct));
        usedWidth += widthPct;
        months.push({
          month: m,
          amount,
          count,
          pct,
          widthPct,
          color: MONTH_COLORS[m],
          cumYear: yearTotal,
          cumProject: runningProject,
        });
      }

      years.push({
        year: y,
        startMonth,
        yearTotal,
        yearPct: denom > 0 ? (yearTotal / denom) * 100 : 0,
        cumProjectEnd: runningProject,
        cumProjectPct: denom > 0 ? (runningProject / denom) * 100 : 0,
        months,
      });
    }

    return years;
  }, [data]);

  return (
    <div className="space-y-4">
      {(data.meta.capex || data.meta.opex || data.meta.rfc) && (
        <div className="flex flex-wrap gap-2">
          {data.meta.capex && (
            <button
              type="button"
              onClick={() => onCopy(data.meta.capex || '', 'CapEx ID')}
              className="pec-surface inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs hover:bg-[var(--pec-subtle)] cursor-pointer"
            >
              <span className="text-[var(--pec-muted)]">CapEx ID:</span>
              <span className="font-mono-num font-bold">{data.meta.capex}</span>
              <Copy className="h-3.5 w-3.5 text-[var(--pec-muted)]" />
            </button>
          )}
          {data.meta.opex && (
            <button
              type="button"
              onClick={() => onCopy(data.meta.opex || '', 'OpEx ID')}
              className="pec-surface inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs hover:bg-[var(--pec-subtle)] cursor-pointer"
            >
              <span className="text-[var(--pec-muted)]">OpEx ID:</span>
              <span className="font-mono-num font-bold">{data.meta.opex}</span>
              <Copy className="h-3.5 w-3.5 text-[var(--pec-muted)]" />
            </button>
          )}
          {data.meta.rfc && (
            <button
              type="button"
              onClick={() => onCopy(data.meta.rfc || '', 'RFC')}
              className="pec-surface inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs hover:bg-[var(--pec-subtle)] cursor-pointer"
            >
              <span className="text-[var(--pec-muted)]">RFC:</span>
              <span className="font-mono-num font-bold">{data.meta.rfc}</span>
              <Copy className="h-3.5 w-3.5 text-[var(--pec-muted)]" />
            </button>
          )}
        </div>
      )}

      {/* Main stacked progress */}
      <div className="pec-surface rounded-lg border p-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-[var(--pec-muted)]">
              {t('Net Value vs Authorized')}
            </h2>
            <div className="font-mono-num mt-1 text-2xl font-bold tracking-tight">
              {formatMoney(summary.total, baseCur)}{' '}
              <span className="text-base font-medium text-[var(--pec-muted)]">
                / {formatMoney(summary.auth, baseCur)}
              </span>
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs text-[var(--pec-muted)]">{t('Remaining')}</div>
            <div className="font-mono-num text-xl font-bold tracking-tight">
              {formatMoney(summary.remaining, baseCur)}
            </div>
          </div>
        </div>

        <div className="pec-subtle mt-4 flex h-4 w-full overflow-hidden rounded-full border">
          <div
            className="h-full transition-all"
            style={{ width: `${summary.pctInvoiced}%`, backgroundColor: 'var(--pec-ok-bar)' }}
          />
          <div
            className="h-full transition-all"
            style={{
              width: `${Math.min(100 - summary.pctInvoiced, summary.pctWithPo)}%`,
              backgroundColor: 'var(--pec-po-bar)',
            }}
          />
        </div>

        <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: 'var(--pec-ok-bar)' }} />
            <span className="text-[var(--pec-muted)]">{t('Net Value Invoiced')}:</span>
            <span className="font-mono-num font-bold">
              {formatMoney(summary.invoiced, baseCur)} ({summary.pctInvoiced.toFixed(1)}%)
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: 'var(--pec-po-bar)' }} />
            <span className="text-[var(--pec-muted)]">{t('Net Value with PO')}:</span>
            <span className="font-mono-num font-bold">
              {formatMoney(summary.withPo, baseCur)} ({summary.pctWithPo.toFixed(1)}%)
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[var(--pec-muted)]">{t('% used')}:</span>
            <span className="font-mono-num font-bold">{summary.pctTotal.toFixed(1)}%</span>
          </div>
        </div>
      </div>

      {/* Collapsible Monthly Spending Timeline (persisted per project, collapsed by default) */}
      <div className="pec-surface overflow-hidden rounded-lg border">
        <button
          type="button"
          onClick={toggleTimeline}
          aria-expanded={timelineOpen}
          className="flex w-full items-center justify-between gap-3 px-5 py-3 text-left transition-colors hover:bg-[var(--pec-subtle)] cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            {timelineOpen ? (
              <ChevronDown className="h-4 w-4 shrink-0" style={{ color: 'var(--pec-accent)' }} />
            ) : (
              <ChevronRight className="h-4 w-4 shrink-0" style={{ color: 'var(--pec-accent)' }} />
            )}
            <span className="text-sm font-semibold">{t('Monthly spending timeline')}</span>
            {monthlyByYear.length > 0 && (
              <span className="font-mono-num text-xs text-[var(--pec-muted)]">
                ({monthlyByYear.length === 1
                  ? `${monthlyByYear[0].year}`
                  : `${monthlyByYear[0].year} – ${monthlyByYear[monthlyByYear.length - 1].year}`})
              </span>
            )}
          </div>
          <span className="font-mono-num text-xs font-semibold text-[var(--pec-muted)]">
            {formatMoney(summary.total, baseCur)} · {summary.pctTotal.toFixed(1)}%
          </span>
        </button>

        {timelineOpen && (
          <div className="space-y-5 border-t border-[var(--pec-border)] px-5 py-4">
            {monthlyByYear.length === 0 ? (
              <div className="text-xs text-[var(--pec-muted)]">{t('No dated expenses yet.')}</div>
            ) : (
              monthlyByYear.map((yr) => (
                <div key={yr.year} className="space-y-2.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="font-mono-num inline-flex items-center rounded px-2 py-0.5 text-xs font-bold text-white"
                        style={{ backgroundColor: 'var(--pec-accent)' }}
                      >
                        {yr.year}
                      </span>
                      <span className="text-xs text-[var(--pec-muted)]">
                        {monthNames[yr.startMonth]} – {monthNames[11]} {yr.year}
                      </span>
                    </div>
                    <div className="font-mono-num flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                      <span>
                        <span className="text-[var(--pec-muted)]">{t('Year total')}: </span>
                        <strong>{formatMoney(yr.yearTotal, baseCur)}</strong>{' '}
                        <span className="text-[var(--pec-muted)]">
                          ({yr.yearPct.toFixed(1)}% {summary.auth > 0 ? t('of Authorized') : ''})
                        </span>
                      </span>
                      {monthlyByYear.length > 1 && (
                        <span className="text-[var(--pec-muted)]">
                          {t('Cumulative')}: <strong className="text-[var(--pec-text)]">{formatMoney(yr.cumProjectEnd, baseCur)}</strong> ({yr.cumProjectPct.toFixed(1)}%)
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Cumulative stacked bar for this year */}
                  <div className="pec-subtle flex h-6 w-full overflow-hidden rounded-md border">
                    {yr.months.map((m) =>
                      m.widthPct > 0 ? (
                        <div
                          key={m.month}
                          className="flex h-full items-center justify-center overflow-hidden text-[10px] font-bold text-white transition-all first:rounded-l-sm"
                          style={{
                            width: `${m.widthPct}%`,
                            backgroundColor: m.color,
                            borderRight: '1px solid rgba(255,255,255,0.28)',
                          }}
                          title={`${monthNames[m.month]} ${yr.year}: ${formatMoney(m.amount, baseCur)} (${m.pct.toFixed(1)}%) · ${t('Cumulative')}: ${formatMoney(m.cumProject, baseCur)}`}
                        >
                          {m.widthPct >= 7 ? monthNames[m.month] : ''}
                        </div>
                      ) : null
                    )}
                  </div>

                  {/* Month-by-month timeline legend */}
                  <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                    {yr.months.map((m) => {
                      const active = m.amount > 0;
                      return (
                        <div
                          key={m.month}
                          className={`rounded-md border px-2 py-1.5 text-[11px] ${active ? 'pec-surface' : 'border-dashed border-[var(--pec-border)] opacity-50'}`}
                          title={`${monthNames[m.month]} ${yr.year}: ${formatMoney(m.amount, baseCur)} (${m.pct.toFixed(1)}%)`}
                        >
                          <div className="flex items-center gap-1.5">
                            <span
                              className="inline-block h-2.5 w-2.5 shrink-0 rounded-xs"
                              style={{ backgroundColor: m.color }}
                            />
                            <span className="font-semibold">{monthNames[m.month]}</span>
                            {active && (
                              <span className="font-mono-num ml-auto text-[10px] text-[var(--pec-muted)]">
                                {m.pct.toFixed(1)}%
                              </span>
                            )}
                          </div>
                          <div className="font-mono-num mt-0.5 truncate font-semibold">
                            {active ? formatMoney(m.amount, baseCur) : '—'}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Per-line breakdown */}
      <div className="pec-surface overflow-x-auto rounded-lg border">
        <div className="border-b border-[var(--pec-border)] px-5 py-3 text-sm font-semibold">
          {t('Net Value by Assy Line')}
        </div>
        <table className="w-full min-w-[680px] border-collapse text-sm">
          <thead>
            <tr className="pec-subtle border-b text-xs font-semibold text-[var(--pec-muted)]">
              <th className="px-4 py-2.5 text-left">{t('Line')}</th>
              <th className="px-4 py-2.5 text-left">WBS</th>
              <th className="px-4 py-2.5 text-left">CTN / CC</th>
              <th className="px-4 py-2.5 text-right">{t('Net Value with PO')}</th>
              <th className="px-4 py-2.5 text-right">{t('Net Value Invoiced')}</th>
              <th className="px-4 py-2.5 text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {summary.lines.map(([line, vals]) => {
              const info = data.meta.lineInfo?.[line];
              const lineTotal = vals.withPo + vals.invoiced;
              return (
                <tr key={line} className="border-b border-[var(--pec-border)] last:border-b-0">
                  <td className="px-4 py-3 font-semibold">{line}</td>
                  <td className="px-4 py-3">
                    {info?.wbs ? (
                      <button
                        type="button"
                        onClick={() => onCopy(info.wbs, `WBS ${line}`)}
                        className="font-mono-num inline-flex items-center gap-1.5 text-xs hover:text-[var(--pec-accent)] cursor-pointer"
                      >
                        <span>{info.wbs}</span>
                        <Copy className="h-3 w-3 text-[var(--pec-muted)]" />
                      </button>
                    ) : (
                      <span className="text-[var(--pec-muted)]">—</span>
                    )}
                  </td>
                  <td className="font-mono-num px-4 py-3 text-xs text-[var(--pec-muted)]">
                    {[info?.ctn, info?.cc].filter(Boolean).join(' · ') || '—'}
                  </td>
                  <td className="font-mono-num px-4 py-3 text-right">
                    {formatMoney(vals.withPo, baseCur)}
                  </td>
                  <td className="font-mono-num px-4 py-3 text-right">
                    {formatMoney(vals.invoiced, baseCur)}
                  </td>
                  <td className="font-mono-num px-4 py-3 text-right font-semibold">
                    {formatMoney(lineTotal, baseCur)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
