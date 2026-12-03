import { useEffect, useId, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink, X } from 'lucide-react';
import type { InspectProfile, InspectVerificationStatus } from '../../data/inspectProfiles';
import { CaseMicroDiagram } from './CaseMicroDiagram';

interface QuickInspectDrawerProps {
  profile: InspectProfile | null;
  onClose: () => void;
}

const STATUS_BADGE: Record<InspectVerificationStatus, { label: string; cls: string }> = {
  owner_confirmed: {
    label: 'OWNER CONFIRMED',
    cls: 'bg-[var(--status-verified-tint)] text-[var(--status-verified)]',
  },
  artifact_verified: {
    label: 'ARTIFACT VERIFIED (LOCAL)',
    cls: 'bg-[var(--accent-sand-tint)] text-[var(--accent-sand)]',
  },
  not_verified: {
    label: 'NOT VERIFIED · В МИГРАЦИИ',
    cls: 'bg-[var(--status-warning-tint)] text-[var(--status-warning)]',
  },
};

export function QuickInspectDrawer({ profile, onClose }: QuickInspectDrawerProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const titleId = useId();

  useEffect(() => {
    if (!profile) return;
    const prevFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      prevFocus?.focus();
    };
  }, [profile, onClose]);

  if (!profile) return null;

  const badge = STATUS_BADGE[profile.verificationStatus];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[var(--bg-overlay)] backdrop-blur-xs"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="drawer-enter flex h-full w-full max-w-lg flex-col justify-between overflow-y-auto border-l border-[var(--border-interactive)] bg-[var(--bg-surface)] p-6 shadow-2xl sm:p-7"
      >
        <div>
          <div className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
            <div>
              <p className="type-mono-tag text-[11px] text-[var(--accent-sand)]">
                {profile.eyebrow}
              </p>
              <h2 id={titleId} className="mt-1.5 text-xl font-bold text-[var(--text-primary)]">
                {profile.title}
              </h2>
              <p className="mt-1 text-xs text-[var(--text-muted)]">{profile.projectLabel}</p>
            </div>

            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Закрыть панель быстрого разбора"
              className="inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-interactive)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--accent-sand)] hover:text-[var(--accent-sand)]"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className={`type-mono-tag rounded-[var(--radius-xs)] px-2.5 py-0.5 text-[10px] ${badge.cls}`}>
              {badge.label}
            </span>
            <span className="type-mono-tag rounded-[var(--radius-xs)] border border-[var(--border-subtle)] px-2.5 py-0.5 text-[10px] text-[var(--text-muted)]">
              {profile.environmentLabel}
            </span>
          </div>

          <div className="mt-4">
            <CaseMicroDiagram profileId={profile.id} />
          </div>

          <dl className="mt-6 space-y-5 text-sm leading-relaxed">
            <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
              <dt className="type-mono-tag text-[10px] text-[var(--accent-sand)]">
                01 · БИЗНЕС-ЗАДАЧА
              </dt>
              <dd className="mt-1.5 text-[var(--text-primary)]">{profile.businessContext}</dd>
            </div>

            <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
              <dt className="type-mono-tag text-[10px] text-[var(--accent-sand)]">
                02 · ПРОДУКТОВЫЙ ИНВАРИАНТ И КОНТРОЛЬ AI
              </dt>
              <dd className="mt-1.5 text-[var(--text-primary)]">{profile.engineeringInvariant}</dd>
            </div>

            <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface-raised)] p-4">
              <dt className="type-mono-tag text-[10px] text-[var(--text-muted)]">
                03 · ГРАНИЦА ПОДТВЕРЖДЕНИЯ (ZERO-FAKE)
              </dt>
              <dd className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                {profile.verifiedBoundary}
              </dd>
            </div>
          </dl>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-5">
          {profile.missionId ? (
            <Link
              to={`/mission/${profile.missionId}`}
              onClick={onClose}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--accent-sand)] bg-[var(--accent-sand)] px-4 py-2 text-sm font-bold text-[var(--accent-cta-text)] hover:bg-[var(--accent-sand-strong)]"
            >
              <span>Открыть миссию</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[44px] items-center rounded-[var(--radius-sm)] border border-[var(--border-interactive)] bg-[var(--bg-canvas)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent-sand)]"
            >
              Понятно
            </button>
          )}

          {profile.publicUrl && (
            <a
              href={profile.publicUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-interactive)] bg-[var(--bg-canvas)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-sand)] hover:text-[var(--accent-sand)]"
            >
              <span>Открыть сайт</span>
              <ExternalLink size={14} aria-hidden="true" />
            </a>
          )}
        </div>
      </aside>
    </div>
  );
}
