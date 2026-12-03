import { useState } from 'react';
import { SpotlightSurface } from '../../components/motion/SpotlightSurface';

type PreviewModeId = 'problem' | 'system' | 'control';

interface PreviewNode {
  id: string;
  tag: string;
  title: string;
  x: number;
  y: number;
  w: number;
  tone: 'default' | 'accent' | 'verified';
}

interface PreviewMode {
  id: PreviewModeId;
  code: string;
  label: string;
  caption: string;
  nodes: PreviewNode[];
  edges: Array<{ from: string; to: string; dashed?: boolean }>;
}

const PREVIEW_MODES: PreviewMode[] = [
  {
    id: 'problem',
    code: '01',
    label: 'Задача',
    caption: 'Фиксируем реальную боль бизнеса и границы MVP до первого промпта.',
    nodes: [
      { id: 'p1', tag: 'БИЗНЕС', title: 'Операционная боль', x: 24, y: 74, w: 158, tone: 'default' },
      { id: 'p2', tag: 'ПРИОРИТЕТ', title: 'Сценарий MVP', x: 222, y: 74, w: 154, tone: 'accent' },
      { id: 'p3', tag: 'РЕШЕНИЕ', title: 'Первая версия', x: 416, y: 74, w: 150, tone: 'verified' },
    ],
    edges: [
      { from: 'p1', to: 'p2' },
      { from: 'p2', to: 'p3' },
    ],
  },
  {
    id: 'system',
    code: '02',
    label: 'Система',
    caption: 'Разделяем роли, чистый движок логики и связи данных в единой модели.',
    nodes: [
      { id: 's1', tag: 'РОЛИ', title: 'Владелец и команда', x: 24, y: 36, w: 158, tone: 'default' },
      { id: 's2', tag: 'AI-КОНТУР', title: 'Сборка + проверка', x: 24, y: 118, w: 158, tone: 'default' },
      { id: 's3', tag: 'ЯДРО', title: 'Pure TS Engine', x: 222, y: 76, w: 154, tone: 'accent' },
      { id: 's4', tag: 'СИСТЕМА', title: 'Граф и отчёт', x: 416, y: 76, w: 150, tone: 'verified' },
    ],
    edges: [
      { from: 's1', to: 's3' },
      { from: 's2', to: 's3', dashed: true },
      { from: 's3', to: 's4' },
    ],
  },
  {
    id: 'control',
    code: '03',
    label: 'Контроль',
    caption: 'Ловим дубли, отмену с записью и уязвимые места в Release Gate до релиза.',
    nodes: [
      { id: 'c1', tag: 'ЧЕРНОВИК', title: 'AI-подготовка', x: 24, y: 74, w: 148, tone: 'default' },
      { id: 'c2', tag: 'RELEASE GATE', title: 'Фильтр дублей', x: 214, y: 36, w: 162, tone: 'accent' },
      { id: 'c3', tag: 'ИНВАРИАНТ', title: 'Отмена без записи', x: 214, y: 118, w: 162, tone: 'accent' },
      { id: 'c4', tag: 'РЕЕСТР', title: 'Ровно 1 запись', x: 416, y: 74, w: 150, tone: 'verified' },
    ],
    edges: [
      { from: 'c1', to: 'c2', dashed: true },
      { from: 'c1', to: 'c3', dashed: true },
      { from: 'c2', to: 'c4' },
      { from: 'c3', to: 'c4' },
    ],
  },
];

function toneColor(tone: PreviewNode['tone']): { stroke: string; label: string } {
  if (tone === 'accent') {
    return { stroke: 'var(--accent-sand)', label: 'var(--accent-sand)' };
  }
  if (tone === 'verified') {
    return { stroke: 'var(--status-verified)', label: 'var(--status-verified)' };
  }
  return { stroke: 'var(--border-interactive)', label: 'var(--text-muted)' };
}

