import { describe, expect, it } from 'vitest';
import { MISSION_BY_ID } from '../../src/data/missions';
import { createInitialMissionState, reduceMissionState } from '../../src/engine/reducer';
import { deriveArchitecture } from '../../src/engine/rules';
import {
  createInitialOperationsSandbox,
  reduceOperationsSandbox,
  runOperationsRiskCheck,
} from '../../src/engine/sandboxes/operations';
import {
  createInitialScaleSandbox,
  reduceScaleSandbox,
  runScaleRiskCheck,
} from '../../src/engine/sandboxes/scale';
import {
  createInitialIntelligenceSandbox,
  reduceIntelligenceSandbox,
  runIntelligenceRiskCheck,
} from '../../src/engine/sandboxes/intelligence';

describe('Release Gate Sandboxes Integration Regressions', () => {
  it('OPS-01..03: exercises Operations sandbox actions, duplicate prevention, and all risk checks', () => {
    const mission = MISSION_BY_ID.operations;
    let state = createInitialMissionState('operations');
    state = reduceMissionState(state, { type: 'SELECT_DECISION', phaseId: 'diagnose', optionId: 'ops_d1_c' }, mission);
    state = reduceMissionState(state, { type: 'COMMIT_DECISION', phaseId: 'diagnose' }, mission);
    state = reduceMissionState(state, { type: 'SELECT_DECISION', phaseId: 'design', optionId: 'ops_d2_c' }, mission);
    state = reduceMissionState(state, { type: 'COMMIT_DECISION', phaseId: 'design' }, mission);
    state = reduceMissionState(state, { type: 'SELECT_DECISION', phaseId: 'orchestrate', optionId: 'ops_d3_a' }, mission);
    state = reduceMissionState(state, { type: 'COMMIT_DECISION', phaseId: 'orchestrate' }, mission);

    // Via main reducer action
    state = reduceMissionState(state, { type: 'OPERATIONS_SANDBOX', action: { type: 'ADD_SHIFT' } }, mission);
    expect(state.sandboxState.operations.shifts).toHaveLength(1);
    state = reduceMissionState(state, { type: 'OPERATIONS_SANDBOX', action: { type: 'ATTEMPT_DUPLICATE_SHIFT' } }, mission);
    expect(state.sandboxState.operations.shifts).toHaveLength(2);
    state = reduceMissionState(state, { type: 'OPERATIONS_SANDBOX', action: { type: 'RESET_SANDBOX' } }, mission);
    expect(state.sandboxState.operations.shifts).toHaveLength(0);

    // Cross-mission guard
    expect(reduceMissionState(state, { type: 'SCALE_SANDBOX', action: { type: 'ALLOWED_SELLER_SALE' } }, mission)).toBe(state);

    // Direct sandbox checks with & without fixes across all 4 risks
    let sb = createInitialOperationsSandbox();
    sb = reduceOperationsSandbox(sb, { type: 'ADD_SHIFT' }, ['ops_duplicate_shift']);
    const blockedDup = reduceOperationsSandbox(sb, { type: 'ADD_SHIFT' }, ['ops_duplicate_shift']);
    expect(blockedDup.shifts).toHaveLength(1);

    const arch = deriveArchitecture(state, mission);
    expect(runOperationsRiskCheck('ops_rate_change', arch, [], sb).result.passed).toBe(false);
    expect(runOperationsRiskCheck('ops_rate_change', arch, ['ops_rate_change'], sb).result.passed).toBe(true);
    expect(runOperationsRiskCheck('ops_finance_consistency', arch, [], sb).result.passed).toBe(false);
    expect(runOperationsRiskCheck('ops_finance_consistency', arch, ['ops_finance_consistency'], sb).result.passed).toBe(true);
    expect(runOperationsRiskCheck('ops_role_access', arch, [], sb).result.passed).toBe(false);
    expect(runOperationsRiskCheck('ops_role_access', arch, ['ops_role_access'], sb).result.passed).toBe(true);
    expect(runOperationsRiskCheck('unknown_risk', arch, [], sb).result.passed).toBe(false);
  });

  it('SCALE-01..03: exercises role/store switching, cross-store isolation, contracts, and double bonus', () => {
    const mission = MISSION_BY_ID.scale;
    let state = createInitialMissionState('scale');
    state = reduceMissionState(state, { type: 'SELECT_DECISION', phaseId: 'diagnose', optionId: 'scale_d1_c' }, mission);
    state = reduceMissionState(state, { type: 'COMMIT_DECISION', phaseId: 'diagnose' }, mission);
    state = reduceMissionState(state, { type: 'SELECT_DECISION', phaseId: 'design', optionId: 'scale_d2_b' }, mission);
    state = reduceMissionState(state, { type: 'COMMIT_DECISION', phaseId: 'design' }, mission);
    state = reduceMissionState(state, { type: 'SELECT_DECISION', phaseId: 'orchestrate', optionId: 'scale_d3_b' }, mission);
    state = reduceMissionState(state, { type: 'COMMIT_DECISION', phaseId: 'orchestrate' }, mission);

    // Via main reducer
    state = reduceMissionState(state, { type: 'SCALE_SANDBOX', action: { type: 'SET_ROLE', role: 'manager' } }, mission);
    state = reduceMissionState(state, { type: 'SCALE_SANDBOX', action: { type: 'SET_STORE', store: 'store_02' } }, mission);
    state = reduceMissionState(state, { type: 'SCALE_SANDBOX', action: { type: 'ALLOWED_SELLER_SALE' } }, mission);
    state = reduceMissionState(state, { type: 'SCALE_SANDBOX', action: { type: 'ATTEMPT_CROSS_STORE_READ' } }, mission);
    state = reduceMissionState(state, { type: 'SCALE_SANDBOX', action: { type: 'ATTEMPT_MANAGER_OVERRIDE' } }, mission);
    state = reduceMissionState(state, { type: 'SCALE_SANDBOX', action: { type: 'RESET_SANDBOX' } }, mission);
    expect(state.sandboxState.scale.activeRole).toBe('seller');

    // Seller & client edge checks
    let sb = createInitialScaleSandbox();
    sb = reduceScaleSandbox(sb, { type: 'SET_ROLE', role: 'client' }, []);
    expect(sb.activeRole).toBe('client');
    const overrideFail = reduceScaleSandbox(sb, { type: 'ATTEMPT_MANAGER_OVERRIDE' }, []);
    expect(overrideFail.lastActionLog).toContain('ДЕФЕКТ ОБНАРУЖЕН');
    const overridePass = reduceScaleSandbox(sb, { type: 'ATTEMPT_MANAGER_OVERRIDE' }, ['scale_role_boundary']);
    expect(overridePass.lastActionLog).toContain('ЗАЩИТА СРАБОТАЛА');

    const arch = deriveArchitecture(state, mission);
    expect(runScaleRiskCheck('scale_cross_store', arch, [], sb).result.passed).toBe(false);
    expect(runScaleRiskCheck('scale_cross_store', arch, ['scale_cross_store'], sb).result.passed).toBe(true);
    expect(runScaleRiskCheck('scale_role_boundary', arch, [], sb).result.passed).toBe(false);
    expect(runScaleRiskCheck('scale_role_boundary', arch, ['scale_role_boundary'], sb).result.passed).toBe(true);
    expect(runScaleRiskCheck('scale_double_bonus', arch, [], sb).result.passed).toBe(false);
    expect(runScaleRiskCheck('scale_double_bonus', arch, ['scale_double_bonus'], sb).result.passed).toBe(true);
    expect(runScaleRiskCheck('scale_data_contract', arch, [], sb).result.passed).toBe(false);
    expect(runScaleRiskCheck('scale_data_contract', arch, ['scale_data_contract'], sb).result.passed).toBe(true);
    expect(runScaleRiskCheck('unknown_risk', arch, [], sb).result.passed).toBe(false);
  });

  it('INTEL-01..06: verifies Our Finance lifecycle, unsafe leaks without guards, and auto-rules risk checks', () => {
    const guards = [
      'intel_invalid_data',
      'intel_cancel_write',
      'intel_duplicate_confirm',
      'intel_unauthorized_write',
      'intel_recovery',
    ];

    const mission = MISSION_BY_ID.intelligence;
    let state = createInitialMissionState('intelligence');
    state = reduceMissionState(state, { type: 'SELECT_DECISION', phaseId: 'diagnose', optionId: 'intel_d1_c' }, mission);
    state = reduceMissionState(state, { type: 'COMMIT_DECISION', phaseId: 'diagnose' }, mission);
    state = reduceMissionState(state, { type: 'SELECT_DECISION', phaseId: 'design', optionId: 'intel_d2_c' }, mission);
    state = reduceMissionState(state, { type: 'COMMIT_DECISION', phaseId: 'design' }, mission);
    state = reduceMissionState(state, { type: 'SELECT_DECISION', phaseId: 'orchestrate', optionId: 'intel_d3_a' }, mission);
    state = reduceMissionState(state, { type: 'COMMIT_DECISION', phaseId: 'orchestrate' }, mission);

    // Via main reducer
    state = reduceMissionState(state, { type: 'INTELLIGENCE_SANDBOX', action: { type: 'PREPARE_VALID_DRAFT' } }, mission);
    state = reduceMissionState(state, { type: 'INTELLIGENCE_SANDBOX', action: { type: 'RESET_SANDBOX' } }, mission);
    expect(state.sandboxState.intelligence.draftStatus).toBe('idle');

    // Edge guard messages
    const idleSb = createInitialIntelligenceSandbox();
    expect(reduceIntelligenceSandbox(idleSb, { type: 'CANCEL_DRAFT' }, [], 'preliminary').lastActionLog).toContain('Нет активного');
    expect(reduceIntelligenceSandbox(idleSb, { type: 'CONFIRM_DRAFT' }, [], 'preliminary').lastActionLog).toContain('Сначала подготовьте');
    expect(reduceIntelligenceSandbox(idleSb, { type: 'REPEAT_CONFIRM' }, [], 'preliminary').lastActionLog).toContain('Повторное подтверждение тестируется');
    expect(reduceIntelligenceSandbox(idleSb, { type: 'ROLLBACK_LAST_ENTRY' }, [], 'preliminary').lastActionLog).toContain('нет записей');

    // Leak without cancel guard
    let leakSb = reduceIntelligenceSandbox(idleSb, { type: 'PREPARE_VALID_DRAFT' }, [], 'preliminary');
    leakSb = reduceIntelligenceSandbox(leakSb, { type: 'CANCEL_DRAFT' }, [], 'preliminary');
    expect(leakSb.ledgerEntries).toHaveLength(1);

    // Duplicate confirm defect when unfixed + recovery fail when unfixed
    let dupSb = reduceIntelligenceSandbox(idleSb, { type: 'PREPARE_VALID_DRAFT' }, [], 'preliminary');
    dupSb = reduceIntelligenceSandbox(dupSb, { type: 'CONFIRM_DRAFT' }, [], 'preliminary');
    dupSb = reduceIntelligenceSandbox(dupSb, { type: 'CONFIRM_DRAFT' }, [], 'preliminary'); // calls REPEAT_CONFIRM
    expect(dupSb.ledgerEntries).toHaveLength(2);
    const recoveryFail = reduceIntelligenceSandbox(dupSb, { type: 'ROLLBACK_LAST_ENTRY' }, [], 'preliminary');
    expect(recoveryFail.lastActionLog).toContain('нет безопасного отката');

    // Auto out-of-policy without fix writes entry, then rollback with fix trims it
    const autoWrite = reduceIntelligenceSandbox(idleSb, { type: 'TRIGGER_OUT_OF_POLICY_AUTO' }, [], 'preliminary');
    expect(autoWrite.ledgerEntries).toHaveLength(1);
    const rolledBack = reduceIntelligenceSandbox(autoWrite, { type: 'ROLLBACK_LAST_ENTRY' }, guards, 'formalized');
    expect(rolledBack.ledgerEntries).toHaveLength(0);

    // Direct runIntelligenceRiskCheck across all 5 risks (fail + pass)
    const arch = deriveArchitecture(state, mission);
    expect(runIntelligenceRiskCheck('intel_invalid_data', arch, [], idleSb).result.passed).toBe(false);
    expect(runIntelligenceRiskCheck('intel_invalid_data', arch, guards, idleSb).result.passed).toBe(true);
    expect(runIntelligenceRiskCheck('intel_cancel_write', arch, [], idleSb).result.passed).toBe(false);
    expect(runIntelligenceRiskCheck('intel_cancel_write', arch, guards, idleSb).result.passed).toBe(true);
    expect(runIntelligenceRiskCheck('intel_duplicate_confirm', arch, [], idleSb).result.passed).toBe(false);
    expect(runIntelligenceRiskCheck('intel_duplicate_confirm', arch, guards, idleSb).result.passed).toBe(true);
    expect(runIntelligenceRiskCheck('intel_unauthorized_write', arch, [], idleSb).result.passed).toBe(false);
    expect(runIntelligenceRiskCheck('intel_unauthorized_write', arch, guards, idleSb).result.passed).toBe(true);
    expect(runIntelligenceRiskCheck('intel_recovery', arch, [], idleSb).result.passed).toBe(false);
    expect(runIntelligenceRiskCheck('intel_recovery', arch, guards, idleSb).result.passed).toBe(true);
    expect(runIntelligenceRiskCheck('unknown_risk', arch, [], idleSb).result.passed).toBe(false);

    // defer_release through reducer
    const deferred = reduceMissionState(
      state,
      { type: 'APPLY_REMEDIATION', riskId: 'intel_duplicate_confirm', remediation: 'defer_release' },
      mission,
    );
    expect(deferred.releaseState.releaseDeferred).toBe(true);
  });
});
