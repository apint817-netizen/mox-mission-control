import { STACK_ITEMS } from '../../data/stack';

export function StackPage() {
  const usedItems = STACK_ITEMS.filter((item) => item.status === 'used');
  const omittedItems = STACK_ITEMS.filter((item) => item.status === 'intentionally_omitted');

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <section className="border-b border-[var(--border-subtle)] pb-8">
        <p className="type-mono-tag text-[var(--accent-sand)]">ОБЯЗАТЕЛЬНЫЙ РАЗДЕЛ · СТЕК И АРХИТЕКТУРА</p>
        <h1 className="type-mission-title mt-2">Технологический выбор и его границы</h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[var(--text-secondary)]">
          Архитектура выбрана точно под масштаб интерактивного симулятора: строгий TypeScript-движок без лишних серверных зависимостей, локальная типографика и автоматическое покрытие тестами.
        </p>
      </section>

      {/* Used Layers */}
      <section aria-labelledby="used-stack-heading" className="mt-8">
        <h2 id="used-stack-heading" className="type-mono-tag mb-4 text-[var(--accent-sand)]">
          ИСПОЛЬЗУЕМЫЕ СЛОИ ({usedItems.length})
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {usedItems.map((item, index) => {
            const isTrailingOdd =
              usedItems.length % 2 === 1 && index === usedItems.length - 1;
            return (
              <article
                key={item.id}
                className={`surface-panel p-5 ${isTrailingOdd ? 'md:col-span-2' : ''}`}
              >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="type-mono-tag text-[11px] text-[var(--accent-sand)]">
                  {item.category} · {item.layer}
                </span>
                <span className="type-mono-tag rounded-[var(--radius-xs)] bg-[var(--status-verified-tint)] px-2 py-0.5 text-[10px] text-[var(--status-verified)]">
                  ACTIVE
                </span>
              </div>
              <h3 className="mt-1.5 text-base font-bold text-[var(--text-primary)]">
                {item.technology}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[var(--text-primary)]">
                <strong>Назначение:</strong> {item.purpose}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                <strong>Почему выбрано:</strong> {item.rationale}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
                <strong>Компромисс:</strong> {item.tradeoffs}
              </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Intentionally Omitted Layers */}
      <section aria-labelledby="omitted-stack-heading" className="mt-10">
        <h2 id="omitted-stack-heading" className="type-mono-tag mb-4 text-[var(--status-warning)]">
          ЧТО ОСОЗНАННО НЕ ИСПОЛЬЗУЕТСЯ ({omittedItems.length})
        </h2>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {omittedItems.map((item) => (
            <article key={item.id} className="surface-panel-raised p-5">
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
          ))}
        </div>
      </section>
    </div>
  );
}
