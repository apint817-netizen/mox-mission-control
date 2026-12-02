import type {
  MissionDefinition,
  MissionId,
  MissionState,
  PhaseId,
  RemediationKind,
  RiskState,
} from './types';
import { deriveArchitecture, getApplicableRisks } from './rules';
import { CURRENT_SCHEMA_VERSION, validateStoredMissionState } from './validation';
import {
  createInitialOperationsSandbox,
  reduceOperationsSandbox,
  runOperationsRiskCheck,
  type OperationsSandboxAction,
} from './sandboxes/operations';
import {
  createInitialScaleSandbox,
  reduceScaleSandbox,
  runScaleRiskCheck,
  type ScaleSandboxAction,
} from './sandboxes/scale';
import {
  createInitialIntelligenceSandbox,
  reduceIntelligenceSandbox,
  runIntelligenceRiskCheck,
  type IntelligenceSandboxAction,
} from './sandboxes/intelligence';

const PHASE_ORDER: PhaseId[] = ['diagnose', 'design', 'orchestrate', 'release'];

export function createInitialMissionState(missionId: MissionId): MissionState {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    missionId,
    currentPhase: 'diagnose',
    decisions: {},
    committedPhases: [],
    releaseState: {
      pilotMode: false,
      excludedModules: [],
      releaseDeferred: false,
      fixedRiskIds: [],
      risks: {},
    },
    sandboxState: {
      operations: createInitialOperationsSandbox(),
      scale: createInitialScaleSandbox(),
      intelligence: createInitialIntelligenceSandbox(),
    },
    completed: false,
    lastChangeSummary: 'Миссия инициализирована. Выберите приоритетную задачу бизнеса.',
  };
}

export type EngineAction =
  | { type: 'START_MISSION'; missionId: MissionId }
  | { type: 'SELECT_DECISION'; phaseId: PhaseId; optionId: string }
  | { type: 'COMMIT_DECISION'; phaseId?: PhaseId }
  | { type: 'GO_TO_PHASE'; phaseId: PhaseId }
  | { type: 'RUN_RISK_CHECK'; riskId: string }
  | { type: 'RUN_ALL_RISK_CHECKS' }
  | { type: 'APPLY_REMEDIATION'; riskId: string; remediation: RemediationKind }
  | { type: 'CHANGE_RELEASE_SCOPE'; pilotMode: boolean; excludedModules?: string[] }
  | { type: 'OPERATIONS_SANDBOX'; action: OperationsSandboxAction }
  | { type: 'SCALE_SANDBOX'; action: ScaleSandboxAction }
  | { type: 'INTELLIGENCE_SANDBOX'; action: IntelligenceSandboxAction }
  | { type: 'COMPLETE_MISSION' }
  | { type: 'RESET_MISSION' }
  | { type: 'RESTORE_SESSION'; payload: unknown };

function resetReleaseAndSandboxes(): {
  releaseState: MissionState['releaseState'];
  sandboxState: MissionState['sandboxState'];
} {
  return {
    releaseState: {
      pilotMode: false,
      excludedModules: [],
      releaseDeferred: false,
      fixedRiskIds: [],
      risks: {},
    },
    sandboxState: {
      operations: createInitialOperationsSandbox(),
      scale: createInitialScaleSandbox(),
      intelligence: createInitialIntelligenceSandbox(),
    },
  };
}

function invalidateStaleRisks(
  risks: Record<string, RiskState>,
  fixedRiskIds: string[],
): Record<string, RiskState> {
  const next: Record<string, RiskState> = {};
  for (const [riskId, entry] of Object.entries(risks)) {
    const isFixed = fixedRiskIds.includes(riskId);
    next[riskId] = {
      riskId,
      status: isFixed ? 'fix_applied' : entry.status === 'failed' ? 'failed' : 'unverified',
      remediationApplied: entry.remediationApplied,
    };
  }
  return next;
}

