import { ExternalLink } from 'lucide-react';
import { EVIDENCE_REGISTER } from '../../data/evidence';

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
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <section className="border-b border-[var(--border-subtle)] pb-8">
        <p className="type-mono-tag text-[var(--accent-sand)]">EVIDENCE REGISTER · ZERO-FAKE</p>
        <h1 className="type-mission-title mt-2">Реальные проекты и подтверждённый статус</h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[var(--text-secondary)]">
          Каждый проект указан со своим фактическим уровнем подтверждения и окружением. Закрытые данные, выручка или клиентские базы не публикуются; неподтверждённые модули не выдаются за готовый продакшен.
        </p>
      </section>

      <section aria-label="Реестр проектов" className="mt-8 space-y-4">
        {EVIDENCE_REGISTER.map((record) => {
          const badge = STATUS_BADGE[record.verificationStatus] ?? FALLBACK_BADGE;

          return (
            <article key={record.id} className="surface-panel p-5 sm:p-6">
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

              <p className="mt-3 text-sm leading-relaxed text-[var(--text-primary)]">
                {record.claim}
              </p>
              <p className="mt-2 text-xs text-[var(--text-muted)]">
                Источник проверки: {record.sourceDescription}
              </p>
            </article>
          );
        })}
      </section>
    </div>
  );
}
