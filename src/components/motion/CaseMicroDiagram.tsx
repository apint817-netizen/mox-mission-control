interface CaseMicroDiagramProps {
  profileId: string;
  compact?: boolean;
}

export function CaseMicroDiagram({ profileId, compact = false }: CaseMicroDiagramProps) {
  const normalized =
    profileId === 'operations' || profileId === 'ev_pvz'
      ? 'pvz'
      : profileId === 'scale' || profileId === 'ev_dym'
        ? 'dym'
        : profileId === 'intelligence' || profileId === 'ev_our_finance'
          ? 'finance'
          : profileId === 'ev_hotel'
            ? 'hotel'
            : 'mox';

  const heightClass = compact ? 'h-16' : 'h-24';

  return (
    <div
      className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2.5"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 320 68"
        className={`w-full ${heightClass}`}
        role="presentation"
      >
        {normalized === 'pvz' && (
          <>
            <rect x="6" y="16" width="84" height="36" rx="4" fill="var(--graph-node-bg)" stroke="var(--border-interactive)" strokeWidth="1.2" />
            <text x="14" y="31" fontSize="7.5" fontFamily="IBM Plex Mono, monospace" fill="var(--text-muted)">СМЕНЫ</text>
            <text x="14" y="44" fontSize="10" fontWeight="600" fontFamily="Manrope, sans-serif" fill="var(--text-primary)">Учёт</text>

            <path d="M 90 34 L 114 34" stroke="var(--accent-sand)" strokeWidth="1.5" />
            <rect x="114" y="12" width="94" height="44" rx="4" fill="var(--graph-node-selected)" stroke="var(--accent-sand)" strokeWidth="1.4" />
            <text x="122" y="29" fontSize="7.5" fontFamily="IBM Plex Mono, monospace" fill="var(--accent-sand)">ИНВАРИАНТ</text>
            <text x="122" y="43" fontSize="9.5" fontWeight="600" fontFamily="Manrope, sans-serif" fill="var(--text-primary)">Тариф-снимок</text>

            <path d="M 208 34 L 230 34" stroke="var(--status-verified)" strokeWidth="1.5" />
            <rect x="230" y="16" width="84" height="36" rx="4" fill="var(--graph-node-bg)" stroke="var(--status-verified)" strokeWidth="1.3" />
            <text x="238" y="31" fontSize="7.5" fontFamily="IBM Plex Mono, monospace" fill="var(--status-verified)">РЕЕСТР</text>
            <text x="238" y="44" fontSize="10" fontWeight="600" fontFamily="Manrope, sans-serif" fill="var(--text-primary)">Выплаты</text>
          </>
        )}

        {normalized === 'dym' && (
          <>
            <rect x="6" y="16" width="90" height="36" rx="4" fill="var(--graph-node-selected)" stroke="var(--accent-sand)" strokeWidth="1.4" />
            <text x="14" y="31" fontSize="7.5" fontFamily="IBM Plex Mono, monospace" fill="var(--accent-sand)">УПРАВЛЕНИЕ</text>
            <text x="14" y="44" fontSize="9.5" fontWeight="600" fontFamily="Manrope, sans-serif" fill="var(--text-primary)">9 точек сети</text>

            <path d="M 96 27 L 126 17" stroke="var(--graph-edge-default)" strokeWidth="1.4" />
            <path d="M 96 41 L 126 51" stroke="var(--graph-edge-default)" strokeWidth="1.4" strokeDasharray="3 3" />

            <rect x="126" y="5" width="92" height="24" rx="4" fill="var(--graph-node-bg)" stroke="var(--border-interactive)" strokeWidth="1.2" />
            <text x="134" y="20" fontSize="9" fontWeight="600" fontFamily="Manrope, sans-serif" fill="var(--text-primary)">17 продавцов · POS</text>

            <rect x="126" y="39" width="92" height="24" rx="4" fill="var(--graph-node-bg)" stroke="var(--border-interactive)" strokeWidth="1.2" />
            <text x="134" y="54" fontSize="9" fontWeight="600" fontFamily="Manrope, sans-serif" fill="var(--text-primary)">Клиенты · Бонусы</text>

            <path d="M 218 17 L 242 29" stroke="var(--status-verified)" strokeWidth="1.4" />
            <path d="M 218 51 L 242 39" stroke="var(--status-verified)" strokeWidth="1.4" />

            <rect x="242" y="16" width="72" height="36" rx="4" fill="var(--graph-node-bg)" stroke="var(--status-verified)" strokeWidth="1.3" />
            <text x="250" y="31" fontSize="7.5" fontFamily="IBM Plex Mono, monospace" fill="var(--status-verified)">ПРАВА</text>
            <text x="250" y="44" fontSize="9.5" fontWeight="600" fontFamily="Manrope, sans-serif" fill="var(--text-primary)">Изоляция</text>
          </>
        )}

        {normalized === 'finance' && (
          <>
            <rect x="6" y="16" width="84" height="36" rx="4" fill="var(--graph-node-bg)" stroke="var(--border-interactive)" strokeWidth="1.2" />
            <text x="14" y="31" fontSize="7.5" fontFamily="IBM Plex Mono, monospace" fill="var(--text-muted)">AI GEMINI</text>
            <text x="14" y="44" fontSize="9.5" fontWeight="600" fontFamily="Manrope, sans-serif" fill="var(--text-primary)">Черновик</text>

            <path d="M 90 27 L 116 17" stroke="var(--status-verified)" strokeWidth="1.5" />
            <path d="M 90 41 L 116 51" stroke="var(--status-warning)" strokeWidth="1.4" strokeDasharray="3 3" />

            <rect x="116" y="5" width="102" height="24" rx="4" fill="var(--graph-node-selected)" stroke="var(--status-verified)" strokeWidth="1.3" />
            <text x="124" y="20" fontSize="8.8" fontWeight="600" fontFamily="Manrope, sans-serif" fill="var(--text-primary)">Confirm → 1 запись</text>

            <rect x="116" y="39" width="102" height="24" rx="4" fill="var(--graph-node-bg)" stroke="var(--status-warning)" strokeWidth="1.2" />
            <text x="124" y="54" fontSize="8.8" fontWeight="600" fontFamily="Manrope, sans-serif" fill="var(--text-primary)">Cancel → 0 в БД</text>

            <path d="M 218 17 L 240 34" stroke="var(--accent-sand)" strokeWidth="1.4" />
            <rect x="240" y="16" width="74" height="36" rx="4" fill="var(--graph-node-bg)" stroke="var(--accent-sand)" strokeWidth="1.3" />
            <text x="248" y="31" fontSize="7.5" fontFamily="IBM Plex Mono, monospace" fill="var(--accent-sand)">ЗАЩИТА</text>
            <text x="248" y="44" fontSize="9.5" fontWeight="600" fontFamily="Manrope, sans-serif" fill="var(--text-primary)">Без дубля</text>
          </>
        )}

        {normalized === 'hotel' && (
          <>
            <rect x="6" y="16" width="94" height="36" rx="4" fill="var(--graph-node-bg)" stroke="var(--status-warning)" strokeWidth="1.2" strokeDasharray="4 3" />
            <text x="14" y="31" fontSize="7.5" fontFamily="IBM Plex Mono, monospace" fill="var(--status-warning)">DEV STAGE</text>
            <text x="14" y="44" fontSize="9.5" fontWeight="600" fontFamily="Manrope, sans-serif" fill="var(--text-primary)">Миграция</text>

            <path d="M 100 34 L 128 34" stroke="var(--status-warning)" strokeWidth="1.4" strokeDasharray="4 3" />
            <rect x="128" y="16" width="186" height="36" rx="4" fill="var(--graph-node-bg)" stroke="var(--border-interactive)" strokeWidth="1.2" />
            <text x="138" y="31" fontSize="7.5" fontFamily="IBM Plex Mono, monospace" fill="var(--status-warning)">ZERO-FAKE ГРАНИЦА</text>
            <text x="138" y="44" fontSize="9.5" fontWeight="600" fontFamily="Manrope, sans-serif" fill="var(--text-secondary)">Честный статус: не подтверждён</text>
          </>
        )}

        {normalized === 'mox' && (
          <>
            <rect x="6" y="16" width="76" height="36" rx="4" fill="var(--graph-node-bg)" stroke="var(--border-interactive)" strokeWidth="1.2" />
            <text x="14" y="31" fontSize="7.5" fontFamily="IBM Plex Mono, monospace" fill="var(--text-muted)">PO + SPECS</text>
            <text x="14" y="44" fontSize="9.5" fontWeight="600" fontFamily="Manrope, sans-serif" fill="var(--text-primary)">Задача</text>

            <path d="M 82 34 L 106 34" stroke="var(--accent-sand)" strokeWidth="1.4" />
            <rect x="106" y="16" width="102" height="36" rx="4" fill="var(--graph-node-selected)" stroke="var(--accent-sand)" strokeWidth="1.4" />
            <text x="114" y="31" fontSize="7.5" fontFamily="IBM Plex Mono, monospace" fill="var(--accent-sand)">PURE TS ENGINE</text>
            <text x="114" y="44" fontSize="9.5" fontWeight="600" fontFamily="Manrope, sans-serif" fill="var(--text-primary)">81 сценарий</text>

            <path d="M 208 34 L 232 34" stroke="var(--status-verified)" strokeWidth="1.4" />
            <rect x="232" y="16" width="82" height="36" rx="4" fill="var(--graph-node-bg)" stroke="var(--status-verified)" strokeWidth="1.3" />
            <text x="240" y="31" fontSize="7.5" fontFamily="IBM Plex Mono, monospace" fill="var(--status-verified)">QA + AXE</text>
            <text x="240" y="44" fontSize="9.5" fontWeight="600" fontFamily="Manrope, sans-serif" fill="var(--text-primary)">Playwright</text>
          </>
        )}
      </svg>
    </div>
  );
}