export function getUnlockedPhases(state: MissionState): PhaseId[] {
  const unlocked: PhaseId[] = ['diagnose'];
  if (state.committedPhases.includes('diagnose') && state.decisions.diagnose) {
    unlocked.push('design');
  }
  if (state.committedPhases.includes('design') && state.decisions.design) {
    unlocked.push('orchestrate');
  }
  if (state.committedPhases.includes('orchestrate') && state.decisions.orchestrate) {
    unlocked.push('release');
  }
  return unlocked;
}

export function reduceMissionState(
  state: MissionState,
  action: EngineAction,
  definition: MissionDefinition,
): MissionState {
  switch (action.type) {
    case 'START_MISSION':
      return createInitialMissionState(action.missionId);

    case 'RESET_MISSION':
      return createInitialMissionState(definition.id);

    case 'RESTORE_SESSION': {
      const validated = validateStoredMissionState(action.payload, definition.id, definition);
      return validated ?? state;
    }

    case 'SELECT_DECISION': {
      const { phaseId, optionId } = action;
      if (phaseId === 'release') return state;
      const scene = definition.scenes.find((s) => s.id === phaseId);
      const option = scene?.options.find((o) => o.id === optionId);
      if (!scene || !option) return state;

      // Re-selecting the exact same option must NOT wipe downstream work
      if (state.decisions[phaseId] === optionId) {
        return state;
      }

      const nextDecisions: Partial<Record<PhaseId, string>> = { ...state.decisions };
      let nextCommitted = [...state.committedPhases];
      let invalidateDownstream = false;

      if (phaseId === 'diagnose') {
        if (state.decisions.diagnose && state.decisions.diagnose !== optionId) {
          delete nextDecisions.design;
          delete nextDecisions.orchestrate;
          nextCommitted = nextCommitted.filter((p) => p === 'diagnose');
          invalidateDownstream = true;
        }
      } else if (phaseId === 'design') {
        if (state.decisions.design && state.decisions.design !== optionId) {
          delete nextDecisions.orchestrate;
          nextCommitted = nextCommitted.filter((p) => p === 'diagnose' || p === 'design');
          invalidateDownstream = true;
        }
      } else if (phaseId === 'orchestrate') {
        if (state.decisions.orchestrate && state.decisions.orchestrate !== optionId) {
          invalidateDownstream = true;
        }
      }

      nextDecisions[phaseId] = optionId;

      const freshReset = invalidateDownstream
        ? resetReleaseAndSandboxes()
        : { releaseState: state.releaseState, sandboxState: state.sandboxState };

      const override = option.contextualLabel?.(nextDecisions);
      const optionTitle = override?.title ?? option.title;

      return {
        ...state,
        decisions: nextDecisions,
        committedPhases: nextCommitted,
        releaseState: freshReset.releaseState,
        sandboxState: freshReset.sandboxState,
        completed: invalidateDownstream ? false : state.completed,
        lastChangeSummary: invalidateDownstream
          ? `Выбор «${optionTitle}» обновил конфигурацию и сбросил зависимые этапы и проверки.`
          : `Предпросмотр решения: «${optionTitle}». Схема системы обновлена.`,
      };
    }

    case 'COMMIT_DECISION': {
      const phaseId = action.phaseId ?? state.currentPhase;
      if (phaseId === 'release') return state;
      if (!state.decisions[phaseId]) return state;

      const nextCommitted = state.committedPhases.includes(phaseId)
        ? state.committedPhases
        : [...state.committedPhases, phaseId];

      const idx = PHASE_ORDER.indexOf(phaseId);
      const nextPhase = PHASE_ORDER[idx + 1] ?? 'release';

      // When entering Release Gate, seed unverified entries for newly applicable risks without wiping existing checks
      let nextRisks = { ...state.releaseState.risks };
      if (nextPhase === 'release') {
        const tempState: MissionState = {
          ...state,
          committedPhases: nextCommitted,
          currentPhase: nextPhase,
        };
        const arch = deriveArchitecture(tempState, definition);
        const applicable = getApplicableRisks(definition, arch);
        const seeded: Record<string, RiskState> = {};
        for (const risk of applicable) {
          seeded[risk.id] = nextRisks[risk.id] ?? {
            riskId: risk.id,
            status: 'unverified',
          };
        }
        nextRisks = seeded;
      }

      return {
        ...state,
        committedPhases: nextCommitted,
        currentPhase: nextPhase,
        releaseState: {
          ...state.releaseState,
          risks: nextRisks,
        },
        lastChangeSummary: `Решение этапа «${phaseId}» зафиксировано. Переход к этапу «${nextPhase}».`,
      };
    }

    case 'GO_TO_PHASE': {
      const unlocked = getUnlockedPhases(state);
      if (!unlocked.includes(action.phaseId)) return state;
      return {
        ...state,
        currentPhase: action.phaseId,
        lastChangeSummary: `Открыт этап «${action.phaseId}».`,
      };
    }

    case 'RUN_RISK_CHECK': {
      const arch = deriveArchitecture(state, definition);
      const applicable = getApplicableRisks(definition, arch);
      const targetRisk = applicable.find((r) => r.id === action.riskId);
      if (!targetRisk) return state;

      const nextSandboxState = { ...state.sandboxState };
      let verification;

      if (definition.id === 'operations') {
        const outcome = runOperationsRiskCheck(
          action.riskId,
          arch,
          state.releaseState.fixedRiskIds,
          state.sandboxState.operations,
        );
        verification = outcome.result;
        nextSandboxState.operations = outcome.nextSandbox;
      } else if (definition.id === 'scale') {
        const outcome = runScaleRiskCheck(
          action.riskId,
          arch,
          state.releaseState.fixedRiskIds,
          state.sandboxState.scale,
        );
        verification = outcome.result;
        nextSandboxState.scale = outcome.nextSandbox;
      } else {
        const outcome = runIntelligenceRiskCheck(
          action.riskId,
          arch,
          state.releaseState.fixedRiskIds,
          state.sandboxState.intelligence,
        );
        verification = outcome.result;
        nextSandboxState.intelligence = outcome.nextSandbox;
      }

      const prevEntry = state.releaseState.risks[action.riskId];
      const nextStatus = verification.passed ? 'verified' : 'failed';

      return {
        ...state,
        sandboxState: nextSandboxState,
        releaseState: {
          ...state.releaseState,
          releaseDeferred: false,
          risks: {
            ...state.releaseState.risks,
            [action.riskId]: {
              riskId: action.riskId,
              status: nextStatus,
              remediationApplied: prevEntry?.remediationApplied,
              verification,
            },
          },
        },
        lastChangeSummary: verification.passed
          ? `Проверка «${targetRisk.title}» пройдена: ${verification.observed}`
          : `Проверка «${targetRisk.title}» выявила нарушение: ${verification.observed}`,
      };
    }

    case 'RUN_ALL_RISK_CHECKS': {
      const arch = deriveArchitecture(state, definition);
      const applicable = getApplicableRisks(definition, arch);
      let nextState = state;
      for (const risk of applicable) {
        nextState = reduceMissionState(
          nextState,
          { type: 'RUN_RISK_CHECK', riskId: risk.id },
          definition,
        );
      }
      return {
        ...nextState,
        lastChangeSummary: `Выполнена серия проверок Release Gate (${applicable.length}).`,
      };
    }

    case 'APPLY_REMEDIATION': {
      const riskDef = definition.risks.find((r) => r.id === action.riskId);
      if (!riskDef || !riskDef.availableRemediations.includes(action.remediation)) {
        return state;
      }

      if (action.remediation === 'fix_mechanism') {
        const nextFixed = state.releaseState.fixedRiskIds.includes(action.riskId)
          ? state.releaseState.fixedRiskIds
          : [...state.releaseState.fixedRiskIds, action.riskId];

        const updatedRisks = invalidateStaleRisks(state.releaseState.risks, nextFixed);
        updatedRisks[action.riskId] = {
          riskId: action.riskId,
          status: 'fix_applied',
          remediationApplied: 'fix_mechanism',
        };

        return {
          ...state,
          completed: false,
          releaseState: {
            ...state.releaseState,
            releaseDeferred: false,
            fixedRiskIds: nextFixed,
            risks: updatedRisks,
          },
          lastChangeSummary: `Исправление применено для «${riskDef.title}». Требуется повторная проверка для перевода в VERIFIED.`,
        };
      }

      if (action.remediation === 'exclude_from_pilot' && riskDef.excludableModuleId) {
        const nextExcluded = state.releaseState.excludedModules.includes(riskDef.excludableModuleId)
          ? state.releaseState.excludedModules
          : [...state.releaseState.excludedModules, riskDef.excludableModuleId];

        const nextRisks = invalidateStaleRisks(
          state.releaseState.risks,
          state.releaseState.fixedRiskIds,
        );

        return {
          ...state,
          completed: false,
          releaseState: {
            ...state.releaseState,
            pilotMode: true,
            releaseDeferred: false,
            excludedModules: nextExcluded,
            risks: nextRisks,
          },
          lastChangeSummary: `Модуль «${riskDef.excludableModuleId}» исключён из пилота. Перепроверьте оставшийся контур.`,
        };
      }

      if (action.remediation === 'defer_release') {
        return {
          ...state,
          releaseState: {
            ...state.releaseState,
            releaseDeferred: true,
            risks: {
              ...state.releaseState.risks,
              [action.riskId]: {
                riskId: action.riskId,
                status: state.releaseState.risks[action.riskId]?.status ?? 'failed',
                remediationApplied: 'defer_release',
                verification: state.releaseState.risks[action.riskId]?.verification,
              },
            },
          },
          lastChangeSummary: `Выпуск отложен до устранения риска «${riskDef.title}».`,
        };
      }

      return state;
    }

    case 'CHANGE_RELEASE_SCOPE': {
      const nextExcluded = action.pilotMode
        ? action.excludedModules ?? state.releaseState.excludedModules
        : [];

      const nextRisks = invalidateStaleRisks(
        state.releaseState.risks,
        state.releaseState.fixedRiskIds,
      );

      return {
        ...state,
        completed: false,
        releaseState: {
          ...state.releaseState,
          pilotMode: action.pilotMode,
          excludedModules: nextExcluded,
          risks: nextRisks,
        },
        lastChangeSummary: action.pilotMode
          ? 'Включён ограниченный пилотный контур. Устаревшие проверки сброшены.'
          : 'Возвращён полный объём релиза. Требуется проверка всех модулей.',
      };
    }

    case 'OPERATIONS_SANDBOX': {
      if (definition.id !== 'operations') return state;
      const nextOps = reduceOperationsSandbox(
        state.sandboxState.operations,
        action.action,
        state.releaseState.fixedRiskIds,
      );
      return {
        ...state,
        sandboxState: {
          ...state.sandboxState,
          operations: nextOps,
        },
        lastChangeSummary: nextOps.lastActionLog,
      };
    }

    case 'SCALE_SANDBOX': {
      if (definition.id !== 'scale') return state;
      const nextScale = reduceScaleSandbox(
        state.sandboxState.scale,
        action.action,
        state.releaseState.fixedRiskIds,
      );
      return {
        ...state,
        sandboxState: {
          ...state.sandboxState,
          scale: nextScale,
        },
        lastChangeSummary: nextScale.lastActionLog,
      };
    }

    case 'INTELLIGENCE_SANDBOX': {
      if (definition.id !== 'intelligence') return state;
      const arch = deriveArchitecture(state, definition);
      const nextIntel = reduceIntelligenceSandbox(
        state.sandboxState.intelligence,
        action.action,
        state.releaseState.fixedRiskIds,
        arch.specClarity,
      );
      return {
        ...state,
        sandboxState: {
          ...state.sandboxState,
          intelligence: nextIntel,
        },
        lastChangeSummary: nextIntel.lastActionLog,
      };
    }

    case 'COMPLETE_MISSION': {
      if (!state.decisions.diagnose || !state.decisions.design || !state.decisions.orchestrate) {
        return state;
      }
      return {
        ...state,
        completed: true,
        lastChangeSummary: 'Миссия завершена. Сформирован индивидуальный Mission Report.',
      };
    }
  }
}
