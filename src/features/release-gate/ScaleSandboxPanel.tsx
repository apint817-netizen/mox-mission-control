import { RotateCcw, ShieldAlert, ShieldCheck } from 'lucide-react';
import type { EngineAction } from '../../engine/reducer';
import type { ScaleSandboxState } from '../../engine/types';

const ROLES: Array<{ id: ScaleSandboxState['activeRole']; label: string }> = [
  { id: 'seller', label: 'Продавец' },
  { id: 'manager', label: 'Управляющий' },
  { id: 'client', label: 'Клиент' },
];

const STORES: Array<{ id: ScaleSandboxState['activeStore']; label: string }> = [
  { id: 'store_01', label: 'Точка №1' },
  { id: 'store_02', label: 'Точка №2' },
];

export function ScaleSandboxPanel({
  sandbox,
  fixedRiskIds,
  dispatch,
}: {
  sandbox: ScaleSandboxState;
  fixedRiskIds: string[];
  dispatch: (action: EngineAction) => void;
}) {
  const guardsCount = ['scale_cross_store', 'scale_role_boundary', 'scale_double_bonus'].filter((id) =>
    fixedRiskIds.includes(id),
  ).length;
  const isDefectMsg = sandbox.lastActionLog.startsWith('ДЕФЕКТ');
  const isProtectedMsg = sandbox.lastActionLog.startsWith('ЗАЩИТА СРАБОТАЛА');

  return (
    <section
      aria-label="Интерактивная песочница: изоляция точек и прав ролей"
      className="surface-panel-raised p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
        <div>
          <p className="type-mono-tag text-[var(--accent-sand)]">
            RELEASE GATE · ПЕСОЧНИЦА МАСШТАБА (SIMULATED)
          </p>
          <h2 className="mt-1 text-base font-semibold text-[var(--text-primary)]">
            Границы ролей, 9 точек и защита от двойного бонуса
          </h2>
        </div>
        <span className="type-mono-tag rounded-[var(--radius-xs)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] text-[var(--accent-sand)]">
          ЗАЩИТ ВКЛЮЧЕНО: {guardsCount}/3
        </span>
      </div>

      {/* Role & Store Switchers */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <p className="type-mono-tag mb-1.5 text-[11px] text-[var(--text-muted)]">АКТИВНАЯ РОЛЬ</p>
          <div className="flex flex-wrap gap-1.5">
            {ROLES.map((role) => (
              <button
                key={role.id}
                type="button"
                aria-pressed={sandbox.activeRole === role.id}
                onClick={() =>
                  dispatch({ type: 'SCALE_SANDBOX', action: { type: 'SET_ROLE', role: role.id } })
                }
                className={[
                  'min-h-[44px] rounded-[var(--radius-sm)] border px-3 py-1.5 text-xs font-medium transition-colors',
                  sandbox.activeRole === role.id
                    ? 'border-[var(--accent-sand)] bg-[var(--accent-sand-tint)] text-[var(--accent-sand)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-interactive)]',
                ].join(' ')}
              >
                {role.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="type-mono-tag mb-1.5 text-[11px] text-[var(--text-muted)]">ТОРГОВАЯ ТОЧКА</p>
          <div className="flex flex-wrap gap-1.5">
            {STORES.map((store) => (
              <button
                key={store.id}
                type="button"
                aria-pressed={sandbox.activeStore === store.id}
                onClick={() =>
                  dispatch({
                    type: 'SCALE_SANDBOX',
                    action: { type: 'SET_STORE', store: store.id },
                  })
                }
                className={[
                  'min-h-[44px] rounded-[var(--radius-sm)] border px-3 py-1.5 text-xs font-medium transition-colors',
                  sandbox.activeStore === store.id
                    ? 'border-[var(--accent-sand)] bg-[var(--accent-sand-tint)] text-[var(--accent-sand)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-interactive)]',
                ].join(' ')}
              >
                {store.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Scenario Actions */}
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() =>
            dispatch({ type: 'SCALE_SANDBOX', action: { type: 'ALLOWED_SELLER_SALE' } })
          }
          className="inline-flex min-h-[44px] items-center rounded-[var(--radius-sm)] border border-[var(--border-interactive)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-sand)]"
        >
          Оформить штатную продажу
        </button>
        <button
          type="button"
          onClick={() =>
            dispatch({ type: 'SCALE_SANDBOX', action: { type: 'ATTEMPT_CROSS_STORE_READ' } })
          }
          className="inline-flex min-h-[44px] items-center rounded-[var(--radius-sm)] border border-[var(--accent-sand)] bg-[var(--accent-sand-tint)] px-3 py-2 text-xs font-semibold text-[var(--accent-sand)] hover:bg-[var(--accent-sand)] hover:text-[var(--accent-cta-text)]"
        >
          Запросить чужую точку
        </button>
        <button
          type="button"
          onClick={() =>
            dispatch({ type: 'SCALE_SANDBOX', action: { type: 'ATTEMPT_MANAGER_OVERRIDE' } })
          }
          className="inline-flex min-h-[44px] items-center rounded-[var(--radius-sm)] border border-[var(--accent-sand)] bg-[var(--accent-sand-tint)] px-3 py-2 text-xs font-semibold text-[var(--accent-sand)] hover:bg-[var(--accent-sand)] hover:text-[var(--accent-cta-text)]"
        >
          Попытка прав управляющего
        </button>
        <button
          type="button"
          onClick={() =>
            dispatch({ type: 'SCALE_SANDBOX', action: { type: 'ATTEMPT_DOUBLE_BONUS' } })
          }
          className="inline-flex min-h-[44px] items-center rounded-[var(--radius-sm)] border border-[var(--border-interactive)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-sand)]"
        >
          Проверить двойной бонус по чеку
        </button>
        <button
          type="button"
          onClick={() => dispatch({ type: 'SCALE_SANDBOX', action: { type: 'RESET_SANDBOX' } })}
          className="inline-flex min-h-[44px] items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] px-3 py-2 text-xs text-[var(--text-muted)] hover:border-[var(--border-interactive)] hover:text-[var(--text-primary)]"
        >
          <RotateCcw size={13} aria-hidden="true" />
          <span>Сбросить</span>
        </button>
      </div>

      {/* Output Log */}
      <div
        aria-live="polite"
        className={[
          'mt-4 flex items-start gap-2 rounded-[var(--radius-sm)] border px-3 py-2.5 text-xs leading-relaxed',
          isDefectMsg
            ? 'border-[var(--status-critical)] bg-[var(--status-critical-tint)] text-[var(--status-critical)]'
            : isProtectedMsg
              ? 'border-[var(--status-verified)] bg-[var(--status-verified-tint)] text-[var(--status-verified)]'
              : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]',
        ].join(' ')}
      >
        {isDefectMsg ? (
          <ShieldAlert size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
        ) : (
          <ShieldCheck size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
        )}
        <div>
          <p>{sandbox.lastActionLog}</p>
          {sandbox.doubleBonusTested && (
            <p className="type-mono-tag mt-1 text-[11px]">
              Начислений по тестовому чеку: {sandbox.loyaltyBonusCount}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
