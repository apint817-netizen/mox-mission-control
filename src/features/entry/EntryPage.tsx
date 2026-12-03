import { useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Eye, Layers, ShieldCheck, Workflow } from 'lucide-react';
import { MISSIONS } from '../../data/missions';
import { INSPECT_PROFILES } from '../../data/inspectProfiles';
import { useMissionContext } from '../../app/useMissionContext';
import { AnimatedCounter } from '../../components/motion/AnimatedCounter';
import { EditorialMarquee } from '../../components/motion/EditorialMarquee';
import { QuickInspectDrawer } from '../../components/motion/QuickInspectDrawer';
import { RevealBlock } from '../../components/motion/RevealBlock';
import { SpotlightSurface } from '../../components/motion/SpotlightSurface';
import { ThemeBackdrop } from '../../components/motion/ThemeBackdrop';
import { HeroSystemPreview } from './HeroSystemPreview';

export function EntryPage() {
  const { states } = useMissionContext();
  const [inspectId, setInspectId] = useState<string | null>(null);
  const activeInspect = inspectId ? (INSPECT_PROFILES[inspectId] ?? null) : null;

  return (
    <div>
      {/* 01 Living Hero — Atmospheric theme backdrop + editorial typography + interactive live preview */}
      <section className="relative overflow-hidden border-b border-[var(--border-subtle)]">
        <ThemeBackdrop variant="hero" />
        <div className="relative z-10 mx-auto grid max-w-[1440px] grid-cols-1 gap-8 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-12 lg:items-center lg:px-8 lg:py-14">
          <div className="lg:col-span-6">
          <p className="type-mono-tag mb-4 text-[var(--accent-sand)]">
            INTERACTIVE EXPERIENCE · AI-FIRST PRODUCT DESIGN
          </p>
          <h1 className="type-hero text-[var(--text-primary)]">
            <span className="hero-line-mask">
              <span className="hero-line-reveal">Каждое решение</span>
            </span>
            <span className="hero-line-mask">
              <span
                className="hero-line-reveal text-[var(--accent-sand)]"
                style={{ '--line-delay': '90ms' } as CSSProperties}
              >
                меняет систему.
              </span>
            </span>
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
            Исследуйте мой подход к созданию цифровых продуктов с помощью AI на трёх реальных бизнес-задачах.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              to="/mission/operations"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--accent-sand)] bg-[var(--accent-sand)] px-5 py-2.5 text-sm font-bold text-[var(--accent-cta-text)] transition-colors hover:border-[var(--accent-sand-strong)] hover:bg-[var(--accent-sand-strong)]"
            >
              <span>Запустить первую миссию</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <span className="type-mono-tag text-[11px] text-[var(--text-muted)]">
              3–5 МИН · ZERO-FAKE · БЕЗ ВХОДА
            </span>
          </div>

          <dl className="mt-7 grid grid-cols-2 gap-3 border-t border-[var(--border-subtle)] pt-5 sm:grid-cols-4">
            <div>
              <dt className="type-mono-tag text-[10px] text-[var(--text-muted)]">СЦЕНАРИЕВ</dt>
              <dd className="mt-0.5 text-xl font-bold text-[var(--text-primary)]">
                <AnimatedCounter target={81} />
              </dd>
            </div>
            <div>
              <dt className="type-mono-tag text-[10px] text-[var(--text-muted)]">ТОЧЕК СЕТИ</dt>
              <dd className="mt-0.5 text-xl font-bold text-[var(--text-primary)]">
                <AnimatedCounter target={9} />
              </dd>
            </div>
            <div>
              <dt className="type-mono-tag text-[10px] text-[var(--text-muted)]">ПРОДАВЦОВ</dt>
              <dd className="mt-0.5 text-xl font-bold text-[var(--text-primary)]">
                <AnimatedCounter target={17} />
              </dd>
            </div>
            <div>
              <dt className="type-mono-tag text-[10px] text-[var(--text-muted)]">СТАДИИ ЦИКЛА</dt>
              <dd className="mt-0.5 text-xl font-bold text-[var(--text-primary)]">
                <AnimatedCounter target={4} />
              </dd>
            </div>
          </dl>
        </div>

          <div className="lg:col-span-6">
            <HeroSystemPreview />
          </div>
        </div>
      </section>

      {/* 02 Editorial Marquee Strip — Verified system & project facts */}
      <EditorialMarquee />

      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        {/* Editorial Mission Index Rows */}
        <RevealBlock as="section" className="pb-10 sm:pb-12">
          <div aria-labelledby="missions-heading">
            <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="type-mono-tag text-[var(--text-muted)]">ВЫБЕРИТЕ МИССИЮ</p>
                <h2 id="missions-heading" className="type-mission-title mt-1">
                  Три продукта — три сценария
                </h2>
              </div>
              <p className="text-xs text-[var(--text-muted)] sm:text-sm">
                Симуляция реальных задач: выбор архитектуры, проверка AI и итоговый отчёт.
              </p>
            </div>

            <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
              {MISSIONS.map((mission, index) => {
                const state = states[mission.id];
                const committedCount = state.committedPhases.length;
                const statusText = state.completed
                  ? 'Отчёт готов'
                  : committedCount > 0
                    ? `Этап ${committedCount} из 4`
                    : 'Готова к старту';

                return (
                  <SpotlightSurface key={mission.id}>
                    <article className="group grid grid-cols-1 gap-5 py-6 transition-colors hover:bg-[var(--bg-surface)]/75 lg:grid-cols-12 lg:items-center lg:px-4">
                      <div className="flex items-baseline gap-4 lg:col-span-4">
                        <span className="type-mono-tag text-sm font-semibold text-[var(--accent-sand)]">
                          0{index + 1}
                        </span>
                        <div>
                          <div className="flex items-center gap-2.5">
                            <h3 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
                              {mission.title}
                            </h3>
                            {state.completed && (
                              <span className="inline-flex items-center gap-1 rounded-[var(--radius-xs)] bg-[var(--status-verified-tint)] px-2 py-0.5 text-[11px] font-medium text-[var(--status-verified)]">
                                <CheckCircle2 size={12} aria-hidden="true" />
                                Готово
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 type-mono-tag text-[11px] text-[var(--text-muted)]">
                            {mission.realBasisTitle}
                          </p>
                        </div>
                      </div>

                      <div className="lg:col-span-4">
                        <p className="text-base font-medium text-[var(--text-primary)]">
                          {mission.subtitle}
                        </p>
                        <p className="mt-1 text-sm text-[var(--text-secondary)]">
                          {mission.shortTag} · {mission.realBasisStatus}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2.5 lg:col-span-4 lg:justify-end">
                        <span className="type-mono-tag text-[11px] text-[var(--text-muted)]">
                          {statusText}
                        </span>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => setInspectId(mission.id)}
                            aria-label={`Быстрый разбор: ${mission.title}`}
                            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-interactive)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-sand)] hover:text-[var(--accent-sand)]"
                          >
                            <Eye size={14} aria-hidden="true" />
                            <span>Разбор</span>
                          </button>

                          <Link
                            to={`/mission/${mission.id}`}
                            className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] transition-colors group-hover:border-[var(--accent-sand)] group-hover:bg-[var(--accent-sand)] group-hover:text-[var(--accent-cta-text)]"
                          >
                            <span>
                              {state.completed
                                ? 'Изменить'
                                : committedCount > 0
                                  ? 'Продолжить'
                                  : 'Открыть'}
                            </span>
                            <ArrowRight size={16} aria-hidden="true" />
                          </Link>
                          {state.completed && (
                            <Link
                              to={`/mission/${mission.id}/report`}
                              className="inline-flex min-h-[44px] items-center rounded-[var(--radius-sm)] border border-[var(--border-interactive)] px-3.5 py-2 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent-sand)]"
                            >
                              Отчёт
                            </Link>
                          )}
                        </div>
                      </div>
                    </article>
                  </SpotlightSurface>
                );
              })}
            </div>
          </div>
        </RevealBlock>

        {/* Mandatory Sections Strip */}
        <RevealBlock delayMs={90}>
          <section aria-labelledby="sections-heading" className="pt-2">
            <h2 id="sections-heading" className="type-mono-tag mb-4 text-[var(--text-muted)]">
              ПРОЗРАЧНОСТЬ ПРОЦЕССА И ТЕХНОЛОГИЙ
            </h2>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <SpotlightSurface className="rounded-[var(--radius-md)]">
                <Link
                  to="/workflow"
                  className="surface-panel flex h-full flex-col justify-between gap-3 p-5 transition-colors hover:border-[var(--accent-sand)]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="type-mono-tag text-[var(--accent-sand)]">01 · ПРОЦЕСС</p>
                      <h3 className="mt-1 text-xl font-semibold text-[var(--text-primary)]">
                        AI Workflow
                      </h3>
                    </div>
                    <Workflow size={20} className="text-[var(--accent-sand)]" aria-hidden="true" />
                  </div>
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                    3 ключевых эпизода контроля AI, реальные промпты, ошибки и честные метрики.
                  </p>
                </Link>
              </SpotlightSurface>

              <SpotlightSurface className="rounded-[var(--radius-md)]">
                <Link
                  to="/stack"
                  className="surface-panel flex h-full flex-col justify-between gap-3 p-5 transition-colors hover:border-[var(--accent-sand)]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="type-mono-tag text-[var(--accent-sand)]">02 · АРХИТЕКТУРА</p>
                      <h3 className="mt-1 text-xl font-semibold text-[var(--text-primary)]">
                        Стек и выбор
                      </h3>
                    </div>
                    <Layers size={20} className="text-[var(--accent-sand)]" aria-hidden="true" />
                  </div>
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                    Runtime, QA и инфраструктура + почему осознанно отказались от сервера и runtime LLM.
                  </p>
                </Link>
              </SpotlightSurface>

              <SpotlightSurface className="rounded-[var(--radius-md)]">
                <Link
                  to="/cases"
                  className="surface-panel flex h-full flex-col justify-between gap-3 p-5 transition-colors hover:border-[var(--accent-sand)]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="type-mono-tag text-[var(--accent-sand)]">03 · ФАКТЫ</p>
                      <h3 className="mt-1 text-xl font-semibold text-[var(--text-primary)]">
                        Реальные кейсы
                      </h3>
                    </div>
                    <ShieldCheck size={20} className="text-[var(--accent-sand)]" aria-hidden="true" />
                  </div>
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                    ПВЗ Расчёт, Дым Лояльность, Our Finance и честный статус Hotel Control Center.
                  </p>
                </Link>
              </SpotlightSurface>
            </div>
          </section>
        </RevealBlock>
      </div>

      <QuickInspectDrawer profile={activeInspect} onClose={() => setInspectId(null)} />
    </div>
  );
}
