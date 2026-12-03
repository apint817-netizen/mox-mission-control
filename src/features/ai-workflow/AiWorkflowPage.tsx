import { RevealBlock } from '../../components/motion/RevealBlock';
import { SpotlightSurface } from '../../components/motion/SpotlightSurface';
import {
  WORKFLOW_HIGHLIGHT_CASES,
  WORKFLOW_PRINCIPLES,
  WORKFLOW_STAGES,
} from '../../data/workflow';

export function AiWorkflowPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <section className="border-b border-[var(--border-subtle)] pb-8">
        <p className="type-mono-tag text-[var(--accent-sand)]">ОБЯЗАТЕЛЬНЫЙ РАЗДЕЛ · AI WORKFLOW</p>
        <h1 className="type-mission-title mt-2">Как создавалось это приложение</h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[var(--text-secondary)]">
          Прозрачная хронология реальной разработки: модели и агенты, MCP и Skills, ключевые промпты, зафиксированные ошибки AI, ручные правки и честные метрики (синхронизировано с{' '}
          <code className="type-mono-code rounded bg-[var(--bg-surface)] px-1.5 py-0.5 text-[var(--accent-sand)]">
            AI_WORKLOG.md
          </code>
          ).
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {WORKFLOW_PRINCIPLES.map((item) => (
            <article key={item.title} className="surface-panel p-4">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">{item.title}</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                {item.text}
              </p>
            </article>
          ))}
        </div>
      </section>

      <RevealBlock>
        <section aria-labelledby="workflow-cases-heading" className="mt-8">
          <h2
            id="workflow-cases-heading"
            className="type-mono-tag mb-4 text-[var(--accent-sand)]"
          >
            ТРИ ПОКАЗАТЕЛЬНЫХ ЭПИЗОДА КОНТРОЛЯ AI
          </h2>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {WORKFLOW_HIGHLIGHT_CASES.map((item) => (
              <SpotlightSurface key={item.code} className="rounded-[var(--radius-md)]">
                <article className="surface-panel-raised h-full p-5">
                  <p className="type-mono-tag text-[10px] text-[var(--status-warning)]">{item.code}</p>
                  <h3 className="mt-1.5 text-sm font-bold text-[var(--text-primary)]">{item.title}</h3>
                  <dl className="mt-3 space-y-2 text-xs leading-relaxed">
                    <div>
                      <dt className="font-semibold text-[var(--text-primary)]">Проблема</dt>
                      <dd className="text-[var(--text-secondary)]">{item.problem}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-[var(--text-primary)]">Корректировка</dt>
                      <dd className="text-[var(--text-secondary)]">{item.correction}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-[var(--text-primary)]">Как проверили</dt>
                      <dd className="text-[var(--text-secondary)]">{item.verification}</dd>
                    </div>
                    <div className="border-t border-[var(--border-subtle)] pt-2">
                      <dt className="type-mono-tag text-[10px] text-[var(--accent-sand)]">ВЫВОД</dt>
                      <dd className="mt-0.5 text-[var(--text-primary)]">{item.lesson}</dd>
                    </div>
                  </dl>
                </article>
              </SpotlightSurface>
            ))}
          </div>
        </section>
      </RevealBlock>

      <section aria-label="Этапы разработки" className="mt-8 space-y-5">
        {WORKFLOW_STAGES.map((stage, idx) => (
          <RevealBlock key={stage.id} delayMs={Math.min(idx * 40, 160)}>
            <article className="surface-panel p-5 sm:p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
              <div>
                <p className="type-mono-tag text-[var(--accent-sand)]">{stage.stepCode}</p>
                <h2 className="mt-1 text-lg font-bold text-[var(--text-primary)]">{stage.title}</h2>
              </div>
              <span className="type-mono-tag text-[11px] text-[var(--text-muted)]">
                {stage.timing}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="space-y-3 lg:col-span-5">
                <div>
                  <p className="type-mono-tag text-[10px] text-[var(--text-muted)]">УЧАСТНИКИ</p>
                  <p className="mt-0.5 text-xs text-[var(--text-primary)]">{stage.participants}</p>
                </div>

                <div>
                  <p className="type-mono-tag text-[10px] text-[var(--text-muted)]">
                    ИНСТРУМЕНТЫ, MCP И SKILLS
                  </p>
                  <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-[var(--text-secondary)]">
                    {stage.toolsAndSkills.map((tool) => (
                      <li key={tool}>{tool}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="type-mono-tag text-[10px] text-[var(--text-muted)]">СТАТИСТИКА ТОКЕНОВ</p>
                  <p className="mt-0.5 type-mono-code text-xs text-[var(--text-secondary)]">
                    {stage.tokenStats}
                  </p>
                </div>
              </div>

              <div className="space-y-3 lg:col-span-7">
                <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
                  <p className="type-mono-tag text-[10px] text-[var(--accent-sand)]">КЛЮЧЕВОЙ ПРОМПТ / ПОСТАНОВКА</p>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-primary)]">
                    {stage.keyPrompt}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
                    <p className="type-mono-tag text-[10px] text-[var(--status-verified)]">РЕЗУЛЬТАТ</p>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {stage.outcome}
                    </p>
                  </div>
                  <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
                    <p className="type-mono-tag text-[10px] text-[var(--text-muted)]">ПРОВЕРКА</p>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {stage.verification}
                    </p>
                  </div>
                </div>

                {stage.aiErrorAndFix && (
                  <div className="rounded-[var(--radius-sm)] border border-[var(--status-warning)] bg-[var(--status-warning-tint)] p-3.5">
                    <p className="type-mono-tag text-[10px] text-[var(--status-warning)]">
                      ОШИБКА AI И РУЧНОЕ ИСПРАВЛЕНИЕ
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--text-primary)]">
                      {stage.aiErrorAndFix}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </article>
          </RevealBlock>
        ))}
      </section>
    </div>
  );
}
