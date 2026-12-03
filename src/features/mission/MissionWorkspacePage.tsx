import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, RotateCcw, ShieldCheck } from 'lucide-react';
import { isMissionId, MISSION_BY_ID } from '../../data/missions';
import { useMissionContext } from '../../app/useMissionContext';
import { selectMissionViewModel } from '../../engine/selectors';
import type { PhaseId } from '../../engine/types';
import { LiveSystemGraph } from '../system-graph/LiveSystemGraph';
import { ReleaseGatePanel } from '../release-gate/ReleaseGatePanel';

const PHASE_LABELS: Array<{ id: PhaseId; code: string; name: string }> = [
  { id: 'diagnose', code: '01', name: 'Diagnose' },
  { id: 'design', code: '02', name: 'Design' },
  { id: 'orchestrate', code: '03', name: 'Orchestrate' },
  { id: 'release', code: '04', name: 'Release Gate' },
];

const AGENT_MODE_LABELS: Record<string, string> = {
  single_proto: 'Одиночный прототип',
  spec_seq: 'Спецификация → Агент',
  split_qa: 'Разделение: Сборка + Тесты',
  contracts_parallel: 'Параллель по контрактам',
};

const READINESS_LABELS: Record<string, string> = {
  unverified: 'Не проверен',
  blocked: 'Заблокирован',
  pilot_ready: 'Пилот готов',
  release_ready: 'Готов к релизу',
};

