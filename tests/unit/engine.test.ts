import { describe, expect, it } from 'vitest';
import { MISSIONS, MISSION_BY_ID } from '../../src/data/missions';
import {
  createInitialMissionState,
  getUnlockedPhases,
  reduceMissionState,
} from '../../src/engine/reducer';
import { deriveArchitecture, getApplicableRisks, isRiskApplicable } from '../../src/engine/rules';
import { buildGraphSnapshot } from '../../src/engine/graph';
import { evaluateReleaseReadiness } from '../../src/engine/readiness';
import { validateStoredMissionState } from '../../src/engine/validation';
import { selectMissionViewModel } from '../../src/engine/selectors';
import type { RiskDefinition } from '../../src/engine/types';

describe('Scenario Engine — 81 combinations & state invariants', () => {
  it('deterministically derives coherent architecture, graph edges, and reports across all 81 combinations', () => {
    let comboCount = 0;

    for (const mission of MISSIONS) {
      const s1 = mission.scenes.find((s) => s.id === 'diagnose')!;
      const s2 = mission.scenes.find((s) => s.id === 'design')!;
      const s3 = mission.scenes.find((s) => s.id === 'orchestrate')!;

      for (const o1 of s1.options) {
        for (const o2 of s2.options) {
          for (const o3 of s3.options) {
            comboCount++;

            let state = createInitialMissionState(mission.id);
            state = reduceMissionState(state, { type: 'SELECT_DECISION', phaseId: 'diagnose', optionId: o1.id }, mission);
            state = reduceMissionState(state, { type: 'COMMIT_DECISION', phaseId: 'diagnose' }, mission);
            state = reduceMissionState(state, { type: 'SELECT_DECISION', phaseId: 'design', optionId: o2.id }, mission);
            state = reduceMissionState(state, { type: 'COMMIT_DECISION', phaseId: 'design' }, mission);
            state = reduceMissionState(state, { type: 'SELECT_DECISION', phaseId: 'orchestrate', optionId: o3.id }, mission);
            state = reduceMissionState(state, { type: 'COMMIT_DECISION', phaseId: 'orchestrate' }, mission);

            // Also preview running risk checks & completing in subset combinations
            if (comboCount % 9 === 0) {
              state = reduceMissionState(state, { type: 'RUN_ALL_RISK_CHECKS' }, mission);
            }
            state = reduceMissionState(state, { type: 'COMPLETE_MISSION' }, mission);

            const vm = selectMissionViewModel(state, mission);
            const arch = vm.architecture;
            const graph = vm.graph;
            const report = vm.report!;

            // Graph integrity: no duplicate node IDs and every edge references existing nodes
            const nodeIds = new Set(graph.nodes.map((n) => n.id));
            expect(nodeIds.size).toBe(graph.nodes.length);
            for (const edge of graph.edges) {
              expect(nodeIds.has(edge.sourceId)).toBe(true);
              expect(nodeIds.has(edge.targetId)).toBe(true);
            }

            // Determinism check
            const arch2 = deriveArchitecture(state, mission);
            expect(arch2.configurationFingerprint).toBe(arch.configurationFingerprint);

            // Report exposes >= 3 competencies & valid decisions
            expect(report.competencyIds.length).toBeGreaterThanOrEqual(3);
            expect(report.decisions).toHaveLength(4);
            expect(report.simulationDisclaimer.length).toBeGreaterThan(20);
          }
        }
      }
    }

    expect(comboCount).toBe(81);
  });

  it('prevents jumping to locked phases and ignores invalid option/phase/risk IDs', () => {
    const mission = MISSION_BY_ID.operations;
    const init = createInitialMissionState('operations');
    expect(getUnlockedPhases(init)).toEqual(['diagnose']);

    const attemptedJump = reduceMissionState(init, { type: 'GO_TO_PHASE', phaseId: 'release' }, mission);
    expect(attemptedJump.currentPhase).toBe('diagnose');

    const invalidPhaseSelect = reduceMissionState(init, { type: 'SELECT_DECISION', phaseId: 'release', optionId: 'x' }, mission);
    expect(invalidPhaseSelect).toBe(init);

    const invalidOptionSelect = reduceMissionState(init, { type: 'SELECT_DECISION', phaseId: 'diagnose', optionId: 'non_existent' }, mission);
    expect(invalidOptionSelect).toBe(init);

    const commitWithoutChoice = reduceMissionState(init, { type: 'COMMIT_DECISION', phaseId: 'diagnose' }, mission);
    expect(commitWithoutChoice).toBe(init);

    const invalidRiskCheck = reduceMissionState(init, { type: 'RUN_RISK_CHECK', riskId: 'nope' }, mission);
    expect(invalidRiskCheck).toBe(init);

    const invalidRemediation = reduceMissionState(
      init,
      { type: 'APPLY_REMEDIATION', riskId: 'ops_duplicate_shift', remediation: 'exclude_from_pilot' },
      mission,
    );
    expect(invalidRemediation).toBe(init);

    const attemptedComplete = reduceMissionState(init, { type: 'COMPLETE_MISSION' }, mission);
    expect(attemptedComplete.completed).toBe(false);
  });

  it('invalidates downstream phases ONLY when selecting a different option, NOT when re-selecting the same one', () => {
    const mission = MISSION_BY_ID.operations;
    let state = createInitialMissionState('operations');
    state = reduceMissionState(state, { type: 'SELECT_DECISION', phaseId: 'diagnose', optionId: 'ops_d1_a' }, mission);
    state = reduceMissionState(state, { type: 'COMMIT_DECISION', phaseId: 'diagnose' }, mission);
    state = reduceMissionState(state, { type: 'SELECT_DECISION', phaseId: 'design', optionId: 'ops_d2_a' }, mission);
    state = reduceMissionState(state, { type: 'COMMIT_DECISION', phaseId: 'design' }, mission);
    state = reduceMissionState(state, { type: 'SELECT_DECISION', phaseId: 'orchestrate', optionId: 'ops_d3_a' }, mission);

    // Navigate back to phase 1
    state = reduceMissionState(state, { type: 'GO_TO_PHASE', phaseId: 'diagnose' }, mission);
    expect(state.currentPhase).toBe('diagnose');

    // Re-selecting same diagnose option preserves downstream design decision
    const sameSelect = reduceMissionState(state, { type: 'SELECT_DECISION', phaseId: 'diagnose', optionId: 'ops_d1_a' }, mission);
    expect(sameSelect.decisions.design).toBe('ops_d2_a');

    // Switching design resets orchestrate; switching orchestrate resets release/completed
    const diffDesign = reduceMissionState(state, { type: 'SELECT_DECISION', phaseId: 'design', optionId: 'ops_d2_c' }, mission);
    expect(diffDesign.decisions.orchestrate).toBeUndefined();

    const diffOrch = reduceMissionState(state, { type: 'SELECT_DECISION', phaseId: 'orchestrate', optionId: 'ops_d3_b' }, mission);
    expect(diffOrch.decisions.orchestrate).toBe('ops_d3_b');

    // Switching diagnose option resets design/orchestrate and clears completed
    const diffSelect = reduceMissionState(state, { type: 'SELECT_DECISION', phaseId: 'diagnose', optionId: 'ops_d1_b' }, mission);
    expect(diffSelect.decisions.diagnose).toBe('ops_d1_b');
    expect(diffSelect.decisions.design).toBeUndefined();
    expect(diffSelect.completed).toBe(false);
  });

  it('requires re-running risk checks after applying fix and covers CHANGE_RELEASE_SCOPE + START/RESET/RESTORE', () => {
    const mission = MISSION_BY_ID.operations;
    let state = reduceMissionState(createInitialMissionState('operations'), { type: 'START_MISSION', missionId: 'operations' }, mission);
    state = reduceMissionState(state, { type: 'SELECT_DECISION', phaseId: 'diagnose', optionId: 'ops_d1_a' }, mission);
    state = reduceMissionState(state, { type: 'COMMIT_DECISION', phaseId: 'diagnose' }, mission);
    state = reduceMissionState(state, { type: 'SELECT_DECISION', phaseId: 'design', optionId: 'ops_d2_a' }, mission);
    state = reduceMissionState(state, { type: 'COMMIT_DECISION', phaseId: 'design' }, mission);
    state = reduceMissionState(state, { type: 'SELECT_DECISION', phaseId: 'orchestrate', optionId: 'ops_d3_a' }, mission);
    state = reduceMissionState(state, { type: 'COMMIT_DECISION', phaseId: 'orchestrate' }, mission);

    let arch = deriveArchitecture(state, mission);
    expect(evaluateReleaseReadiness(state, mission, arch)).toBe('unverified');

    // Run checks -> failed -> blocked
    state = reduceMissionState(state, { type: 'RUN_ALL_RISK_CHECKS' }, mission);
    arch = deriveArchitecture(state, mission);
    expect(evaluateReleaseReadiness(state, mission, arch)).toBe('blocked');

    // Apply fix -> fix_applied (graph warning node, still blocked)
    state = reduceMissionState(
      state,
      { type: 'APPLY_REMEDIATION', riskId: 'ops_duplicate_shift', remediation: 'fix_mechanism' },
      mission,
    );
    arch = deriveArchitecture(state, mission);
    const graphWithWarning = buildGraphSnapshot(state, mission, arch);
    expect(graphWithWarning.nodes.some((n) => n.status === 'warning')).toBe(true);
    expect(evaluateReleaseReadiness(state, mission, arch)).toBe('blocked');

    // Pilot scope toggle on and off
    state = reduceMissionState(state, { type: 'CHANGE_RELEASE_SCOPE', pilotMode: true, excludedModules: ['payroll'] }, mission);
    expect(state.releaseState.pilotMode).toBe(true);
    state = reduceMissionState(state, { type: 'CHANGE_RELEASE_SCOPE', pilotMode: false }, mission);
    expect(state.releaseState.pilotMode).toBe(false);

    // Fix ops_rate_change -> re-run all checks -> release_ready
    state = reduceMissionState(
      state,
      { type: 'APPLY_REMEDIATION', riskId: 'ops_rate_change', remediation: 'fix_mechanism' },
      mission,
    );
    state = reduceMissionState(state, { type: 'RUN_ALL_RISK_CHECKS' }, mission);
    arch = deriveArchitecture(state, mission);
    expect(evaluateReleaseReadiness(state, mission, arch)).toBe('release_ready');

    // Restore valid session vs invalid session, then reset
    const restored = reduceMissionState(createInitialMissionState('operations'), { type: 'RESTORE_SESSION', payload: state }, mission);
    expect(restored.decisions.diagnose).toBe('ops_d1_a');

    const ignoredRestore = reduceMissionState(restored, { type: 'RESTORE_SESSION', payload: { bogus: true } }, mission);
    expect(ignoredRestore).toBe(restored);

    const reset = reduceMissionState(restored, { type: 'RESET_MISSION' }, mission);
    expect(reset.decisions.diagnose).toBeUndefined();
  });

  it('evaluates zero-applicable-risk edge cases & unknown rule branches safely', () => {
    const customMission = { ...MISSION_BY_ID.operations, risks: [] };
    const state = createInitialMissionState('operations');
    const arch = deriveArchitecture(state, customMission);
    expect(evaluateReleaseReadiness(state, customMission, arch)).toBe('release_ready');
    expect(
      evaluateReleaseReadiness(
        { ...state, releaseState: { ...state.releaseState, pilotMode: true } },
        customMission,
        arch,
      ),
    ).toBe('pilot_ready');

    const unknownRisk: RiskDefinition = {
      id: 'unknown_r',
      title: 'x',
      description: 'x',
      severity: 'minor',
      applicabilityRuleId: 'unknown_rule_id',
      testScenarioId: 'X',
      availableRemediations: ['fix_mechanism'],
      fixLabel: 'x',
      provenance: 'simulated',
      evidenceIds: [],
    };
    expect(isRiskApplicable(unknownRisk, arch)).toBe(false);

    const pilotState = createInitialMissionState('operations');
    const mission = MISSION_BY_ID.operations;
    const s1 = reduceMissionState(pilotState, { type: 'SELECT_DECISION', phaseId: 'diagnose', optionId: 'ops_d1_c' }, mission);
    const s2 = reduceMissionState(s1, { type: 'COMMIT_DECISION', phaseId: 'diagnose' }, mission);
    const s3 = reduceMissionState(s2, { type: 'SELECT_DECISION', phaseId: 'design', optionId: 'ops_d2_b' }, mission);
    const s4 = reduceMissionState(s3, { type: 'COMMIT_DECISION', phaseId: 'design' }, mission);
    const s5 = reduceMissionState(s4, { type: 'SELECT_DECISION', phaseId: 'orchestrate', optionId: 'ops_d3_a' }, mission);
    const s6 = reduceMissionState(s5, { type: 'COMMIT_DECISION', phaseId: 'orchestrate' }, mission);
    const excluded = reduceMissionState(s6, { type: 'APPLY_REMEDIATION', riskId: 'ops_finance_consistency', remediation: 'exclude_from_pilot' }, mission);
    const archEx = deriveArchitecture(excluded, mission);
    expect(getApplicableRisks(mission, archEx).some((r) => r.id === 'ops_finance_consistency')).toBe(false);
  });

  it('rejects malformed, invalid-phase, unknown-option, or incomplete persisted payloads', () => {
    const mission = MISSION_BY_ID.operations;
    const base = createInitialMissionState('operations');

    expect(validateStoredMissionState(null, 'operations', mission)).toBeNull();
    expect(validateStoredMissionState({ schemaVersion: 999, missionId: 'operations' }, 'operations', mission)).toBeNull();
    expect(validateStoredMissionState({ ...base, missionId: 'scale' }, 'operations', mission)).toBeNull();
    expect(validateStoredMissionState({ ...base, currentPhase: 'invalid' }, 'operations', mission)).toBeNull();
    expect(validateStoredMissionState({ ...base, completed: 'yes' }, 'operations', mission)).toBeNull();
    expect(validateStoredMissionState({ ...base, decisions: null }, 'operations', mission)).toBeNull();
    expect(validateStoredMissionState({ ...base, decisions: { release: 'ops_d1_a' } }, 'operations', mission)).toBeNull();
    expect(validateStoredMissionState({ ...base, decisions: { diagnose: 123 } }, 'operations', mission)).toBeNull();
    expect(validateStoredMissionState({ ...base, decisions: { diagnose: 'wrong_opt' } }, 'operations', mission)).toBeNull();
    expect(validateStoredMissionState({ ...base, committedPhases: 'bad' }, 'operations', mission)).toBeNull();
    expect(validateStoredMissionState({ ...base, releaseState: null }, 'operations', mission)).toBeNull();
    expect(validateStoredMissionState({ ...base, sandboxState: { operations: null } }, 'operations', mission)).toBeNull();
    expect(validateStoredMissionState(base, 'operations', mission)).toEqual(base);
  });

  it('QA-002: cascading invalidation preserves unfixed failed B, invalidates stale verified B, and resets excluded module on re-enable', () => {
    // 1. Two failed risks in Intelligence: fixing A keeps failed status on unfixed B
    const intel = MISSION_BY_ID.intelligence;
    let iState = createInitialMissionState('intelligence');
    iState = reduceMissionState(iState, { type: 'SELECT_DECISION', phaseId: 'diagnose', optionId: 'intel_d1_c' }, intel);
    iState = reduceMissionState(iState, { type: 'COMMIT_DECISION', phaseId: 'diagnose' }, intel);
    iState = reduceMissionState(iState, { type: 'SELECT_DECISION', phaseId: 'design', optionId: 'intel_d2_b' }, intel);
    iState = reduceMissionState(iState, { type: 'COMMIT_DECISION', phaseId: 'design' }, intel);
    iState = reduceMissionState(iState, { type: 'SELECT_DECISION', phaseId: 'orchestrate', optionId: 'intel_d3_c' }, intel);
    iState = reduceMissionState(iState, { type: 'COMMIT_DECISION', phaseId: 'orchestrate' }, intel);
    iState = reduceMissionState(iState, { type: 'RUN_ALL_RISK_CHECKS' }, intel);

    expect(iState.releaseState.risks.intel_duplicate_confirm?.status).toBe('failed');
    expect(iState.releaseState.risks.intel_invalid_data?.status).toBe('failed');

    // Fix risk A -> risk A is fix_applied (NOT verified!), unfixed risk B stays failed
    iState = reduceMissionState(
      iState,
      { type: 'APPLY_REMEDIATION', riskId: 'intel_duplicate_confirm', remediation: 'fix_mechanism' },
      intel,
    );
    expect(iState.releaseState.risks.intel_duplicate_confirm?.status).toBe('fix_applied');
    expect(iState.releaseState.risks.intel_invalid_data?.status).toBe('failed');
    let iArch = deriveArchitecture(iState, intel);
    expect(evaluateReleaseReadiness(iState, intel, iArch)).toBe('blocked');

    // Completing with blocking risks remains blocked, never release_ready
    const blockedCompleted = reduceMissionState(iState, { type: 'COMPLETE_MISSION' }, intel);
    iArch = deriveArchitecture(blockedCompleted, intel);
    expect(evaluateReleaseReadiness(blockedCompleted, intel, iArch)).toBe('blocked');

    // 2. Operations exclude_from_pilot -> pilot_ready; re-enabling module -> requires fresh verification
    const ops = MISSION_BY_ID.operations;
    let oState = createInitialMissionState('operations');
    oState = reduceMissionState(oState, { type: 'SELECT_DECISION', phaseId: 'diagnose', optionId: 'ops_d1_c' }, ops);
    oState = reduceMissionState(oState, { type: 'COMMIT_DECISION', phaseId: 'diagnose' }, ops);
    oState = reduceMissionState(oState, { type: 'SELECT_DECISION', phaseId: 'design', optionId: 'ops_d2_b' }, ops);
    oState = reduceMissionState(oState, { type: 'COMMIT_DECISION', phaseId: 'design' }, ops);
    oState = reduceMissionState(oState, { type: 'SELECT_DECISION', phaseId: 'orchestrate', optionId: 'ops_d3_a' }, ops);
    oState = reduceMissionState(oState, { type: 'COMMIT_DECISION', phaseId: 'orchestrate' }, ops);

    // Fix ops_duplicate_shift and ops_rate_change, verify all except finance, then exclude finance
    oState = reduceMissionState(oState, { type: 'APPLY_REMEDIATION', riskId: 'ops_duplicate_shift', remediation: 'fix_mechanism' }, ops);
    oState = reduceMissionState(oState, { type: 'APPLY_REMEDIATION', riskId: 'ops_rate_change', remediation: 'fix_mechanism' }, ops);
    oState = reduceMissionState(oState, { type: 'APPLY_REMEDIATION', riskId: 'ops_finance_consistency', remediation: 'exclude_from_pilot' }, ops);
    oState = reduceMissionState(oState, { type: 'RUN_ALL_RISK_CHECKS' }, ops);

    let oArch = deriveArchitecture(oState, ops);
    expect(evaluateReleaseReadiness(oState, ops, oArch)).toBe('pilot_ready');

    // Re-enable full scope (excludedModules cleared) -> stale verified risks invalidated + finance unverified again
    oState = reduceMissionState(oState, { type: 'CHANGE_RELEASE_SCOPE', pilotMode: false }, ops);
    oArch = deriveArchitecture(oState, ops);
    expect(getApplicableRisks(ops, oArch).some((r) => r.id === 'ops_finance_consistency')).toBe(true);
    expect(oState.releaseState.risks.ops_finance_consistency?.status).toBe('unverified');
    expect(oState.releaseState.risks.ops_duplicate_shift?.status).toBe('fix_applied');
    expect(evaluateReleaseReadiness(oState, ops, oArch)).not.toBe('release_ready');
  });
});
