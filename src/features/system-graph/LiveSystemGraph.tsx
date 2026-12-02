import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Maximize2, X } from 'lucide-react';
import type { GraphNode, GraphNodeKind, GraphNodeStatus, GraphSnapshot } from '../../engine/types';

interface PositionedNode extends GraphNode {
  x: number;
  y: number;
  width: number;
  height: number;
}

const KIND_LABELS: Record<GraphNodeKind, string> = {
  actor: 'Актор',
  process: 'Процесс',
  module: 'Модуль',
  data: 'Данные',
  agent: 'AI-контур',
  control: 'Контроль',
  risk: 'Риск',
};

const STATUS_META: Record<GraphNodeStatus, { label: string; stroke: string; fill: string; text: string }> = {
  active: {
    label: 'Активен',
    stroke: '#6c786b',
    fill: '#1d211e',
    text: '#f1ede3',
  },
  unverified: {
    label: 'Ожидает проверки',
    stroke: '#d4ae75',
    fill: 'rgba(212, 174, 117, 0.12)',
    text: '#d4ae75',
  },
  warning: {
    label: 'Требует перепроверки',
    stroke: '#c8b58d',
    fill: 'rgba(200, 181, 141, 0.14)',
    text: '#c8b58d',
  },
  blocked: {
    label: 'Обнаружен дефект',
    stroke: '#e3a096',
    fill: 'rgba(227, 160, 150, 0.16)',
    text: '#e3a096',
  },
  verified: {
    label: 'Подтверждён',
    stroke: '#a3b99a',
    fill: 'rgba(163, 185, 154, 0.15)',
    text: '#a3b99a',
  },
};

function computeLayout(snapshot: GraphSnapshot): {
  positioned: PositionedNode[];
  nodeMap: Record<string, PositionedNode>;
  viewHeight: number;
} {
  const leftNodes = snapshot.nodes.filter((n) => n.kind === 'actor' || n.kind === 'agent');
  const centerNodes = snapshot.nodes.filter(
    (n) => n.kind === 'process' || n.kind === 'module',
  );
  const rightNodes = snapshot.nodes.filter(
    (n) => n.kind === 'data' || n.kind === 'control' || n.kind === 'risk',
  );

  const columns: Array<{ nodes: GraphNode[]; x: number; w: number }> = [
    { nodes: leftNodes, x: 20, w: 170 },
    { nodes: centerNodes, x: 235, w: 190 },
    { nodes: rightNodes, x: 470, w: 190 },
  ];

  const maxRows = Math.max(leftNodes.length, centerNodes.length, rightNodes.length, 2);
  const rowStep = 76;
  const viewHeight = Math.max(260, maxRows * rowStep + 40);

  const positioned: PositionedNode[] = [];
  const nodeMap: Record<string, PositionedNode> = {};

  for (const col of columns) {
    const count = col.nodes.length;
    if (count === 0) continue;
    const totalHeight = (count - 1) * rowStep + 52;
    const startY = Math.max(20, (viewHeight - totalHeight) / 2);

    col.nodes.forEach((node, idx) => {
      const item: PositionedNode = {
        ...node,
        x: col.x,
        y: startY + idx * rowStep,
        width: col.w,
        height: 54,
      };
      positioned.push(item);
      nodeMap[item.id] = item;
    });
  }

  return { positioned, nodeMap, viewHeight };
}

function truncateLabel(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  return `${text.slice(0, maxLen - 1)}…`;
}

