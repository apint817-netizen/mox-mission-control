import type { MissionDefinition, MissionState } from './types';
import { deriveArchitecture, getApplicableRisks } from './rules';
import { buildGraphSnapshot } from './graph';
import { evaluateReleaseReadiness, getUnresolvedRiskIds } from './readiness';
import { generateReport } from './report';
import { getUnlockedPhases } from './reducer';

export function selectMissionViewModel(
  state: MissionState,
  definition: MissionDefinition,
) {
  const architecture = deriveArchitecture(state, definition);
  const applicableRisks = getApplicableRisks(definition, architecture);
  const graph = buildGraphSnapshot(state, definition, architecture);
  const readiness = evaluateReleaseReadiness(state, definition, architecture);
  const unresolvedRiskIds = getUnresolvedRiskIds(state, definition, architecture);
  const unlockedPhases = getUnlockedPhases(state);
  const report = state.completed ? generateReport(state, definition) : null;

  return {
    architecture,
    applicableRisks,
    graph,
    readiness,
    unresolvedRiskIds,
    unlockedPhases,
    report,
  };
}
