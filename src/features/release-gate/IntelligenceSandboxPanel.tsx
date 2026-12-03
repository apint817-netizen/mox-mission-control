import { AlertTriangle, CheckCircle2, RotateCcw } from 'lucide-react';
import type { EngineAction } from '../../engine/reducer';
import type { DerivedArchitecture, IntelligenceSandboxState } from '../../engine/types';

export function IntelligenceSandboxPanel({
  sandbox,
  architecture,
  fixedRiskIds,
  dispatch,
}: {
  sandbox: IntelligenceSandboxState;
  architecture: DerivedArchitecture;
  fixedRiskIds: string[];
  dispatch: (action: EngineAction) => void;
}) {
  const isDefectMsg = sandbox.lastActionLog.startsWith('ДЕФЕКТ');
  const isProtectedMsg =
    sandbox.lastActionLog.startsWith('ЗАЩИТА СРАБОТАЛА') ||
    sandbox.draftStatus === 'cancelled' ||
    (sandbox.draftStatus === 'confirmed' && sandbox.ledgerEntries.length === 1);

  return (
    <section
      aria-label="Интерактивная песочница: контроль записи AI-операций"
      className="surface-panel-raised p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
        <div>
          <p className="type-mono-tag text-[var(--accent-sand)]">
            RELEASE GATE · TRANSACTION SANDBOX (OUR FINANCE PATTERN)
          </p>
          <h2 className="mt-1 text-base font-semibold text-[var(--text-primary)]">
            Жизненный цикл AI-черновика и защита от ложной записи
          </h2>
        </div>
        <span className="type-mono-tag rounded-[var(--radius-xs)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] text-[var(--accent-sand)]">
          ЗАПИСЕЙ В РЕЕСТРЕ: {sandbox.ledgerEntries.length}
        </span>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-[var(--text-muted)]">
        Проверьте полный цикл: подготовка черновика → отмена без записи в БД → подтверждение с созданием 1 записи → блокировка повторного подтверждения.
        {architecture.deliveryMode === 'auto_rules' &&
          ' Режим авто-правил (сценарная альтернатива, не внедрённая в Our Finance) также позволяет проверить лимит автозаписи.'}
      </p>

      {/* Primary Action Buttons */}
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() =>
            dispatch({ type: 'INTELLIGENCE_SANDBOX', action: { type: 'PREPARE_VALID_DRAFT' } })
          }
          className="inline-flex min-h-[44px] items-center rounded-[var(--radius-sm)] border border-[var(--accent-sand)] bg-[var(--accent-sand-tint)] px-3 py-2 text-xs font-semibold text-[var(--accent-sand)] hover:bg-[var(--accent-sand)] hover:text-[var(--accent-cta-text)]"
        >
          Подготовить черновик (450 ₽ · Продукты)
        </button>

        <button
          type="button"
          onClick={() =>
            dispatch({ type: 'INTELLIGENCE_SANDBOX', action: { type: 'CANCEL_DRAFT' } })
          }
          className="inline-flex min-h-[44px] items-center rounded-[var(--radius-sm)] border border-[var(--border-interactive)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-sand)]"
        >
          Отменить черновик
        </button>

        <button
          type="button"
          onClick={() =>
            dispatch({ type: 'INTELLIGENCE_SANDBOX', action: { type: 'CONFIRM_DRAFT' } })
          }
          className="inline-flex min-h-[44px] items-center rounded-[var(--radius-sm)] border border-[var(--status-verified)] bg-[var(--status-verified-tint)] px-3 py-2 text-xs font-semibold text-[var(--status-verified)] hover:brightness-110"
        >
          Подтвердить операцию
        </button>

        <button
          type="button"
          onClick={() =>
            dispatch({ type: 'INTELLIGENCE_SANDBOX', action: { type: 'REPEAT_CONFIRM' } })
          }
          className="inline-flex min-h-[44px] items-center rounded-[var(--radius-sm)] border border-[var(--border-interactive)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-sand)]"
        >
          Повторить подтверждение
        </button>

        <button
          type="button"
          onClick={() =>
            dispatch({ type: 'INTELLIGENCE_SANDBOX', action: { type: 'PREPARE_INVALID_DRAFT' } })
          }
          className="inline-flex min-h-[44px] items-center rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-secondary)] hover:border-[var(--accent-sand)]"
        >
          Некорректный вывод AI (-500 ₽)
        </button>

        {architecture.deliveryMode === 'auto_rules' && (
          <>
            <button
              type="button"
              onClick={() =>
                dispatch({
                  type: 'INTELLIGENCE_SANDBOX',
                  action: { type: 'TRIGGER_OUT_OF_POLICY_AUTO' },
                })
              }
              className="inline-flex min-h-[44px] items-center rounded-[var(--radius-sm)] border border-[var(--status-warning)] bg-[var(--status-warning-tint)] px-3 py-2 text-xs font-medium text-[var(--status-warning)]"
            >
              Автозапись 45 000 ₽ сверх лимита
            </button>
            <button
              type="button"
              onClick={() =>
                dispatch({
                  type: 'INTELLIGENCE_SANDBOX',
                  action: { type: 'ROLLBACK_LAST_ENTRY' },
                })
              }
              className="inline-flex min-h-[44px] items-center rounded-[var(--radius-sm)] border border-[var(--border-interactive)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-primary)]"
            >
              Откатить авто-запись
            </button>
          </>
        )}

        <button
          type="button"
          onClick={() =>
            dispatch({ type: 'INTELLIGENCE_SANDBOX', action: { type: 'RESET_SANDBOX' } })
          }
          className="inline-flex min-h-[44px] items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] px-3 py-2 text-xs text-[var(--text-muted)] hover:border-[var(--border-interactive)] hover:text-[var(--text-primary)]"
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
            : isProtectedMsg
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

      {/* Draft + Ledger State */}
      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs">
          <p className="type-mono-tag text-[11px] text-[var(--text-muted)]">СОСТОЯНИЕ ЧЕРНОВИКА</p>
          <p className="mt-1 font-semibold text-[var(--text-primary)]">
            Статус: {sandbox.draftStatus}
          </p>
          {sandbox.draftPayload ? (
            <p className="mt-1 text-[var(--text-secondary)]">
              {sandbox.draftPayload.amount} ₽ · {sandbox.draftPayload.category || 'Без категории'} ·{' '}
              {sandbox.draftPayload.date}
            </p>
          ) : (
            <p className="mt-1 text-[var(--text-muted)]">Активный черновик отсутствует.</p>
          )}
          <p className="mt-1.5 text-[11px] text-[var(--text-muted)]">
            Защитных механизмов включено: {fixedRiskIds.length}
          </p>
        </div>

        <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs">
          <p className="type-mono-tag text-[11px] text-[var(--text-muted)]">
            ДЕМО-РЕЕСТР ОПЕРАЦИЙ ({sandbox.ledgerEntries.length})
          </p>
          {sandbox.ledgerEntries.length === 0 ? (
            <p className="mt-1 text-[var(--text-muted)]">Записей в демо-реестре: 0.</p>
          ) : (
            <ul className="mt-1 space-y-1">
              {sandbox.ledgerEntries.map((entry) => (
                <li key={entry.id} className="flex items-center justify-between gap-2">
                  <span className="text-[var(--text-primary)]">
                    {entry.amount} ₽ · {entry.category}
                  </span>
                  <span className="type-mono-tag text-[10px] text-[var(--accent-sand)]">
                    {entry.id}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
