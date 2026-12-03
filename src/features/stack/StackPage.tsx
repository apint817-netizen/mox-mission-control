import { STACK_ITEMS } from '../../data/stack';
import { RevealBlock } from '../../components/motion/RevealBlock';
import { SpotlightSurface } from '../../components/motion/SpotlightSurface';

export function StackPage() {
  const usedItems = STACK_ITEMS.filter((item) => item.status === 'used');
  const omittedItems = STACK_ITEMS.filter((item) => item.status === 'intentionally_omitted');

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <section className="border-b border-[var(--border-subtle)] pb-8">
        <p className="type-mono-tag text-[var(--accent-sand)]">ОБЯЗАТЕЛЬНЫЙ РАЗДЕЛ · СТЕК И АРХИТЕКТУРА</p>
        <h1 className="type-mission-title mt-2">Технологический выбор и его границы</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
          Осознанная клиентская архитектура под масштаб симулятора: детерминированный TypeScript-движок, локальные шрифты и воспроизводимые автотесты.
        </p>
      </section>

      {/* Used Layers — Editorial hairline list instead of repetitive boxes */}
      <RevealBlock>
        <section aria-labelledby="used-stack-heading" className="mt-8">
          <h2 id="used-stack-heading" className="type-mono-tag mb-4 text-[var(--accent-sand)]">
            ИСПОЛЬЗУЕМЫЕ СЛОИ ({usedItems.length})
          </h2>
          <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
            {usedItems.map((item, index) => (
              <article
                key={item.id}
                className="grid grid-cols-1 gap-4 py-5 lg:grid-cols-12 lg:items-start"
              >
                <div className="lg:col-span-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="type-mono-tag text-xs text-[var(--accent-sand)]">
                      0{index + 1}
                    </span>
                    <span className="type-mono-tag text-[11px] text-[var(--text-muted)]">
                      {item.category} · {item.layer}
                    </span>
                  </div>
                  <h3 className="mt-1 text-base font-bold text-[var(--text-primary)]">
                    {item.technology}
                  </h3>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-8">
                  <p className="text-xs leading-relaxed text-[var(--text-primary)]">
                    <strong className="block text-[11px] uppercase tracking-wide text-[var(--text-muted)]">
                      Зачем выбрано
                    </strong>
                    <span className="mt-1 block text-[var(--text-secondary)]">{item.rationale}</span>
                  </p>
                  <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                    <strong className="block text-[11px] uppercase tracking-wide text-[var(--text-muted)]">
                      Ограничение / компромисс
                    </strong>
                    <span className="mt-1 block">{item.tradeoffs}</span>
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
      </RevealBlock>

      {/* Intentionally Omitted Layers */}
      <RevealBlock delayMs={80}>
        <section aria-labelledby="omitted-stack-heading" className="mt-10">
          <h2 id="omitted-stack-heading" className="type-mono-tag mb-4 text-[var(--status-warning)]">
            ЧТО ОСОЗНАННО НЕ ИСПОЛЬЗУЕТСЯ ({omittedItems.length})
          </h2>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {omittedItems.map((item) => (
              <SpotlightSurface key={item.id} className="rounded-[var(--radius-md)]">
                <article className="surface-panel-raised h-full p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="type-mono-tag text-[11px] text-[var(--status-warning)]">
                      {item.layer}
                    </span>
                    <span className="type-mono-tag rounded-[var(--radius-xs)] bg-[var(--status-warning-tint)] px-2 py-0.5 text-[10px] text-[var(--status-warning)]">
                      OMITTED
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-base font-bold text-[var(--text-primary)]">
                    {item.technology}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {item.rationale}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">
                    <strong>Ограничение:</strong> {item.tradeoffs}
                  </p>
                </article>
              </SpotlightSurface>
            ))}
          </div>
        </section>
      </RevealBlock>
    </div>
  );
}
