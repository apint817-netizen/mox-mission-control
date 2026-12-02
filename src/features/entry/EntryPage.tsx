import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Cpu, Layers, ShieldCheck, Workflow } from 'lucide-react';
import { MISSIONS } from '../../data/missions';
import { useMissionContext } from '../../app/useMissionContext';

const LOOP_PHASES = [
  { code: '01', name: 'Diagnose', desc: 'Приоритетная боль бизнеса' },
  { code: '02', name: 'Design', desc: 'Границы MVP и ролевая модель' },
  { code: '03', name: 'Orchestrate', desc: 'Постановка задач AI-агентам' },
  { code: '04', name: 'Release Gate', desc: 'Проверка рисков в песочнице' },
  { code: '05', name: 'Mission Report', desc: 'Итог и доказательная база' },
];

export function EntryPage() {
  const { states } = useMissionContext();

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
      {/* Editorial Hero — Asymmetric 12-col split */}
      <section className="grid grid-cols-1 gap-8 border-b border-[var(--border-subtle)] pb-10 lg:grid-cols-12 lg:items-end lg:pb-14">
        <div className="lg:col-span-8">
          <p className="type-mono-tag mb-4 text-[var(--accent-sand)]">
            INTERACTIVE EXPERIENCE · AI-FIRST PRODUCT ENGINEERING
          </p>
          <h1 className="type-hero text-[var(--text-primary)]">
            От решения
            <br />
            <span className="text-[var(--accent-sand)]">до продукта.</span>
          </h1>
        </div>

        <div className="flex flex-col gap-4 lg:col-span-4">
          <p className="text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
            Три реальные бизнес-задачи. Ваши продуктовые решения. Мой метод превращения бизнес-логики в работающую систему через оркестрацию AI-агентов.
          </p>
          <p className="border-l-2 border-[var(--border-interactive)] pl-3 text-xs leading-relaxed text-[var(--text-muted)]">
            Сценарии являются интерактивной симуляцией на основе реальных продуктов, а не интерфейсами самих действующих систем. Реализация без выдуманных метрик (Zero-Fake).
          </p>
        </div>
      </section>

      {/* Architectural Loop Strip */}
      <section aria-label="Цикл симуляции" className="border-b border-[var(--border-subtle)] py-6">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {LOOP_PHASES.map((phase) => (
            <div key={phase.code} className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <span className="type-mono-tag text-[var(--accent-sand)]">{phase.code}</span>
                <span className="text-sm font-semibold text-[var(--text-primary)]">{phase.name}</span>
              </div>
              <p className="text-xs text-[var(--text-muted)]">{phase.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Mission Rows — Architectural index list instead of repetitive SaaS card grid */}
      <section aria-labelledby="missions-heading" className="py-10 sm:py-14">
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="type-mono-tag text-[var(--text-muted)]">ВЫБЕРИТЕ БИЗНЕС-МИССИЮ (3–5 МИН)</p>
            <h2 id="missions-heading" className="type-mission-title mt-1">
              Какую систему проектируем сейчас?
            </h2>
          </div>
          <p className="text-sm text-[var(--text-secondary)]">
            Каждое решение перестраивает живую схему и меняет итоговый отчёт.
          </p>
        </div>

        <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
          {MISSIONS.map((mission) => {
            const state = states[mission.id];
            const committedCount = state.committedPhases.length;
            const statusText = state.completed
              ? 'Отчёт сформирован'
              : committedCount > 0
                ? `Прогресс: ${committedCount} из 4 этапов`
                : 'Готова к запуску';

            return (
              <article
                key={mission.id}
                className="group grid grid-cols-1 gap-5 py-7 transition-colors hover:bg-[var(--bg-surface)]/55 lg:grid-cols-12 lg:items-center lg:px-4"
              >
                <div className="lg:col-span-3">
                  <div className="flex items-center gap-3">
                    <span className="type-mono-tag text-[var(--accent-sand)]">{mission.code}</span>
                    {state.completed && (
                      <span className="inline-flex items-center gap-1 rounded-[var(--radius-xs)] bg-[var(--status-verified-tint)] px-2 py-0.5 text-[11px] font-medium text-[var(--status-verified)]">
                        <CheckCircle2 size={12} aria-hidden="true" />
                        Завершена
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1.5 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
                    {mission.title}
                  </h3>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">{mission.shortTag}</p>
                </div>

                <div className="lg:col-span-6">
                  <p className="text-base font-medium text-[var(--text-primary)]">
                    {mission.subtitle}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {mission.businessContext}
                  </p>
                  <p className="mt-2 text-xs text-[var(--text-muted)]">
                    Реальная основа: <strong className="text-[var(--text-secondary)]">{mission.realBasisTitle}</strong> · {mission.realBasisStatus}
                  </p>
                </div>

                <div className="flex flex-col items-start gap-2.5 lg:col-span-3 lg:items-end">
                  <span className="type-mono-tag text-[11px] text-[var(--text-muted)]">
                    {statusText}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <Link
                      to={`/mission/${mission.id}`}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--accent-sand)] bg-[var(--accent-sand)] px-4 py-2.5 text-sm font-bold text-[#141615] transition-colors hover:bg-[var(--accent-sand-strong)]"
                    >
                      <span>
                        {state.completed
                          ? 'Изменить решения'
                          : committedCount > 0
                            ? 'Продолжить миссию'
                            : 'Начать миссию'}
                      </span>
                      <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                    {state.completed && (
                      <Link
                        to={`/mission/${mission.id}/report`}
                        className="inline-flex min-h-[44px] items-center rounded-[var(--radius-sm)] border border-[var(--border-interactive)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent-sand)]"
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

      {/* Direct access to mandatory MOX sections */}
      <section aria-labelledby="sections-heading" className="pt-4">
        <div className="mb-4 flex items-baseline justify-between gap-4">
          <h2 id="sections-heading" className="type-mono-tag text-[var(--text-muted)]">
            ДОСТУП БЕЗ ОГРАНИЧЕНИЙ И ПРОХОЖДЕНИЯ СИМУЛЯТОРА
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Link
            to="/workflow"
            className="surface-panel flex flex-col justify-between gap-4 p-5 transition-colors hover:border-[var(--accent-sand)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="type-mono-tag text-[var(--accent-sand)]">ОБЯЗАТЕЛЬНЫЙ РАЗДЕЛ</p>
                <h3 className="mt-1.5 text-xl font-semibold text-[var(--text-primary)]">
                  AI Workflow
                </h3>
              </div>
              <Workflow size={20} className="text-[var(--accent-sand)]" aria-hidden="true" />
            </div>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              Хронология создания этого приложения: модели, MCP, Skills, ключевые промпты, ошибки AI и ручные правки.
            </p>
          </Link>

          <Link
            to="/stack"
            className="surface-panel flex flex-col justify-between gap-4 p-5 transition-colors hover:border-[var(--accent-sand)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="type-mono-tag text-[var(--accent-sand)]">ОБЯЗАТЕЛЬНЫЙ РАЗДЕЛ</p>
                <h3 className="mt-1.5 text-xl font-semibold text-[var(--text-primary)]">
                  Стек и архитектура
                </h3>
              </div>
              <Layers size={20} className="text-[var(--accent-sand)]" aria-hidden="true" />
            </div>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              Обоснование технологий фронтенда, тестирования, хостинга и причин осознанного отказа от backend, БД и runtime AI.
            </p>
          </Link>

          <Link
            to="/cases"
            className="surface-panel flex flex-col justify-between gap-4 p-5 transition-colors hover:border-[var(--accent-sand)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="type-mono-tag text-[var(--accent-sand)]">ДОКАЗАТЕЛЬНАЯ БАЗА</p>
                <h3 className="mt-1.5 text-xl font-semibold text-[var(--text-primary)]">
                  Реальные кейсы
                </h3>
              </div>
              <ShieldCheck size={20} className="text-[var(--accent-sand)]" aria-hidden="true" />
            </div>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              ПВЗ Расчёт, Дым Лояльность, Our Finance и честный статус Hotel Control Center строго по реестру достоверности.
            </p>
          </Link>
        </div>
      </section>

      {/* Why work with Sarkis summary strip */}
      <section className="mt-10 border-t border-[var(--border-subtle)] pt-8">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-2.5 text-sm font-medium text-[var(--text-primary)]">
            <Cpu size={18} className="text-[var(--accent-sand)]" aria-hidden="true" />
            <span>
              Минимум 3 причины работать вместе раскрываются через каждую миссию — от бизнес-диагностики до Release Gate.
            </span>
          </div>
          <span className="type-mono-tag text-[11px] text-[var(--text-muted)]">
            5 КОМПЕТЕНЦИЙ · ZERO-FAKE
          </span>
        </div>
      </section>
    </div>
  );
}