export function MissionWorkspacePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { states, dispatch, resetMission } = useMissionContext();
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const resetBtnRef = useRef<HTMLButtonElement | null>(null);
  const confirmResetBtnRef = useRef<HTMLButtonElement | null>(null);
  const resetTitleId = useId();

  useEffect(() => {
    if (!confirmResetOpen) return;
    confirmResetBtnRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setConfirmResetOpen(false);
        resetBtnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmResetOpen]);

  const missionId = isMissionId(id) ? id : null;
  const mission = missionId ? MISSION_BY_ID[missionId] : null;
  const state = missionId ? states[missionId] : null;

  const vm = useMemo(() => {
    if (!mission || !state) return null;
    return selectMissionViewModel(state, mission);
  }, [mission, state]);

  if (!mission || !state || !vm || !missionId) {
    return (
      <div className="mx-auto max-w-[960px] px-4 py-12 sm:px-6">
        <div className="surface-panel p-6 sm:p-8">
          <p className="type-mono-tag text-[var(--status-critical)]">МИССИЯ НЕ НАЙДЕНА</p>
          <h1 className="type-mission-title mt-2">Такой бизнес-миссии не существует</h1>
          <p className="mt-3 text-sm text-[var(--text-secondary)]">
            Выберите одну из трёх доступных миссий на стартовом экране.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--accent-sand)] bg-[var(--accent-sand)] px-4 py-2.5 text-sm font-bold text-[var(--accent-cta-text)]"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Вернуться к выбору миссий</span>
          </Link>
        </div>
      </div>
    );
  }

  const currentScene = mission.scenes.find((s) => s.id === state.currentPhase) ?? null;
  const selectedOptionId =
    state.currentPhase !== 'release' ? state.decisions[state.currentPhase] : undefined;

  const handleDispatch = (action: Parameters<typeof dispatch>[1]) => {
    dispatch(missionId, action);
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      {/* Top Mission Strip & 5 Derived Qualitative Characteristics */}
      <section className="border-b border-[var(--border-subtle)] pb-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/"
                className="inline-flex min-h-[36px] items-center gap-1 text-xs text-[var(--text-muted)] hover:text-[var(--accent-sand)]"
              >
                <ArrowLeft size={14} aria-hidden="true" />
                <span>Все миссии</span>
              </Link>
              <span className="type-mono-tag text-[var(--accent-sand)]">{mission.code}</span>
              <span className="type-mono-tag text-[11px] text-[var(--text-muted)]">
                {mission.realBasisTitle}
              </span>
            </div>
            <h1 className="type-mission-title mt-1 text-[var(--text-primary)]">{mission.title}</h1>
            <p className="mt-1 max-w-3xl text-sm text-[var(--text-secondary)]">
              {mission.disclaimer}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {state.completed && (
              <Link
                to={`/mission/${missionId}/report`}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--status-verified)] bg-[var(--status-verified-tint)] px-3.5 py-2 text-xs font-semibold text-[var(--status-verified)]"
              >
                <ShieldCheck size={15} aria-hidden="true" />
                <span>Открыть отчёт</span>
              </Link>
            )}
            <button
              ref={resetBtnRef}
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-interactive)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--accent-sand)] hover:text-[var(--text-primary)]"
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>Сбросить миссию</span>
            </button>
          </div>
        </div>

        {/* 5 Qualitative Derived Characteristics (Zero-Fake: no points or % scores) */}
        <div
          aria-label="Текущие характеристики проектируемой системы"
          className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5"
        >
          <div className="surface-panel px-3 py-2.5">
            <p className="type-mono-tag text-[10px] text-[var(--text-muted)]">SCOPE</p>
            <p className="mt-0.5 text-sm font-semibold text-[var(--text-primary)]">
              {vm.architecture.scope === 'focused' ? 'Сфокусированный' : 'Расширенный'}
            </p>
          </div>
          <div className="surface-panel px-3 py-2.5">
            <p className="type-mono-tag text-[10px] text-[var(--text-muted)]">СЛОЖНОСТЬ</p>
            <p className="mt-0.5 text-sm font-semibold text-[var(--text-primary)]">
              {vm.architecture.complexity === 'low'
                ? 'Низкая'
                : vm.architecture.complexity === 'medium'
                  ? 'Средняя'
                  : 'Высокая'}
            </p>
          </div>
          <div className="surface-panel px-3 py-2.5">
            <p className="type-mono-tag text-[10px] text-[var(--text-muted)]">ЯСНОСТЬ ТЗ</p>
            <p className="mt-0.5 text-sm font-semibold text-[var(--text-primary)]">
              {vm.architecture.specClarity === 'formalized'
                ? 'Формализовано'
                : 'Предварительно'}
            </p>
          </div>
          <div className="surface-panel px-3 py-2.5">
            <p className="type-mono-tag text-[10px] text-[var(--text-muted)]">AI-РЕЖИМ</p>
            <p className="mt-0.5 text-sm font-semibold text-[var(--text-primary)]">
              {AGENT_MODE_LABELS[vm.architecture.agentMode] ?? vm.architecture.agentMode}
            </p>
          </div>
          <div className="surface-panel col-span-2 px-3 py-2.5 sm:col-span-1">
            <p className="type-mono-tag text-[10px] text-[var(--text-muted)]">ДОПУСК К РЕЛИЗУ</p>
            <p
              className={[
                'mt-0.5 text-sm font-semibold',
                vm.readiness === 'release_ready'
                  ? 'text-[var(--status-verified)]'
                  : vm.readiness === 'blocked'
                    ? 'text-[var(--status-critical)]'
                    : vm.readiness === 'pilot_ready'
                      ? 'text-[var(--accent-sand)]'
                      : 'text-[var(--status-warning)]',
              ].join(' ')}
            >
              {READINESS_LABELS[vm.readiness]}
            </p>
          </div>
        </div>
      </section>

      {/* Main Responsive Workspace: Stepper + Decision Stage + Live System X-Ray */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left/Center Control Column */}
        <div className="flex flex-col gap-5 lg:col-span-7">
          {/* Phase Stepper */}
          <nav aria-label="Этапы миссии" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {PHASE_LABELS.map((phase) => {
              const isUnlocked = vm.unlockedPhases.includes(phase.id);
              const isCurrent = state.currentPhase === phase.id;
              const isCommitted = state.committedPhases.includes(phase.id);

              return (
                <button
                  key={phase.id}
                  type="button"
                  disabled={!isUnlocked}
                  aria-current={isCurrent ? 'step' : undefined}
                  onClick={() => handleDispatch({ type: 'GO_TO_PHASE', phaseId: phase.id })}
                  className={[
                    'flex min-h-[48px] items-center justify-between rounded-[var(--radius-sm)] border px-3 py-2 text-left transition-colors',
                    isCurrent
                      ? 'border-[var(--accent-sand)] bg-[var(--accent-sand-tint)] text-[var(--text-primary)]'
                      : isUnlocked
                        ? 'border-[var(--border-interactive)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent-sand)]'
                        : 'cursor-not-allowed border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-muted)] opacity-55',
                  ].join(' ')}
                >
                  <div>
                    <span className="type-mono-tag block text-[10px] text-[var(--accent-sand)]">
                      {phase.code}
                    </span>
                    <span className="text-xs font-semibold">{phase.name}</span>
                  </div>
                  {isCommitted && (
                    <Check size={14} className="text-[var(--status-verified)]" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Active Stage: Scene 1-3 OR Release Gate */}
          {state.currentPhase !== 'release' && currentScene ? (
            <section
              key={currentScene.id}
              aria-labelledby="scene-heading"
              className="surface-panel p-5 sm:p-6 t-scene-enter"
            >
              <div className="border-b border-[var(--border-subtle)] pb-4">
                <p className="type-mono-tag text-[var(--accent-sand)]">
                  ЭТАП {currentScene.stepNumber} · {currentScene.subtitle}
                </p>
                <h2 id="scene-heading" className="type-scene-title mt-1.5">
                  {currentScene.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {currentScene.context}
                </p>
                <p className="mt-2 text-xs text-[var(--text-muted)]">
                  Задача этапа: <strong className="text-[var(--text-primary)]">{currentScene.objective}</strong>
                </p>
              </div>

              <div className="mt-5 space-y-3" role="radiogroup" aria-label={currentScene.title}>
                {currentScene.options.map((option, optIdx) => {
                  const override = option.contextualLabel?.(state.decisions);
                  const title = override?.title ?? option.title;
                  const description = override?.description ?? option.description;
                  const isSelected = selectedOptionId === option.id;

                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      data-testid={`option-${option.id}`}
                      onClick={() =>
                        handleDispatch({
                          type: 'SELECT_DECISION',
                          phaseId: currentScene.id,
                          optionId: option.id,
                        })
                      }
                      className={[
                        'w-full rounded-[var(--radius-md)] border p-4 text-left transition-colors',
                        isSelected
                          ? 'border-[var(--accent-sand)] bg-[var(--bg-surface-raised)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-interactive)]',
                      ].join(' ')}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="type-mono-tag text-[10px] text-[var(--text-muted)]">
                            OPTION 0{optIdx + 1}
                          </span>
                          <h3 className="mt-0.5 text-base font-semibold text-[var(--text-primary)]">
                            {title}
                          </h3>
                        </div>
                        <span
                          className={[
                            'type-mono-tag shrink-0 rounded-[var(--radius-xs)] px-2 py-0.5 text-[10px]',
                            isSelected
                              ? 'bg-[var(--accent-sand)] text-[var(--accent-cta-text)]'
                              : 'border border-[var(--border-subtle)] text-[var(--text-muted)]',
                          ].join(' ')}
                        >
                          {isSelected ? 'ВЫБРАНО' : 'ВЫБРАТЬ'}
                        </span>
                      </div>

                      <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                        {description}
                      </p>

                      <div className="mt-3 grid grid-cols-1 gap-2 border-t border-[var(--border-subtle)] pt-3 text-xs sm:grid-cols-2">
                        <div>
                          <p className="type-mono-tag text-[10px] text-[var(--status-verified)]">
                            ЧТО ДАЁТ
                          </p>
                          <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[var(--text-secondary)]">
                            {option.advantages.map((adv) => (
                              <li key={adv}>{adv}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <p className="type-mono-tag text-[10px] text-[var(--status-warning)]">
                            ЦЕНА / РИСК
                          </p>
                          <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[var(--text-muted)]">
                            {option.tradeoffs.map((tr) => (
                              <li key={tr}>{tr}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
                <p className="text-xs text-[var(--text-muted)]">
                  {selectedOptionId
                    ? 'Схема справа обновлена в режиме предпросмотра. Подтвердите решение для перехода дальше.'
                    : 'Выберите один из вариантов, чтобы увидеть перестройку архитектуры.'}
                </p>

                <button
                  type="button"
                  disabled={!selectedOptionId}
                  onClick={() =>
                    handleDispatch({ type: 'COMMIT_DECISION', phaseId: currentScene.id })
                  }
                  className={[
                    'inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-sm)] border px-5 py-2.5 text-sm font-bold transition-colors',
                    selectedOptionId
                      ? 'border-[var(--accent-sand)] bg-[var(--accent-sand)] text-[var(--accent-cta-text)] hover:bg-[var(--accent-sand-strong)]'
                      : 'cursor-not-allowed border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] opacity-55',
                  ].join(' ')}
                >
                  <span>
                    {currentScene.id === 'orchestrate'
                      ? 'Перейти к Release Gate'
                      : 'Зафиксировать и продолжить'}
                  </span>
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              </div>
            </section>
          ) : (
            <ReleaseGatePanel
              mission={mission}
              state={state}
              architecture={vm.architecture}
              applicableRisks={vm.applicableRisks}
              readiness={vm.readiness}
              dispatch={handleDispatch}
              onCompleteAndOpenReport={() => {
                handleDispatch({ type: 'COMPLETE_MISSION' });
                navigate(`/mission/${missionId}/report`);
              }}
            />
          )}
        </div>

        {/* Right Sticky Live System Graph (visible on both desktop & mobile without loss) */}
        <div className="lg:sticky lg:top-20 lg:col-span-5">
          <LiveSystemGraph snapshot={vm.graph} lastChangeSummary={state.lastChangeSummary} />
        </div>
      </div>

      {/* Confirmation Modal for Reset Mission */}
      {confirmResetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={resetTitleId}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--bg-overlay)] p-4"
        >
          <div className="surface-panel-raised w-full max-w-md p-6">
            <p className="type-mono-tag text-[var(--status-warning)]">ПОДТВЕРЖДЕНИЕ СБРОСА</p>
            <h2 id={resetTitleId} className="mt-1.5 text-lg font-bold text-[var(--text-primary)]">
              Сбросить прогресс миссии «{mission.title}»?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              Выбранные решения, результаты проверок Release Gate и состояние демо-песочницы вернутся в исходное положение.
            </p>
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setConfirmResetOpen(false);
                  resetBtnRef.current?.focus();
                }}
                className="min-h-[44px] rounded-[var(--radius-sm)] border border-[var(--border-interactive)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-medium text-[var(--text-primary)]"
              >
                Отмена
              </button>
              <button
                ref={confirmResetBtnRef}
                type="button"
                onClick={() => {
                  resetMission(missionId);
                  setConfirmResetOpen(false);
                }}
                className="min-h-[44px] rounded-[var(--radius-sm)] border border-[var(--status-critical)] bg-[var(--status-critical-tint)] px-4 py-2 text-sm font-semibold text-[var(--status-critical)]"
              >
                Сбросить миссию
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
