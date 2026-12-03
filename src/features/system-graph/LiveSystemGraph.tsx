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

const STATUS_META: Record<GraphNodeStatus, { label: string; stroke: string; text: string }> = {
  active: {
    label: 'Активен',
    stroke: 'var(--border-interactive)',
    text: 'var(--text-primary)',
  },
  unverified: {
    label: 'Ожидает проверки',
    stroke: 'var(--status-warning)',
    text: 'var(--status-warning)',
  },
  warning: {
    label: 'Требует перепроверки',
    stroke: 'var(--accent-sand)',
    text: 'var(--accent-sand)',
  },
  blocked: {
    label: 'Обнаружен дефект',
    stroke: 'var(--status-critical)',
    text: 'var(--status-critical)',
  },
  verified: {
    label: 'Подтверждён',
    stroke: 'var(--status-verified)',
    text: 'var(--status-verified)',
  },
};

function computeLayout(snapshot: GraphSnapshot): {
  positioned: PositionedNode[];
  nodeMap: Record<string, PositionedNode>;
  colOfNode: Record<string, number>;
  viewHeight: number;
} {
  const col0Nodes = snapshot.nodes.filter((n) => n.kind === 'actor' || n.kind === 'agent');
  const col1Nodes = snapshot.nodes.filter((n) => n.kind === 'process' || n.kind === 'module');
  const col2Nodes = snapshot.nodes.filter((n) => n.kind === 'data' || n.kind === 'control');
  const col3Nodes = snapshot.nodes.filter((n) => n.kind === 'risk');

  const columns: Array<{ nodes: GraphNode[]; x: number; w: number }> = [
    { nodes: col0Nodes, x: 18, w: 170 },
    { nodes: col1Nodes, x: 224, w: 184 },
    { nodes: col2Nodes, x: 444, w: 176 },
    { nodes: col3Nodes, x: 656, w: 196 },
  ];

  const maxRows = Math.max(
    col0Nodes.length,
    col1Nodes.length,
    col2Nodes.length,
    col3Nodes.length,
    2,
  );
  const nodeHeight = 64;
  const rowStep = 82;
  const viewHeight = Math.max(280, maxRows * rowStep + 36);

  const positioned: PositionedNode[] = [];
  const nodeMap: Record<string, PositionedNode> = {};
  const colOfNode: Record<string, number> = {};

  columns.forEach((col, colIdx) => {
    const count = col.nodes.length;
    if (count === 0) return;
    const totalHeight = (count - 1) * rowStep + nodeHeight;
    const startY = Math.max(18, (viewHeight - totalHeight) / 2);

    col.nodes.forEach((node, idx) => {
      const item: PositionedNode = {
        ...node,
        x: col.x,
        y: startY + idx * rowStep,
        width: col.w,
        height: nodeHeight,
      };
      positioned.push(item);
      nodeMap[item.id] = item;
      colOfNode[item.id] = colIdx;
    });
  });

  return { positioned, nodeMap, colOfNode, viewHeight };
}

