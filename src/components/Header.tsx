import { FolderOpen, GitBranch, RefreshCw, Settings } from 'lucide-react';
import type { LangMode, MainTab } from '../types/pec';

interface HeaderProps {
  lang: LangMode;
  t: (key: string) => string;
  connectedName: string | null;
  isSampleMode: boolean;
  activeTab: MainTab;
  isUpdating?: boolean;
  onConnect: () => void;
  onOpenUpdates: () => void;
  onOpenGeneral: () => void;
  onQuickUpdate: () => void;
  onGoHome: () => void;
}

export function Header({
  t,
  connectedName,
  isSampleMode,
  activeTab,
  isUpdating,
  onConnect,
  onOpenUpdates,
  onOpenGeneral,
  onQuickUpdate,
  onGoHome,
}: HeaderProps) {
  return (
    <header className="pec-surface border-b px-4 py-3 sm:px-6">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4">
        <button
          type="button"
          onClick={onGoHome}
          className="flex shrink-0 items-center gap-3 text-left transition-opacity hover:opacity-85 cursor-pointer"
          title={t('Go to active project')}
          aria-label={t('Go to active project')}
        >
          <svg
            viewBox="0 0 230 100"
            width="112"
            height="48"
            role="img"
            aria-label="PEC - Project Expense Control"
            className="shrink-0"
          >
            <rect
              x="2.25"
              y="2.25"
              width="225.5"
              height="95.5"
              rx="16"
              fill="var(--pec-subtle)"
              stroke="var(--pec-accent)"
              strokeWidth="4.5"
            />
            <text
              x="24"
              y="46"
              fill="var(--pec-accent)"
              style={{ font: '800 38px "Plus Jakarta Sans", sans-serif' }}
            >
              PEC
            </text>
            <rect x="24" y="56" width="109" height="8" rx="4" fill="var(--pec-accent)" />
            <rect x="133" y="56" width="73" height="8" rx="4" fill="var(--pec-ok-bar)" />
            <text
              x="24"
              y="84"
              textLength="182"
              lengthAdjust="spacingAndGlyphs"
              fill="var(--pec-text)"
              style={{ font: '600 15px "Plus Jakarta Sans", sans-serif' }}
            >
              Project Expense Control
            </text>
          </svg>
        </button>

        <div className="flex items-center gap-2 overflow-x-auto">
          <button
            type="button"
            onClick={onConnect}
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90 cursor-pointer"
            style={{ backgroundColor: 'var(--pec-accent)' }}
          >
            <FolderOpen className="h-4 w-4 shrink-0" />
            <span>
              {connectedName
                ? `${connectedName}`
                : isSampleMode
                  ? t('Connect OneDrive folder')
                  : t('Connect OneDrive folder')}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenUpdates}
            className={`pec-surface inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border px-3 py-2 text-sm font-medium transition-colors cursor-pointer ${
              activeTab === 'updates'
                ? 'border-[var(--pec-accent)] text-[var(--pec-accent)]'
                : 'text-[var(--pec-text)] hover:bg-[var(--pec-subtle)]'
            }`}
          >
            <GitBranch className="h-4 w-4 shrink-0" />
            <span>{t('GitHub & Updates')}</span>
          </button>

          <button
            type="button"
            onClick={onOpenGeneral}
            className={`pec-surface inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border px-3 py-2 text-sm font-medium transition-colors cursor-pointer ${
              activeTab === 'general'
                ? 'border-[var(--pec-accent)] text-[var(--pec-accent)]'
                : 'text-[var(--pec-text)] hover:bg-[var(--pec-subtle)]'
            }`}
          >
            <Settings className="h-4 w-4 shrink-0" />
            <span>{t('General Settings')}</span>
          </button>

          <button
            type="button"
            onClick={onQuickUpdate}
            disabled={isUpdating}
            title={t('Refresh PEC')}
            aria-label={t('Refresh PEC')}
            className="pec-surface inline-flex shrink-0 self-stretch items-center justify-center rounded-lg border px-2.5 py-2 text-sm font-medium transition-colors hover:bg-[var(--pec-subtle)] disabled:opacity-60 cursor-pointer"
            style={{ color: 'var(--pec-accent)' }}
          >
            <RefreshCw className={`h-4 w-4 shrink-0 ${isUpdating ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>
    </header>
  );
}
