import { useState } from 'react';
import { ExternalLink, Eye } from 'lucide-react';
import { EVIDENCE_REGISTER } from '../../data/evidence';
import { INSPECT_PROFILES } from '../../data/inspectProfiles';
import { CaseMicroDiagram } from '../../components/motion/CaseMicroDiagram';
import { QuickInspectDrawer } from '../../components/motion/QuickInspectDrawer';
import { RevealBlock } from '../../components/motion/RevealBlock';
import { SpotlightSurface } from '../../components/motion/SpotlightSurface';
import { ThemeBackdrop } from '../../components/motion/ThemeBackdrop';

const FALLBACK_BADGE = {
  label: 'NOT VERIFIED · В МИГРАЦИИ',
  cls: 'bg-[var(--status-warning-tint)] text-[var(--status-warning)]',
};

const STATUS_BADGE: Record<string, { label: string; cls: string }> = {
  owner_confirmed: {
    label: 'OWNER CONFIRMED',
    cls: 'bg-[var(--status-verified-tint)] text-[var(--status-verified)]',
  },
  artifact_verified: {
    label: 'ARTIFACT VERIFIED (LOCAL)',
    cls: 'bg-[var(--accent-sand-tint)] text-[var(--accent-sand)]',
  },
  not_verified: FALLBACK_BADGE,
};

export function CasesPage() {
  const [inspectId, setInspectId] = useState<string | null>(null);
  const activeInspect = inspectId ? (INSPECT_PROFILES[inspectId] ?? null) : null;

  return (
    <div>
      <section className="relative overflow-hidden border-b border-[var(--border-subtle)]">
        <ThemeBackdrop variant="band" lazy />
        <div className="relative z-10 mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
          <p className="type-mono-tag text-[var(--accent-sand)]">EVIDENCE REGISTER · ZERO-FAKE</p>
          <h1 className="type-mission-title mt-2">Реальные проекты и подтверждённый статус</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[var(--text-secondary)]">
            Каждый проект указан со своим фактическим уровнем подтверждения и окружением. Закрытые данные, выручка или клиентские базы не публикуются; неподтверждённые модули не выдаются за готовый продакшен.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <section aria-label="Реестр проектов" className="space-y-4">
          {EVIDENCE_REGISTER.map((record, idx) => {
            const badge = STATUS_BADGE[record.verificationStatus] ?? FALLBACK_BADGE;
            const hasInspect = Boolean(INSPECT_PROFILES[record.id]);

            return (
              <RevealBlock key={record.id} delayMs={idx * 45}>
                <SpotlightSurface className="rounded-[var(--radius-md)]">
                  <article className="surface-panel p-5 sm:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`type-mono-tag rounded-[var(--radius-xs)] px-2.5 py-0.5 text-[10px] ${badge.cls}`}>
                            {badge.label}
                          </span>
                          <span className="type-mono-tag rounded-[var(--radius-xs)] border border-[var(--border-subtle)] px-2.5 py-0.5 text-[10px] text-[var(--text-muted)]">
                            ENV: {record.environment.toUpperCase()}
                          </span>
                        </div>
                        <h2 className="mt-2 text-xl font-bold text-[var(--text-primary)]">
                          {record.title}
                        </h2>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {hasInspect && (
                          <button
                            type="button"
                            onClick={() => setInspectId(record.id)}
                            aria-label={`Быстрый разбор: ${record.title}`}
                            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-interactive)] bg-[var(--bg-canvas)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-sand)] hover:text-[var(--accent-sand)]"
                          >
                            <Eye size={14} aria-hidden="true" />
                            <span>Быстрый разбор</span>
                          </button>
                        )}
                        {record.publicUrl && (
                          <a
                            href={record.publicUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--accent-sand)] bg-[var(--accent-sand-tint)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-sand)] hover:bg-[var(--accent-sand)] hover:text-[var(--accent-cta-text)]"
                          >
                            <span>Открыть сайт</span>
                            <ExternalLink size={14} aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    </div>

                    <div className="mt-3 grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-center">
                      <div className="lg:col-span-7">
                        <p className="text-sm leading-relaxed text-[var(--text-primary)]">
                          {record.claim}
                        </p>
                        <p className="mt-2.5 text-xs text-[var(--text-muted)]">
                          Источник проверки: {record.sourceDescription}
                        </p>
                      </div>
                      <div className="lg:col-span-5">
                        <CaseMicroDiagram profileId={record.id} compact />
                      </div>
                    </div>
                  </article>
                </SpotlightSurface>
              </RevealBlock>
            );
          })}
        </section>
      </div>

      <QuickInspectDrawer profile={activeInspect} onClose={() => setInspectId(null)} />
    </div>
  );
}