function wrapLabelLines(text: string, maxCharsPerLine: number): [string, string?] {
  if (text.length <= maxCharsPerLine) return [text];
  const words = text.split(/\s+/);
  let line1 = '';
  let i = 0;
  for (; i < words.length; i++) {
    const word = words[i] ?? '';
    const candidate = line1 ? `${line1} ${word}` : word;
    if (candidate.length <= maxCharsPerLine) {
      line1 = candidate;
    } else {
      break;
    }
  }
  if (!line1 && words[0]) {
    line1 = words[0].slice(0, maxCharsPerLine - 1) + '…';
    i = 1;
  }
  const rest = words.slice(i).join(' ');
  if (!rest) return [line1];
  const line2 =
    rest.length <= maxCharsPerLine ? rest : `${rest.slice(0, maxCharsPerLine - 1)}…`;
  return [line1, line2];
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
  const { positioned, nodeMap, colOfNode, viewHeight } = useMemo(
    () => computeLayout(snapshot),
    [snapshot],
  );
  const markerId = useId();

  return (
    <svg
      viewBox={`0 0 870 ${viewHeight}`}
      className={compact ? 'h-[176px] w-full' : 'h-auto w-full'}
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
          id={markerId}
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="5.5"
          markerHeight="5.5"
          orient="auto-start-reverse"
        >
          <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="var(--arrow-fill)" />
        </marker>
      </defs>

      {/* Subtle column guide hairlines */}
      {[206, 426, 638].map((lineX) => (
        <line
          key={lineX}
          x1={lineX}
          y1={12}
          x2={lineX}
          y2={viewHeight - 12}
          stroke="var(--border-subtle)"
          strokeOpacity={0.5}
          strokeDasharray="2 6"
        />
      ))}

      {/* Edges routed strictly between columns or cleanly along a side gutter */}
      {snapshot.edges.map((edge) => {
        const src = nodeMap[edge.sourceId];
        const dst = nodeMap[edge.targetId];
        if (!src || !dst) return null;

        const srcCol = colOfNode[src.id] ?? 0;
        const dstCol = colOfNode[dst.id] ?? 0;
        const isHighlighted =
          selectedNodeId === edge.sourceId || selectedNodeId === edge.targetId;
        const isDashed = edge.kind === 'verification' || edge.kind === 'permission';

        let pathD: string;
        if (srcCol === dstCol) {
          // Same-column link routed vertically center-to-center in the tight gap between stacked rows
          const cx = src.x + src.width / 2;
          const goingDown = dst.y > src.y;
          const yStart = goingDown ? src.y + src.height : src.y;
          const yEnd = goingDown ? dst.y - 2 : dst.y + dst.height + 2;
          pathD = `M ${cx} ${yStart} L ${cx} ${yEnd}`;
        } else if (srcCol < dstCol) {
          const x1 = src.x + src.width;
          const y1 = src.y + src.height / 2;
          const x2 = dst.x - 2;
          const y2 = dst.y + dst.height / 2;
          const dx = Math.max(18, (x2 - x1) * 0.48);
          pathD = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
        } else {
          // Fallback backward hop along bottom margin rather than cutting through cards
          const x1 = src.x + src.width / 2;
          const y1 = src.y + src.height;
          const x2 = dst.x + dst.width / 2;
          const y2 = dst.y + dst.height;
          const laneY = Math.max(y1, y2) + 18;
          pathD = `M ${x1} ${y1} C ${x1} ${laneY}, ${x2} ${laneY}, ${x2} ${y2}`;
        }

        return (
          <path
            key={edge.id}
            d={pathD}
            fill="none"
            stroke={
              isHighlighted
                ? 'var(--accent-sand)'
                : edge.kind === 'verification'
                  ? 'var(--status-warning)'
                  : 'var(--graph-edge-default)'
            }
            strokeOpacity={isHighlighted ? 1 : edge.kind === 'verification' ? 0.65 : 0.85}
            strokeWidth={isHighlighted ? 2 : edge.kind === 'data_flow' ? 1.75 : 1.35}
            strokeDasharray={isDashed ? '4 4' : undefined}
            markerEnd={`url(#${markerId})`}
          />
        );
      })}

      {/* Nodes */}
      {positioned.map((node) => {
        const meta = STATUS_META[node.status];
        const isSelected = selectedNodeId === node.id;
        const maxChars = node.width >= 190 ? 23 : 20;
        const [line1, line2] = wrapLabelLines(node.label, maxChars);

        return (
          <g key={node.id}>
            <rect
              x={node.x}
              y={node.y}
              width={node.width}
              height={node.height}
              rx={7}
              fill={isSelected ? 'var(--graph-node-selected)' : 'var(--graph-node-bg)'}
              stroke={isSelected ? 'var(--accent-sand)' : meta.stroke}
              strokeWidth={isSelected ? 2 : 1.25}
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
            {/* Status tint header strip */}
            <circle
              aria-hidden="true"
              pointerEvents="none"
              cx={node.x + 12}
              cy={node.y + 15}
              r={3}
              fill={meta.stroke}
            />
            <text
              aria-hidden="true"
              pointerEvents="none"
              x={node.x + 20}
              y={node.y + 18}
              fill={meta.text}
              fontSize="9.5"
              fontFamily="IBM Plex Mono, monospace"
              letterSpacing="0.06em"
            >
              {KIND_LABELS[node.kind].toUpperCase()}
            </text>
            <text
              aria-hidden="true"
              pointerEvents="none"
              x={node.x + 11}
              y={line2 ? node.y + 36 : node.y + 42}
              fill="var(--text-primary)"
              fontSize="12"
              fontWeight="600"
              fontFamily="Manrope, sans-serif"
            >
              {line1}
            </text>
            {line2 && (
              <text
                aria-hidden="true"
                pointerEvents="none"
                x={node.x + 11}
                y={node.y + 52}
                fill="var(--text-secondary)"
                fontSize="11.5"
                fontWeight="500"
                fontFamily="Manrope, sans-serif"
              >
                {line2}
              </text>
            )}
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
