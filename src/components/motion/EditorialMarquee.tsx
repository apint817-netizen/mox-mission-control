import { useState } from 'react';
import { Pause, Play } from 'lucide-react';

interface MarqueeFact {
  code: string;
  label: string;
}

const MARQUEE_FACTS: MarqueeFact[] = [
  { code: 'PROD', label: 'ПВЗ Расчёт · в работе с мая 2026' },
  { code: 'SCALE', label: 'Дым Лояльность · 9 точек · 17 продавцов' },
  { code: 'AI SAFE', label: 'Our Finance · локальный тест confirm-before-write · без дублей' },
  { code: 'ENGINE', label: 'Pure TypeScript Core · 81 сценарий' },
  { code: 'GATE', label: 'Release Gate · отчёт только по реальным действиям' },
  { code: 'ZERO-FAKE', label: 'Hotel Control Center · честный статус в миграции' },
];

function MarqueeSequence({ clone = false }: { clone?: boolean }) {
  return (
    <div
      className={[
        'flex shrink-0 items-center gap-6 pr-6',
        clone ? 'editorial-marquee-clone' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      aria-hidden={clone ? 'true' : undefined}
    >
      {MARQUEE_FACTS.map((item) => (
        <span key={`${clone ? 'c' : 'p'}-${item.label}`} className="inline-flex items-center gap-2.5 whitespace-nowrap">
          <span className="type-mono-tag text-[10px] font-semibold tracking-[0.08em] text-[var(--accent-sand)]">
            {item.code}
          </span>
          <span className="text-xs font-medium text-[var(--text-primary)]">{item.label}</span>
          <span aria-hidden="true" className="text-[var(--border-strong)]">
            ·
          </span>
        </span>
      ))}
    </div>
  );
}

export function EditorialMarquee() {
  const [paused, setPaused] = useState(false);

  return (
    <section
      aria-label="Ключевые подтверждённые факты системы"
      className="editorial-marquee-root border-y border-[var(--border-subtle)] bg-[var(--bg-surface)]/85 backdrop-blur-sm"
      data-paused={paused ? 'true' : 'false'}
    >
      <div className="mx-auto flex min-h-[44px] max-w-[1440px] items-center justify-between gap-3 px-4 py-1.5 sm:px-6 lg:px-8">
        <div className="editorial-marquee-viewport min-w-0 flex-1 overflow-hidden">
          <div className="editorial-marquee-track items-center">
            <MarqueeSequence />
            <MarqueeSequence clone />
          </div>
        </div>

        <button
          type="button"
          onClick={() => setPaused((prev) => !prev)}
          aria-pressed={paused}
          className="inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-transparent px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-sand)] hover:text-[var(--text-primary)]"
        >
          {paused ? <Play size={12} aria-hidden="true" /> : <Pause size={12} aria-hidden="true" />}
          <span className="type-mono-tag sr-only text-[10px] sm:not-sr-only sm:inline">
            {paused ? 'Пуск' : 'Пауза'}
          </span>
          <span className="sr-only"> движения строки фактов</span>
        </button>
      </div>
    </section>
  );
}
