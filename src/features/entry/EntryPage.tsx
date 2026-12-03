import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Layers, ShieldCheck, Workflow } from 'lucide-react';
import { MISSIONS } from '../../data/missions';
import { useMissionContext } from '../../app/useMissionContext';
import { HeroSystemPreview } from './HeroSystemPreview';

export function EntryPage() {
  const { states } = useMissionContext();

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
      {/* 01 Living Hero — Bold editorial typography + interactive live preview */}
      <section className="grid grid-cols-1 gap-8 border-b border-[var(--border-subtle)] pb-10 lg:grid-cols-12 lg:items-center lg:pb-12">
        <div className="lg:col-span-6">
          <p className="type-mono-tag mb-4 text-[var(--accent-sand)]">
            INTERACTIVE EXPERIENCE · AI-FIRST PRODUCT DESIGN
          </p>
          <h1 className="type-hero text-[var(--text-primary)]">
            Каждое решение
            <br />
            <span className="text-[var(--accent-sand)]">меняет систему.</span>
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
        </div>

        <div className="lg:col-span-6">
          <HeroSystemPreview />
        </div>
      </section>

      {/* Editorial Mission Index Rows */}
      <section aria-labelledby="missions-heading" className="py-10 sm:py-12">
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
              <article
                key={mission.id}
                className="group grid grid-cols-1 gap-5 py-6 transition-colors hover:bg-[var(--bg-surface)]/75 lg:grid-cols-12 lg:items-center lg:px-4"
              >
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

                <div className="lg:col-span-5">
                  <p className="text-base font-medium text-[var(--text-primary)]">
                    {mission.subtitle}
                  </p>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">
                    {mission.shortTag} · {mission.realBasisStatus}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 lg:col-span-3 lg:justify-end">
                  <span className="type-mono-tag text-[11px] text-[var(--text-muted)]">
                    {statusText}
                  </span>
                  <div className="flex flex-wrap gap-2">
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
            );
          })}
        </div>
      </section>

      {/* Mandatory Sections Strip */}
      <section aria-labelledby="sections-heading" className="pt-2">
        <h2 id="sections-heading" className="type-mono-tag mb-4 text-[var(--text-muted)]">
          ПРОЗРАЧНОСТЬ ПРОЦЕССА И ТЕХНОЛОГИЙ
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Link
            to="/workflow"
            className="surface-panel flex flex-col justify-between gap-3 p-5 transition-colors hover:border-[var(--accent-sand)]"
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

          <Link
            to="/stack"
            className="surface-panel flex flex-col justify-between gap-3 p-5 transition-colors hover:border-[var(--accent-sand)]"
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

          <Link
            to="/cases"
            className="surface-panel flex flex-col justify-between gap-3 p-5 transition-colors hover:border-[var(--accent-sand)]"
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
        </div>
      </section>
    </div>
  );
}
