import { AlertCircle, ArrowRight, CheckCircle2, Play, ShieldAlert, Wrench } from 'lucide-react';
import type { EngineAction } from '../../engine/reducer';
import type {
  DerivedArchitecture,
  MissionDefinition,
  MissionState,
  ReleaseReadiness,
  RiskDefinition,
  RiskStatus,
} from '../../engine/types';
import { OperationsSandboxPanel } from './OperationsSandboxPanel';
import { ScaleSandboxPanel } from './ScaleSandboxPanel';
import { IntelligenceSandboxPanel } from './IntelligenceSandboxPanel';

const RISK_STATUS_BADGE: Record<RiskStatus, { label: string; className: string }> = {
  unverified: {
    label: 'UNVERIFIED',
    className: 'bg-[var(--status-warning-tint)] text-[var(--status-warning)]',
  },
  failed: {
    label: 'FAILED',
    className: 'bg-[var(--status-critical-tint)] text-[var(--status-critical)]',
  },
  fix_applied: {
    label: 'FIX APPLIED · НУЖНА ПЕРЕПРОВЕРКА',
    className: 'bg-[var(--accent-sand-tint)] text-[var(--accent-sand)]',
  },
  verified: {
    label: 'VERIFIED',
    className: 'bg-[var(--status-verified-tint)] text-[var(--status-verified)]',
  },
};

const READINESS_BANNER: Record<
  ReleaseReadiness,
  { title: string; subtitle: string; toneClass: string }
> = {
  unverified: {
    title: 'Статус допуска: Не проверен',
    subtitle:
      'Запустите проверки сценариев Release Gate или интерактивную песочницу, чтобы подтвердить поведение системы.',
    toneClass: 'border-[var(--status-warning)] bg-[var(--status-warning-tint)] text-[var(--status-warning)]',
  },
  blocked: {
    title: 'Статус допуска: Заблокирован',
    subtitle:
      'Обнаружен критический риск или выпуск отложен до устранения. Примените исправление и повторно запустите проверку.',
    toneClass: 'border-[var(--status-critical)] bg-[var(--status-critical-tint)] text-[var(--status-critical)]',
  },
  pilot_ready: {
    title: 'Статус допуска: Готов ограниченный пилот',
    subtitle:
      'Критические блокировки устранены, но часть модулей исключена из пилота или остаются минорные замечания.',
    toneClass: 'border-[var(--accent-sand)] bg-[var(--accent-sand-tint)] text-[var(--accent-sand)]',
  },
  release_ready: {
    title: 'Статус допуска: Готов к релизу',
    subtitle:
      'Все применимые риски текущей конфигурации подтверждены после актуального прогона проверок.',
    toneClass: 'border-[var(--status-verified)] bg-[var(--status-verified-tint)] text-[var(--status-verified)]',
  },
};