export function HeroSystemPreview() {
  const [modeId, setModeId] = useState<PreviewModeId>('system');
  const activeMode = PREVIEW_MODES.find((m) => m.id === modeId) ?? PREVIEW_MODES[0]!;
  const nodeById = Object.fromEntries(activeMode.nodes.map((n) => [n.id, n]));

  return (
    <SpotlightSurface tilt className="rounded-[var(--radius-md)]">
      <div
        className="surface-panel relative overflow-hidden bg-[var(--bg-surface)]/92 p-4 backdrop-blur-md sm:p-5"
        aria-label="Интерактивная модель подхода к созданию продуктов"
      >
      {/* Header strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 rounded-full bg-[var(--accent-sand)]"
          />
          <span className="type-mono-tag text-[11px] text-[var(--accent-sand)]">
            LIVE SYSTEM · PREVIEW MODEL
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Стадии модели">
          {PREVIEW_MODES.map((mode) => {
            const isActive = mode.id === activeMode.id;
            return (
              <button
                key={mode.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setModeId(mode.id)}
                className={[
                  'inline-flex min-h-[36px] items-center gap-1.5 rounded-[var(--radius-sm)] border px-2.5 py-1 text-xs font-medium transition-colors',
                  isActive
                    ? 'border-[var(--accent-sand)] bg-[var(--accent-sand)] text-[var(--accent-cta-text)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--accent-sand)]',
                ].join(' ')}
              >
                <span className="type-mono-tag text-[10px]">{mode.code}</span>
                <span>{mode.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tactile Architectural Mini-Canvas */}
      <div className="mt-3 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2">
        <svg
          viewBox="0 0 590 206"
          className="h-auto w-full"
          aria-hidden="true"
        >
          <defs>
            <marker
              id="hero-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="5"
              markerHeight="5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="var(--arrow-fill)" />
            </marker>
          </defs>

          {/* Architectural hairline crosshairs */}
          <line x1="202" y1="16" x2="202" y2="190" stroke="var(--border-subtle)" strokeDasharray="2 5" strokeOpacity="0.6" />
          <line x1="396" y1="16" x2="396" y2="190" stroke="var(--border-subtle)" strokeDasharray="2 5" strokeOpacity="0.6" />

          {activeMode.edges.map((edge) => {
            const src = nodeById[edge.from];
            const dst = nodeById[edge.to];
            if (!src || !dst) return null;
            const x1 = src.x + src.w;
            const y1 = src.y + 28;
            const x2 = dst.x - 2;
            const y2 = dst.y + 28;
            const dx = Math.max(16, (x2 - x1) * 0.45);
            return (
              <path
                key={`${edge.from}-${edge.to}`}
                d={`M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`}
                fill="none"
                stroke={edge.dashed ? 'var(--accent-sand)' : 'var(--graph-edge-default)'}
                strokeWidth="1.6"
                strokeDasharray={edge.dashed ? '4 4' : undefined}
                markerEnd="url(#hero-arrow)"
              />
            );
          })}

          {activeMode.nodes.map((node) => {
            const c = toneColor(node.tone);
            return (
              <g key={node.id} className="t-scene-enter">
                <rect
                  x={node.x}
                  y={node.y}
                  width={node.w}
                  height={56}
                  rx={6}
                  fill="var(--graph-node-bg)"
                  stroke={c.stroke}
                  strokeWidth={node.tone === 'default' ? 1.2 : 1.65}
                />
                <circle cx={node.x + 12} cy={node.y + 17} r={3} fill={c.stroke} />
                <text
                  x={node.x + 20}
                  y={node.y + 20}
                  fill={c.label}
                  fontSize="9.5"
                  fontFamily="IBM Plex Mono, monospace"
                  letterSpacing="0.06em"
                >
                  {node.tag}
                </text>
                <text
                  x={node.x + 12}
                  y={node.y + 41}
                  fill="var(--text-primary)"
                  fontSize="12.5"
                  fontWeight="600"
                  fontFamily="Manrope, sans-serif"
                >
                  {node.title}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Caption strip + restrained architectural glass pills */}
      <div className="mt-3 flex flex-col gap-3 border-t border-[var(--border-subtle)] pt-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
          {activeMode.caption}
        </p>
        <div className="flex shrink-0 flex-wrap gap-1.5" aria-hidden="true">
          <span className="type-mono-tag rounded-[var(--radius-xs)] border border-[var(--border-subtle)] bg-[var(--glass-chip-bg)] px-2 py-0.5 text-[10px] text-[var(--text-primary)] backdrop-blur-xs">
            81 сценарий
          </span>
          <span className="type-mono-tag rounded-[var(--radius-xs)] border border-[var(--border-subtle)] bg-[var(--glass-chip-bg)] px-2 py-0.5 text-[10px] text-[var(--accent-sand)] backdrop-blur-xs">
            Release Gate
          </span>
        </div>
      </div>
      </div>
    </SpotlightSurface>
  );
}