function GraphCanvas({
  snapshot,
  selectedNodeId,
  onSelectNode,
  compact = false,
}: {
  snapshot: GraphSnapshot;
  selectedNodeId: string | null;
  onSelectNode: (id: string) => void;
  compact?: boolean;
}) {
  const { positioned, nodeMap, viewHeight } = useMemo(() => computeLayout(snapshot), [snapshot]);

  return (
    <svg
      viewBox={`0 0 680 ${viewHeight}`}
      className={compact ? 'h-[168px] w-full' : 'h-auto w-full'}
      role={compact ? undefined : 'group'}
      aria-hidden={compact ? true : undefined}
      aria-label={
        compact
          ? undefined
          : `Интерактивная схема системы: ${snapshot.nodes.length} узлов и ${snapshot.edges.length} связей`
      }
    >
      <defs>
        <marker
          id="arrow-sand"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 8 5 L 0 9 z" fill="#8d998b" />
        </marker>
      </defs>

      {/* Edges */}
      {snapshot.edges.map((edge) => {
        const src = nodeMap[edge.sourceId];
        const dst = nodeMap[edge.targetId];
        if (!src || !dst) return null;

        const x1 = src.x + src.width;
        const y1 = src.y + src.height / 2;
        const x2 = dst.x;
        const y2 = dst.y + dst.height / 2;
        const dx = Math.max(24, (x2 - x1) * 0.5);
        const isDashed = edge.kind === 'verification' || edge.kind === 'permission';

        return (
          <path
            key={edge.id}
            d={`M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`}
            fill="none"
            stroke={edge.kind === 'verification' ? '#c8b58d' : '#525c51'}
            strokeWidth={edge.kind === 'data_flow' ? 2 : 1.5}
            strokeDasharray={isDashed ? '4 4' : undefined}
            markerEnd="url(#arrow-sand)"
          />
        );
      })}

      {/* Nodes */}
      {positioned.map((node) => {
        const meta = STATUS_META[node.status];
        const isSelected = selectedNodeId === node.id;

        return (
          <g key={node.id}>
            <rect
              x={node.x}
              y={node.y}
              width={node.width}
              height={node.height}
              rx={6}
              fill={isSelected ? '#282d28' : meta.fill}
              stroke={isSelected ? '#e8d8b6' : meta.stroke}
              strokeWidth={isSelected ? 2.25 : 1.35}
              role={compact ? undefined : 'button'}
              tabIndex={compact ? undefined : 0}
              aria-label={
                compact
                  ? undefined
                  : `${KIND_LABELS[node.kind]}: ${node.label}. Статус: ${meta.label}`
              }
              aria-pressed={compact ? undefined : isSelected}
              onClick={compact ? undefined : () => onSelectNode(node.id)}
              onKeyDown={
                compact
                  ? undefined
                  : (e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectNode(node.id);
                      }
                    }
              }
              className={compact ? undefined : 'cursor-pointer focus:outline-none'}
            />
            <text
              aria-hidden="true"
              pointerEvents="none"
              x={node.x + 10}
              y={node.y + 18}
              fill={meta.text}
              fontSize="10"
              fontFamily="IBM Plex Mono, monospace"
              letterSpacing="0.06em"
            >
              {KIND_LABELS[node.kind].toUpperCase()}
            </text>
            <text
              aria-hidden="true"
              pointerEvents="none"
              x={node.x + 10}
              y={node.y + 38}
              fill="#f1ede3"
              fontSize="12.5"
              fontWeight="600"
              fontFamily="Manrope, sans-serif"
            >
              {truncateLabel(node.label, 22)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function LiveSystemGraph({
  snapshot,
  lastChangeSummary,
}: {
  snapshot: GraphSnapshot;
  lastChangeSummary: string;
}) {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(
    () => snapshot.nodes[0]?.id ?? null,
  );
  const [mobileModalOpen, setMobileModalOpen] = useState(false);
  const openModalBtnRef = useRef<HTMLButtonElement | null>(null);
  const closeModalBtnRef = useRef<HTMLButtonElement | null>(null);
  const modalTitleId = useId();

  useEffect(() => {
    if (!mobileModalOpen) return;
    closeModalBtnRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileModalOpen(false);
        openModalBtnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileModalOpen]);

  const selectedNode =
    snapshot.nodes.find((n) => n.id === selectedNodeId) ?? snapshot.nodes[0] ?? null;
  const activeNodeId = selectedNode?.id ?? null;

  return (
    <aside aria-label="Живая схема системы (Business X-Ray)" className="flex flex-col gap-3">
      {/* Header bar */}
      <div className="surface-panel p-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="type-mono-tag text-[var(--accent-sand)]">LIVE SYSTEM · X-RAY</p>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              Узлов: {snapshot.nodes.length} · Связей: {snapshot.edges.length}
            </p>
          </div>
          <button
            ref={openModalBtnRef}
            type="button"
            onClick={() => setMobileModalOpen(true)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-interactive)] bg-[var(--bg-surface-raised)] px-3 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-sand)] lg:hidden"
          >
            <Maximize2 size={14} aria-hidden="true" />
            <span>Раскрыть схему</span>
          </button>
        </div>

        {/* Live change announcement */}
        <p
          aria-live="polite"
          className="mt-3 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs leading-relaxed text-[var(--text-secondary)]"
        >
          {lastChangeSummary}
        </p>

        {/* Desktop interactive SVG */}
        <div className="mt-3 hidden overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2 lg:block">
          <GraphCanvas
            snapshot={snapshot}
            selectedNodeId={activeNodeId}
            onSelectNode={setSelectedNodeId}
          />
        </div>

        {/* Mobile compact SVG preview (non-interactive; open via button above) */}
        <div
          aria-hidden="true"
          className="mt-3 overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2 lg:hidden"
        >
          <GraphCanvas
            snapshot={snapshot}
            selectedNodeId={activeNodeId}
            onSelectNode={() => {}}
            compact
          />
        </div>

        {/* Node Inspector */}
        {selectedNode && (
          <div className="mt-3 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface-raised)] p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="type-mono-tag text-[11px] text-[var(--accent-sand)]">
                ИНСПЕКТОР · {KIND_LABELS[selectedNode.kind]}
              </span>
              <span
                className="type-mono-tag text-[11px]"
                style={{ color: STATUS_META[selectedNode.status].text }}
              >
                {STATUS_META[selectedNode.status].label}
              </span>
            </div>
            <p className="mt-1 text-sm font-semibold text-[var(--text-primary)]">
              {selectedNode.label}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
              {selectedNode.description}
            </p>
          </div>
        )}

        {/* Accessible textual fallback for screen readers */}
        <details className="mt-3 text-xs text-[var(--text-muted)]">
          <summary className="cursor-pointer py-1 font-medium text-[var(--text-secondary)] hover:text-[var(--accent-sand)]">
            Текстовая структура схемы ({snapshot.nodes.length})
          </summary>
          <ul className="mt-2 space-y-1.5 border-t border-[var(--border-subtle)] pt-2">
            {snapshot.nodes.map((node) => (
              <li key={node.id} className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedNodeId(node.id)}
                  className="text-left text-xs text-[var(--text-primary)] underline-offset-2 hover:underline"
                >
                  [{KIND_LABELS[node.kind]}] {node.label}
                </button>
                <span style={{ color: STATUS_META[node.status].text }}>
                  {STATUS_META[node.status].label}
                </span>
              </li>
            ))}
          </ul>
        </details>
      </div>

      {/* Mobile Fullscreen Graph Inspector Modal */}
      {mobileModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={modalTitleId}
          className="fixed inset-0 z-50 flex flex-col bg-[var(--bg-canvas)] p-4 lg:hidden"
        >
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
            <div>
              <p className="type-mono-tag text-[var(--accent-sand)]">LIVE SYSTEM · ИНСПЕКТОР</p>
              <h2 id={modalTitleId} className="text-base font-bold text-[var(--text-primary)]">
                Архитектура и узлы ({snapshot.nodes.length})
              </h2>
            </div>
            <button
              ref={closeModalBtnRef}
              type="button"
              onClick={() => {
                setMobileModalOpen(false);
                openModalBtnRef.current?.focus();
              }}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-interactive)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
              aria-label="Закрыть инспектор схемы"
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>

          <div className="mt-3 flex-1 overflow-y-auto space-y-3">
            <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2">
              <GraphCanvas
                snapshot={snapshot}
                selectedNodeId={activeNodeId}
                onSelectNode={setSelectedNodeId}
              />
            </div>

            {selectedNode && (
              <div className="surface-panel-raised p-4">
                <p className="type-mono-tag text-[11px] text-[var(--accent-sand)]">
                  {KIND_LABELS[selectedNode.kind]} · {STATUS_META[selectedNode.status].label}
                </p>
                <p className="mt-1 text-base font-semibold text-[var(--text-primary)]">
                  {selectedNode.label}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {selectedNode.description}
                </p>
              </div>
            )}

            <div className="surface-panel p-3">
              <p className="type-mono-tag mb-2 text-[11px] text-[var(--text-muted)]">
                ВЫБРАТЬ УЗЕЛ ДЛЯ ИНСПЕКЦИИ
              </p>
              <div className="flex flex-wrap gap-2">
                {snapshot.nodes.map((node) => (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setSelectedNodeId(node.id)}
                    className={[
                      'min-h-[44px] rounded-[var(--radius-sm)] border px-3 py-1.5 text-xs font-medium',
                      activeNodeId === node.id
                        ? 'border-[var(--accent-sand)] bg-[var(--accent-sand-tint)] text-[var(--accent-sand)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface-raised)] text-[var(--text-secondary)]',
                    ].join(' ')}
                  >
                    {node.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
