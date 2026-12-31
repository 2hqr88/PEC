import { Copy } from 'lucide-react';
import { useMemo } from 'react';
import type { ProjectData } from '../types/pec';
import { formatMoney } from '../types/pec';

interface DashboardViewProps {
  data: ProjectData;
  t: (key: string) => string;
  onCopy: (text: string, label: string) => void;
}

export function DashboardView({ data, t, onCopy }: DashboardViewProps) {
  const baseCur = data.meta.currency || 'USD';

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
