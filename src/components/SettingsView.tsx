import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Eye,
  FileText,
  FolderMinus,
  Layers,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import type { CurrencyCode, LineInfo, ProjectData, ProjectMeta } from '../types/pec';
import { CURRENCIES, formatDateShort, formatMoney, otherCurrencies } from '../types/pec';

type SettingsSection = 'board' | 'sheet' | 'lines' | 'docs' | 'trash' | 'delete';

interface SettingsViewProps {
  data: ProjectData;
  t: (key: string) => string;
  onSaveMeta: (meta: ProjectMeta) => void;
  onRestoreTrash: (id: number) => void;
  onDeleteTrashForever: (id: number) => void;
  onEmptyTrash: () => void;
  onRemoveSheet: () => void;
  onDeleteSheetPermanently: () => void;
  onViewDoc: (relPath: string, title: string) => void;
  onUploadDoc: (file: File) => void;
  onDeleteDoc: (id: string) => void;
}

export function SettingsView({
  data,
  t,
  onSaveMeta,
  onRestoreTrash,
  onDeleteTrashForever,
  onEmptyTrash,
  onRemoveSheet,
  onDeleteSheetPermanently,
  onViewDoc,
  onUploadDoc,
  onDeleteDoc,
}: SettingsViewProps) {
  const [section, setSection] = useState<SettingsSection>('board');
  const [draft, setDraft] = useState<ProjectMeta>(() => structuredClone(data.meta));
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setDraft(structuredClone(data.meta));
  }, [data.meta]);

  const baseCur = draft.currency || 'USD';
  const fxOthers = otherCurrencies(baseCur);

  const handleRateChange = (other: CurrencyCode, val: string) => {
    const num = Number(val);
    setDraft((prev) => ({
      ...prev,
      rates: {
        ...prev.rates,
        [baseCur]: {
          ...(prev.rates?.[baseCur] || {}),
          [other]: Number.isFinite(num) ? num : 0,
        },
      },
    }));
  };

  const handleSave = () => {
    onSaveMeta({
      ...draft,
      lines: draft.lines.map((l) => l.trim()).filter(Boolean),
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleAddLine = () => {
    const name = `Sta${String((draft.lines.length + 1) * 5).padStart(2, '0')}`;
    if (draft.lines.includes(name)) return;
    setDraft((prev) => ({
      ...prev,
      lines: [...prev.lines, name],
      lineInfo: {
        ...(prev.lineInfo || {}),
        [name]: { wbs: '', ctn: '', cc: '' },
      },
    }));
  };

  const handleRenameLine = (idx: number, nextName: string) => {
    setDraft((prev) => {
      const oldName = prev.lines[idx];
      const lines = [...prev.lines];
      lines[idx] = nextName;
      const lineInfo: Record<string, LineInfo> = { ...(prev.lineInfo || {}) };
      if (oldName !== nextName && lineInfo[oldName]) {
        lineInfo[nextName] = lineInfo[oldName];
        delete lineInfo[oldName];
      }
      return { ...prev, lines, lineInfo };
    });
  };

  const handleLineMeta = (lineName: string, field: keyof LineInfo, value: string) => {
    setDraft((prev) => ({
      ...prev,
      lineInfo: {
        ...(prev.lineInfo || {}),
        [lineName]: {
          wbs: prev.lineInfo?.[lineName]?.wbs || '',
          ctn: prev.lineInfo?.[lineName]?.ctn || '',
          cc: prev.lineInfo?.[lineName]?.cc || '',
          [field]: value,
        },
      },
    }));
  };

  if (section === 'board') {
    const cards: { id: SettingsSection; title: string; desc: string; icon: React.ReactNode; badge?: number }[] = [
      {
        id: 'sheet',
        title: t('Expense Sheet'),
        desc: `${t('Project name')}, ${t('Leader')}, RFC, CapEx / OpEx, FX`,
        icon: <FileText className="h-6 w-6" style={{ color: 'var(--pec-accent)' }} />,
      },
      {
        id: 'lines',
        title: t('Lines / Stations'),
        desc: 'WBS, CTN, Cost Center / Internal Order',
        icon: <Layers className="h-6 w-6" style={{ color: 'var(--pec-accent)' }} />,
        badge: data.meta.lines?.length || 0,
      },
      {
        id: 'docs',
        title: t('Documents'),
        desc: 'CapEx, OpEx, Customer PO, CForm, WI',
        icon: <Upload className="h-6 w-6" style={{ color: 'var(--pec-ok-bar)' }} />,
        badge: data.docs?.length || 0,
      },
      {
        id: 'trash',
        title: t('Trash Bin'),
        desc: t('Restore') + ' / ' + t('Empty Trash'),
        icon: <Trash2 className="h-6 w-6" style={{ color: 'var(--pec-warn-border)' }} />,
        badge: data.trash?.length || 0,
      },
      {
        id: 'delete',
        title: t('Delete Sheet'),
        desc: t('Remove tab') + ' / ' + t('Delete permanently'),
        icon: <FolderMinus className="h-6 w-6" style={{ color: 'var(--pec-bad-border)' }} />,
      },
    ];

    return (
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setSection(c.id)}
            className="pec-surface relative flex flex-col items-start gap-3 rounded-lg border p-5 text-left transition-colors hover:border-[var(--pec-accent)] hover:bg-[var(--pec-subtle)] cursor-pointer"
          >
            {typeof c.badge === 'number' && c.badge > 0 && (
              <span className="pec-subtle font-mono-num absolute right-4 top-4 rounded px-2 py-0.5 text-xs font-semibold text-[var(--pec-muted)]">
                {c.badge}
              </span>
            )}
            <div className="pec-subtle flex h-11 w-11 items-center justify-center rounded-lg border">
              {c.icon}
            </div>
            <div>
              <div className="text-base font-bold">{c.title}</div>
              <div className="mt-1 text-xs text-[var(--pec-muted)]">{c.desc}</div>
            </div>
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => setSection('board')}
          className="pec-surface inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium hover:bg-[var(--pec-subtle)] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t('Back')}</span>
        </button>
        <h2 className="text-lg font-bold">
          {section === 'sheet' && t('Expense Sheet')}
          {section === 'lines' && t('Lines / Stations')}
          {section === 'docs' && t('Documents')}
          {section === 'trash' && t('Trash Bin')}
          {section === 'delete' && t('Delete Sheet')}
        </h2>
      </div>

      {section === 'sheet' && (
        <div className="pec-surface rounded-lg border p-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="text-xs font-medium text-[var(--pec-muted)]">
              * {t('Project name')}
              <input
                type="text"
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                className="pec-surface mt-1 w-full rounded-lg border px-3 py-2 text-sm text-[var(--pec-text)]"
              />
            </label>
            <label className="text-xs font-medium text-[var(--pec-muted)]">
              * {t('Leader')}
              <input
                type="text"
                value={draft.leader}
                onChange={(e) => setDraft({ ...draft, leader: e.target.value })}
                className="pec-surface mt-1 w-full rounded-lg border px-3 py-2 text-sm text-[var(--pec-text)]"
              />
            </label>
            <label className="text-xs font-medium text-[var(--pec-muted)]">
              {t('Project number')}
              <input
                type="text"
                value={draft.projectNo || ''}
                onChange={(e) => setDraft({ ...draft, projectNo: e.target.value })}
                className="pec-surface font-mono-num mt-1 w-full rounded-lg border px-3 py-2 text-sm text-[var(--pec-text)]"
              />
            </label>
            <label className="text-xs font-medium text-[var(--pec-muted)]">
              {t('RFC number')}
              <input
                type="text"
                value={draft.rfc || ''}
                onChange={(e) => setDraft({ ...draft, rfc: e.target.value })}
                className="pec-surface font-mono-num mt-1 w-full rounded-lg border px-3 py-2 text-sm text-[var(--pec-text)]"
              />
            </label>
            <label className="text-xs font-medium text-[var(--pec-muted)]">
              {t('CapEx ID')}
              <input
                type="text"
                value={draft.capex || ''}
                onChange={(e) => setDraft({ ...draft, capex: e.target.value })}
                className="pec-surface font-mono-num mt-1 w-full rounded-lg border px-3 py-2 text-sm text-[var(--pec-text)]"
              />
            </label>
            <label className="text-xs font-medium text-[var(--pec-muted)]">
              {t('OpEx ID')}
              <input
                type="text"
                value={draft.opex || ''}
                onChange={(e) => setDraft({ ...draft, opex: e.target.value })}
                className="pec-surface font-mono-num mt-1 w-full rounded-lg border px-3 py-2 text-sm text-[var(--pec-text)]"
              />
            </label>
            <label className="text-xs font-medium text-[var(--pec-muted)]">
              * {t('Investment currency')}
              <select
                value={baseCur}
                onChange={(e) => setDraft({ ...draft, currency: e.target.value as CurrencyCode })}
                className="pec-surface mt-1 w-full rounded-lg border px-3 py-2 text-sm text-[var(--pec-text)]"
              >
                {CURRENCIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-xs font-medium text-[var(--pec-muted)]">
              * {`${t('Authorized amount')} (${baseCur})`}
              <input
                type="number"
                step="0.01"
                value={draft.authorized}
                onChange={(e) => setDraft({ ...draft, authorized: Number(e.target.value) || 0 })}
                className="pec-surface font-mono-num mt-1 w-full rounded-lg border px-3 py-2 text-sm text-[var(--pec-text)]"
              />
            </label>
            <label className="text-xs font-medium text-[var(--pec-muted)]">
              {`${t('Forecast / planned spend')} (${baseCur})`}
              <input
                type="number"
                step="0.01"
                value={draft.forecast || 0}
                onChange={(e) => setDraft({ ...draft, forecast: Number(e.target.value) || 0 })}
                className="pec-surface font-mono-num mt-1 w-full rounded-lg border px-3 py-2 text-sm text-[var(--pec-text)]"
              />
            </label>
            {fxOthers.map((c) => (
              <label key={c} className="text-xs font-medium text-[var(--pec-muted)]">
                * {`FX 1 ${baseCur} = ? ${c}`}
                <input
                  type="number"
                  step="0.0001"
                  value={draft.rates?.[baseCur]?.[c] ?? ''}
                  onChange={(e) => handleRateChange(c, e.target.value)}
                  className="pec-surface font-mono-num mt-1 w-full rounded-lg border px-3 py-2 text-sm text-[var(--pec-text)]"
                />
              </label>
            ))}
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[var(--pec-border)] pt-4">
            {savedNotice && (
              <span className="text-sm font-semibold" style={{ color: 'var(--pec-ok-text)' }}>
                {t('Saved')} ✓
              </span>
            )}
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-white cursor-pointer"
              style={{ backgroundColor: 'var(--pec-accent)' }}
            >
              <Save className="h-4 w-4" />
              <span>{t('Save settings')}</span>
            </button>
          </div>
        </div>
      )}

      {section === 'lines' && (
        <div className="pec-surface space-y-4 rounded-lg border p-5">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {draft.lines.map((ln, idx) => {
              const info = draft.lineInfo?.[ln] || { wbs: '', ctn: '', cc: '' };
              return (
                <div key={idx} className="pec-subtle space-y-2 rounded-lg border p-3">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      maxLength={20}
                      value={ln}
                      onChange={(e) => handleRenameLine(idx, e.target.value)}
                      className="pec-surface w-full rounded border px-2 py-1 text-sm font-bold"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          lines: prev.lines.filter((_, i) => i !== idx),
                        }))
                      }
                      className="rounded p-1 hover:bg-[var(--pec-bad-bg)] cursor-pointer"
                      style={{ color: 'var(--pec-bad-text)' }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={info.wbs}
                    onChange={(e) => handleLineMeta(ln, 'wbs', e.target.value)}
                    placeholder="WBS"
                    className="pec-surface font-mono-num w-full rounded border px-2 py-1 text-xs"
                  />
                  <input
                    type="text"
                    value={info.ctn}
                    onChange={(e) => handleLineMeta(ln, 'ctn', e.target.value)}
                    placeholder="CTN"
                    className="pec-surface font-mono-num w-full rounded border px-2 py-1 text-xs"
                  />
                  <input
                    type="text"
                    value={info.cc}
                    onChange={(e) => handleLineMeta(ln, 'cc', e.target.value)}
                    placeholder="Cost Center / Internal Order"
                    className="pec-surface font-mono-num w-full rounded border px-2 py-1 text-xs"
                  />
                </div>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--pec-border)] pt-4">
            <button
              type="button"
              onClick={handleAddLine}
              className="pec-surface inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium hover:bg-[var(--pec-subtle)] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>{t('Add New Assy Line')}</span>
            </button>
            <div className="flex items-center gap-3">
              {savedNotice && (
                <span className="text-sm font-semibold" style={{ color: 'var(--pec-ok-text)' }}>
                  {t('Saved')} ✓
                </span>
              )}
              <button
                type="button"
                onClick={handleSave}
                className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-white cursor-pointer"
                style={{ backgroundColor: 'var(--pec-accent)' }}
              >
                <Save className="h-4 w-4" />
                <span>{t('Save settings')}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {section === 'docs' && (
        <div className="pec-surface space-y-4 rounded-lg border p-5">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                const inp = document.createElement('input');
                inp.type = 'file';
                inp.onchange = () => {
                  const f = inp.files?.[0];
                  if (f) onUploadDoc(f);
                };
                inp.click();
              }}
              className="inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold text-white cursor-pointer"
              style={{ backgroundColor: 'var(--pec-accent)' }}
            >
              <Upload className="h-4 w-4" />
              <span>{t('Upload document')}</span>
            </button>
          </div>
          {data.docs.length === 0 ? (
            <div className="py-8 text-center text-sm text-[var(--pec-muted)]">—</div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {data.docs.map((doc) => (
                <div key={doc.id} className="pec-subtle flex items-center justify-between gap-3 rounded-lg border p-3">
                  <div className="min-w-0">
                    <div className="truncate font-semibold">{doc.name}</div>
                    <div className="truncate text-xs text-[var(--pec-muted)]">{doc.orig || doc.file}</div>
                    <div className="font-mono-num mt-0.5 text-[11px] text-[var(--pec-muted)]">
                      {formatDateShort(doc.date)} · {(doc.size / 1024).toFixed(0)} KB
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button
                      type="button"
                      onClick={() => onViewDoc(doc.file, doc.name)}
                      className="pec-surface rounded border p-1.5 hover:bg-[var(--pec-bg)] cursor-pointer"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteDoc(doc.id)}
                      className="pec-surface rounded border p-1.5 hover:bg-[var(--pec-bad-bg)] cursor-pointer"
                      style={{ color: 'var(--pec-bad-text)' }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {section === 'trash' && (
        <div className="pec-surface space-y-4 rounded-lg border p-5">
          {data.trash.length > 0 && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={onEmptyTrash}
                className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer"
                style={{
                  borderColor: 'var(--pec-bad-border)',
                  color: 'var(--pec-bad-text)',
                }}
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{t('Empty Trash')}</span>
              </button>
            </div>
          )}
          {data.trash.length === 0 ? (
            <div className="py-8 text-center text-sm text-[var(--pec-muted)]">{t('The trash is empty.')}</div>
          ) : (
            <div className="divide-y divide-[var(--pec-border)]">
              {data.trash.map((row) => (
                <div key={row.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                  <div>
                    <div className="font-semibold">
                      <span className="font-mono-num">#{String(row.num).padStart(4, '0')}</span> · {row.prov || '—'} ·{' '}
                      {row.act || '—'}
                    </div>
                    <div className="font-mono-num text-xs text-[var(--pec-muted)]">
                      {formatMoney(row.real, data.meta.currency)} · {formatDateShort(row.deletedAt)}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => onRestoreTrash(row.id)}
                      className="pec-surface inline-flex items-center gap-1 rounded border px-2.5 py-1 text-xs font-semibold cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>{t('Restore')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteTrashForever(row.id)}
                      className="rounded border px-2.5 py-1 text-xs font-semibold cursor-pointer"
                      style={{
                        borderColor: 'var(--pec-bad-border)',
                        color: 'var(--pec-bad-text)',
                      }}
                    >
                      {t('Delete forever')}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {section === 'delete' && (
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="pec-surface space-y-3 rounded-lg border p-5">
            <div className="font-semibold">{t('Remove tab')}</div>
            <p className="text-xs text-[var(--pec-muted)]">
              Files remain in OneDrive; only the tab is removed from <span className="font-mono-num">_Data/projects.json</span>.
            </p>
            <button
              type="button"
              onClick={onRemoveSheet}
              className="pec-surface rounded-lg border px-3.5 py-2 text-sm font-semibold hover:bg-[var(--pec-subtle)] cursor-pointer"
            >
              {t('Remove tab')}
            </button>
          </div>
          <div className="pec-surface space-y-3 rounded-lg border p-5">
            <div className="font-semibold" style={{ color: 'var(--pec-bad-text)' }}>
              {t('Delete permanently')}
            </div>
            <p className="text-xs text-[var(--pec-muted)]">
              Deletes the sheet entry and removes all data from the current session.
            </p>
            <button
              type="button"
              onClick={onDeleteSheetPermanently}
              className="rounded-lg px-3.5 py-2 text-sm font-semibold text-white cursor-pointer"
              style={{ backgroundColor: 'var(--pec-bad-border)' }}
            >
              {t('Delete permanently')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
