import type { MissionDefinition, MissionId, MissionState, PhaseId } from './types';

export const CURRENT_SCHEMA_VERSION = 1;

const VALID_PHASES: PhaseId[] = ['diagnose', 'design', 'orchestrate', 'release'];

export function isValidPhaseId(value: unknown): value is PhaseId {
  return typeof value === 'string' && VALID_PHASES.includes(value as PhaseId);
}

export function validateStoredMissionState(
  raw: unknown,
  expectedMissionId: MissionId,
  definition: MissionDefinition,
): MissionState | null {
  if (!raw || typeof raw !== 'object') return null;

  const candidate = raw as Partial<MissionState>;
  if (candidate.schemaVersion !== CURRENT_SCHEMA_VERSION) return null;
  if (candidate.missionId !== expectedMissionId) return null;
  if (!isValidPhaseId(candidate.currentPhase)) return null;
  if (typeof candidate.completed !== 'boolean') return null;

  if (!candidate.decisions || typeof candidate.decisions !== 'object') return null;
  for (const [phase, optionId] of Object.entries(candidate.decisions)) {
    if (!isValidPhaseId(phase)) return null;
    if (typeof optionId !== 'string') return null;
    const scene = definition.scenes.find((s) => s.id === phase);
    if (!scene || !scene.options.some((o) => o.id === optionId)) return null;
  }

  if (!Array.isArray(candidate.committedPhases)) return null;
  if (!candidate.releaseState || typeof candidate.releaseState !== 'object') return null;
  if (!candidate.sandboxState || typeof candidate.sandboxState !== 'object') return null;
  if (
    !candidate.sandboxState.operations ||
    !candidate.sandboxState.scale ||
    !candidate.sandboxState.intelligence
  ) {
    return null;
  }

  return candidate as MissionState;
}
