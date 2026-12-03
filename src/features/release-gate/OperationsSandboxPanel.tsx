import { AlertTriangle, CheckCircle2, Plus, RotateCcw } from 'lucide-react';
import type { EngineAction } from '../../engine/reducer';
import type { OperationsSandboxState } from '../../engine/types';

export function OperationsSandboxPanel({
  sandbox,
  fixedRiskIds,
  dispatch,
}: {
  sandbox: OperationsSandboxState;
  fixedRiskIds: string[];
  dispatch: (action: EngineAction) => void;
}) {
  const uniqueGuardActive = fixedRiskIds.includes('ops_duplicate_shift');
  const isDefectMsg =
    sandbox.lastActionLog.startsWith('ДЕФЕКТ') ||
    sandbox.lastActionLog.startsWith('Зафиксировано') ||
    sandbox.lastActionLog.startsWith('Обнаружен') ||
    sandbox.lastActionLog.startsWith('Выявлено') ||
    sandbox.lastActionLog.startsWith('Нарушение');
  const isPassMsg =
    sandbox.lastActionLog.startsWith('Проверка') ||
    sandbox.lastActionLog.startsWith('Повторная смена') ||
    sandbox.lastActionLog.startsWith('Блокировка дубля');

  return (
    <section
      aria-label="Интерактивная песочница: реестр смен"
      className="surface-panel-raised p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
        <div>
          <p className="type-mono-tag text-[var(--accent-sand)]">
            RELEASE GATE · ПЕСОЧНИЦА ОПЕРАЦИЙ (SIMULATED)
          </p>
          <h2 className="mt-1 text-base font-semibold text-[var(--text-primary)]">
            Идемпотентность закрытия смены и начислений
          </h2>
        </div>
        <span
          className={[
            'type-mono-tag rounded-[var(--radius-xs)] px-2.5 py-1 text-[11px]',
            uniqueGuardActive
              ? 'bg-[var(--status-verified-tint)] text-[var(--status-verified)]'
              : 'bg-[var(--status-warning-tint)] text-[var(--status-warning)]',
          ].join(' ')}
        >
          {uniqueGuardActive ? 'UNIQUE GUARD: ВКЛ' : 'UNIQUE GUARD: ВЫКЛ'}
        </span>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-[var(--text-muted)]">
        Смоделированный тест: попробуйте закрыть смену и отправить повторное закрытие. Без ключа уникальности система создаст дубликат начисления.
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() =>
            dispatch({
              type: 'OPERATIONS_SANDBOX',
              action: { type: 'ADD_SHIFT', employee: 'Алина К.', date: '2026-12-02', rate: 2800 },
            })
          }
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-interactive)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-sand)]"
        >
          <Plus size={14} aria-hidden="true" />
          <span>Закрыть смену (Алина К.)</span>
        </button>

        <button
          type="button"
          onClick={() =>
            dispatch({
              type: 'OPERATIONS_SANDBOX',
              action: { type: 'ATTEMPT_DUPLICATE_SHIFT' },
            })
          }
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--accent-sand)] bg-[var(--accent-sand-tint)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-sand)] hover:bg-[var(--accent-sand)] hover:text-[var(--accent-cta-text)]"
        >
          <span>Повторить закрытие смены</span>
        </button>

        <button
          type="button"
          onClick={() => dispatch({ type: 'OPERATIONS_SANDBOX', action: { type: 'RESET_SANDBOX' } })}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] px-3 py-2 text-xs text-[var(--text-muted)] hover:border-[var(--border-interactive)] hover:text-[var(--text-primary)]"
        >
          <RotateCcw size={13} aria-hidden="true" />
          <span>Сбросить</span>
        </button>
      </div>

      {/* Live Action Log */}
      <div
        aria-live="polite"
        className={[
          'mt-4 flex items-start gap-2 rounded-[var(--radius-sm)] border px-3 py-2.5 text-xs leading-relaxed',
          isDefectMsg
            ? 'border-[var(--status-critical)] bg-[var(--status-critical-tint)] text-[var(--status-critical)]'
            : isPassMsg
              ? 'border-[var(--status-verified)] bg-[var(--status-verified-tint)] text-[var(--status-verified)]'
              : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]',
        ].join(' ')}
      >
        {isDefectMsg ? (
          <AlertTriangle size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
        ) : (
          <CheckCircle2 size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
        )}
        <span>{sandbox.lastActionLog}</span>
      </div>

      {/* Ledger Preview */}
      <div className="mt-3 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
        <div className="flex items-center justify-between text-xs">
          <span className="type-mono-tag text-[11px] text-[var(--text-muted)]">
            РЕЕСТР СМЕН (DEMO STATE)
          </span>
          <span className="type-mono-tag text-[11px] text-[var(--text-primary)]">
            Записей: {sandbox.shifts.length}
          </span>
        </div>

        {sandbox.shifts.length === 0 ? (
          <p className="mt-2 text-xs text-[var(--text-muted)]">Записей пока нет.</p>
        ) : (
          <ul className="mt-2 divide-y divide-[var(--border-subtle)] text-xs">
            {sandbox.shifts.map((shift) => (
              <li key={shift.id} className="flex items-center justify-between gap-2 py-1.5">
                <span className="text-[var(--text-primary)]">
                  {shift.employee} · {shift.date}
                </span>
                <span className="type-mono-tag text-[11px] text-[var(--accent-sand)]">
                  {shift.rate} ₽ ({shift.id})
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
