import type {
  DerivedArchitecture,
  MissionDefinition,
  MissionState,
  ReleaseReadiness,
} from './types';
import { getApplicableRisks } from './rules';

export function evaluateReleaseReadiness(
  state: MissionState,
  definition: MissionDefinition,
  arch: DerivedArchitecture,
): ReleaseReadiness {
  if (state.releaseState.releaseDeferred) {
    return 'blocked';
  }

  const applicable = getApplicableRisks(definition, arch);
  if (applicable.length === 0) {
    return state.releaseState.pilotMode ? 'pilot_ready' : 'release_ready';
  }

  const riskStates = applicable.map((risk) => ({
    def: risk,
    state: state.releaseState.risks[risk.id],
  }));

  const anyChecked = riskStates.some(
    (entry) => entry.state && entry.state.status !== 'unverified',
  );

  if (!anyChecked) {
    return 'unverified';
  }

  const hasUnresolvedCritical = riskStates.some((entry) => {
    if (entry.def.severity !== 'critical') return false;
    if (!entry.state) return true;
    const isVerifiedForCurrentConfig =
      entry.state.status === 'verified' &&
      entry.state.verification?.configurationFingerprint === arch.configurationFingerprint &&
      entry.state.verification.passed;
    return !isVerifiedForCurrentConfig;
  });

  if (hasUnresolvedCritical) {
    return 'blocked';
  }

  const allVerified = riskStates.every((entry) => {
    if (!entry.state) return false;
    return (
      entry.state.status === 'verified' &&
      entry.state.verification?.configurationFingerprint === arch.configurationFingerprint &&
      entry.state.verification.passed
    );
  });

  if (state.releaseState.pilotMode || arch.excludedModules.length > 0) {
    return 'pilot_ready';
  }

  return allVerified ? 'release_ready' : 'pilot_ready';
}

export function getUnresolvedRiskIds(
  state: MissionState,
  definition: MissionDefinition,
  arch: DerivedArchitecture,
): string[] {
  const applicable = getApplicableRisks(definition, arch);
  return applicable
    .filter((risk) => {
      const entry = state.releaseState.risks[risk.id];
      if (!entry) return true;
      return !(
        entry.status === 'verified' &&
        entry.verification?.configurationFingerprint === arch.configurationFingerprint &&
        entry.verification.passed
      );
    })
    .map((risk) => risk.id);
}