export function ReleaseGatePanel({
  mission,
  state,
  architecture,
  applicableRisks,
  readiness,
  dispatch,
  onCompleteAndOpenReport,
}: {
  mission: MissionDefinition;
  state: MissionState;
  architecture: DerivedArchitecture;
  applicableRisks: RiskDefinition[];
  readiness: ReleaseReadiness;
  dispatch: (action: EngineAction) => void;
  onCompleteAndOpenReport: () => void;
}) {
  const banner = READINESS_BANNER[readiness];

  return (
    <div className="flex flex-col gap-5 t-scene-enter">
      {/* Header & Readiness Banner */}
      <div className={`rounded-[var(--radius-md)] border p-5 ${banner.toneClass}`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="type-mono-tag text-[11px] font-semibold">
              04 / RELEASE GATE · {banner.title}
            </p>
            <p className="mt-1 text-lg font-bold tracking-tight text-[var(--text-primary)]">
              {readiness === 'blocked'
                ? 'Релиз заблокирован.'
                : readiness === 'release_ready'
                  ? 'Готов к релизу.'
                  : readiness === 'pilot_ready'
                    ? 'Допущен ограниченный пилот.'
                    : 'Проверки ещё не запускались.'}
            </p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">{banner.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => dispatch({ type: 'RUN_ALL_RISK_CHECKS' })}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-sm)] border border-current bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold transition-colors hover:brightness-95"
          >
            <Play size={14} aria-hidden="true" />
            <span>Проверить все сценарии ({applicableRisks.length})</span>
          </button>
        </div>
      </div>

      {/* Mission-Specific Interactive Sandbox */}
      {mission.id === 'operations' && (
        <OperationsSandboxPanel
          sandbox={state.sandboxState.operations}
          fixedRiskIds={state.releaseState.fixedRiskIds}
          dispatch={dispatch}
        />
      )}
      {mission.id === 'scale' && (
        <ScaleSandboxPanel
          sandbox={state.sandboxState.scale}
          fixedRiskIds={state.releaseState.fixedRiskIds}
          dispatch={dispatch}
        />
      )}
      {mission.id === 'intelligence' && (
        <IntelligenceSandboxPanel
          sandbox={state.sandboxState.intelligence}
          architecture={architecture}
          fixedRiskIds={state.releaseState.fixedRiskIds}
          dispatch={dispatch}
        />
      )}

      {/* Pilot Mode Toggle / Excluded Modules Notice */}
      {architecture.excludedModules.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-sm)] border border-[var(--border-interactive)] bg-[var(--bg-surface-raised)] px-4 py-3 text-xs">
          <span className="text-[var(--text-secondary)]">
            Ограниченный пилот активен. Исключены модули:{' '}
            <strong className="text-[var(--accent-sand)]">
              {architecture.excludedModules.join(', ')}
            </strong>
          </span>
          <button
            type="button"
            onClick={() =>
              dispatch({ type: 'CHANGE_RELEASE_SCOPE', pilotMode: false, excludedModules: [] })
            }
            className="min-h-[36px] rounded-[var(--radius-sm)] border border-[var(--border-interactive)] px-3 py-1 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-sand)]"
          >
            Вернуть модули в релиз
          </button>
        </div>
      )}

      {/* Risk Verification Cards */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="type-mono-tag text-[var(--text-muted)]">
            КОНТРОЛЬНЫЕ СЦЕНАРИИ RELEASE GATE
          </h2>
          <span className="type-mono-tag text-[11px] text-[var(--text-muted)]">
            SIMULATED · PROVENANCE TAGGED
          </span>
        </div>

        {applicableRisks.map((risk) => {
          const riskState = state.releaseState.risks[risk.id] ?? {
            riskId: risk.id,
            status: 'unverified' as RiskStatus,
          };
          const badge = RISK_STATUS_BADGE[riskState.status];
          const verification = riskState.verification;

          return (
            <article
              key={risk.id}
              data-testid={`risk-card-${risk.id}`}
              className="surface-panel p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`type-mono-tag rounded-[var(--radius-xs)] px-2 py-0.5 text-[10px] ${badge.className}`}>
                      {badge.label}
                    </span>
                    <span className="type-mono-tag rounded-[var(--radius-xs)] border border-[var(--border-subtle)] px-2 py-0.5 text-[10px] text-[var(--text-muted)]">
                      {risk.severity.toUpperCase()} · {risk.provenance === 'simulated' ? 'SIMULATED' : 'HISTORICAL'}
                    </span>
                  </div>
                  <h3 className="mt-2 text-base font-semibold text-[var(--text-primary)]">
                    {risk.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {risk.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => dispatch({ type: 'RUN_RISK_CHECK', riskId: risk.id })}
                  className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--accent-sand)] bg-[var(--accent-sand-tint)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-sand)] hover:bg-[var(--accent-sand)] hover:text-[var(--accent-cta-text)]"
                >
                  <Play size={13} aria-hidden="true" />
                  <span>
                    {riskState.status === 'fix_applied'
                      ? 'Повторить проверку'
                      : 'Проверить сценарий'}
                  </span>
                </button>
              </div>

              {/* Expected vs Observed Result */}
              {verification && (
                <div className="mt-3 grid grid-cols-1 gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs sm:grid-cols-2">
                  <div>
                    <p className="type-mono-tag text-[10px] text-[var(--text-muted)]">ОЖИДАЕМО</p>
                    <p className="mt-0.5 text-[var(--text-secondary)]">{verification.expected}</p>
                  </div>
                  <div>
                    <p className="type-mono-tag text-[10px] text-[var(--text-muted)]">ФАКТ</p>
                    <p
                      className={[
                        'mt-0.5 flex items-start gap-1.5 font-medium',
                        verification.passed
                          ? 'text-[var(--status-verified)]'
                          : 'text-[var(--status-critical)]',
                      ].join(' ')}
                    >
                      {verification.passed ? (
                        <CheckCircle2 size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
                      ) : (
                        <ShieldAlert size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
                      )}
                      <span>{verification.observed}</span>
                    </p>
                  </div>
                </div>
              )}

              {/* Remediation Buttons when failed or fix_applied notice */}
              {riskState.status === 'fix_applied' && (
                <p className="mt-3 flex items-center gap-1.5 text-xs text-[var(--accent-sand)]">
                  <AlertCircle size={14} aria-hidden="true" />
                  <span>
                    Механизм исправления включён. Нажмите «Повторить проверку», чтобы перевести риск в статус VERIFIED.
                  </span>
                </p>
              )}

              {riskState.status === 'failed' && (
                <div className="mt-3 flex flex-wrap gap-2 border-t border-[var(--border-subtle)] pt-3">
                  {risk.availableRemediations.includes('fix_mechanism') && (
                    <button
                      type="button"
                      onClick={() =>
                        dispatch({
                          type: 'APPLY_REMEDIATION',
                          riskId: risk.id,
                          remediation: 'fix_mechanism',
                        })
                      }
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--status-verified)] bg-[var(--status-verified-tint)] px-3 py-2 text-xs font-semibold text-[var(--status-verified)] hover:brightness-110"
                    >
                      <Wrench size={13} aria-hidden="true" />
                      <span>{risk.fixLabel}</span>
                    </button>
                  )}

                  {risk.availableRemediations.includes('exclude_from_pilot') &&
                    risk.excludeLabel && (
                      <button
                        type="button"
                        onClick={() =>
                          dispatch({
                            type: 'APPLY_REMEDIATION',
                            riskId: risk.id,
                            remediation: 'exclude_from_pilot',
                          })
                        }
                        className="inline-flex min-h-[44px] items-center rounded-[var(--radius-sm)] border border-[var(--border-interactive)] bg-[var(--bg-surface-raised)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-sand)]"
                      >
                        {risk.excludeLabel}
                      </button>
                    )}

                  {risk.availableRemediations.includes('defer_release') && (
                    <button
                      type="button"
                      onClick={() =>
                        dispatch({
                          type: 'APPLY_REMEDIATION',
                          riskId: risk.id,
                          remediation: 'defer_release',
                        })
                      }
                      className="inline-flex min-h-[44px] items-center rounded-[var(--radius-sm)] border border-[var(--border-subtle)] px-3 py-2 text-xs text-[var(--text-muted)] hover:border-[var(--status-warning)] hover:text-[var(--status-warning)]"
                    >
                      Отложить выпуск
                    </button>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>

      {/* Complete Mission & Generate Report CTA */}
      <div className="flex flex-col items-start justify-between gap-3 border-t border-[var(--border-subtle)] pt-4 sm:flex-row sm:items-center">
        <p className="text-xs leading-relaxed text-[var(--text-muted)]">
          Отчёт формируется динамически на основе вашей конфигурации и фактического состояния проверок — даже при ограниченном пилоте или отложенном выпуске.
        </p>
        <button
          type="button"
          onClick={onCompleteAndOpenReport}
          className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--accent-sand)] bg-[var(--accent-sand)] px-5 py-2.5 text-sm font-bold text-[var(--accent-cta-text)] transition-colors hover:bg-[var(--accent-sand-strong)]"
        >
          <span>Завершить миссию и открыть отчёт</span>
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
