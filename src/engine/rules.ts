import type {
  AgentMode,
  DeliveryMode,
  DerivedArchitecture,
  MissionDefinition,
  MissionState,
  PhaseId,
  ProductScope,
  RiskDefinition,
  SpecClarity,
  SystemComplexity,
  VerificationContour,
} from './types';

const PHASE_ORDER: PhaseId[] = ['diagnose', 'design', 'orchestrate'];

export function deriveArchitecture(
  state: MissionState,
  definition: MissionDefinition,
): DerivedArchitecture {
  let priority = 'not_selected';
  let scope: ProductScope = 'focused';
  let complexity: SystemComplexity = 'low';
  let specClarity: SpecClarity = 'preliminary';
  let verificationContour: VerificationContour = 'limited';
  let agentMode: AgentMode = 'single_proto';
  let deliveryMode: DeliveryMode = 'mvp';

  const moduleSet = new Set<string>();
  let roles: string[] = [];
  const controlSet = new Set<string>();

  for (const phaseId of PHASE_ORDER) {
    const selectedOptionId = state.decisions[phaseId];
    if (!selectedOptionId) continue;

    const scene = definition.scenes.find((s) => s.id === phaseId);
    const option = scene?.options.find((o) => o.id === selectedOptionId);
    if (!option) continue;

    for (const effect of option.effects) {
      switch (effect.type) {
        case 'set_priority':
          priority = effect.priority;
          break;
        case 'set_scope':
          scope = effect.scope;
          break;
        case 'set_complexity':
          complexity = effect.complexity;
          break;
        case 'set_spec_clarity':
          specClarity = effect.clarity;
          break;
        case 'set_verification_contour':
          verificationContour = effect.contour;
          break;
        case 'set_agent_mode':
          agentMode = effect.mode;
          break;
        case 'set_delivery_mode':
          deliveryMode = effect.mode;
          break;
        case 'enable_module':
          moduleSet.add(effect.moduleId);
          break;
        case 'set_roles':
          roles = [...effect.roles];
          break;
        case 'add_control':
          controlSet.add(effect.control);
          break;
      }
    }
  }

  const excludedSet = new Set(state.releaseState.excludedModules);
  const activeModules = Array.from(moduleSet)
    .filter((mod) => !excludedSet.has(mod))
    .sort();
  const controls = Array.from(controlSet).sort();
  const fixedSorted = [...state.releaseState.fixedRiskIds].sort();
  const excludedSorted = Array.from(excludedSet).sort();

  const fingerprintParts = [
    definition.id,
    `d1:${state.decisions.diagnose ?? 'none'}`,
    `d2:${state.decisions.design ?? 'none'}`,
    `d3:${state.decisions.orchestrate ?? 'none'}`,
    `mods:${activeModules.join(',')}`,
    `pilot:${state.releaseState.pilotMode ? '1' : '0'}`,
    `excl:${excludedSorted.join(',')}`,
    `fix:${fixedSorted.join(',')}`,
  ];

  return {
    priority,
    scope,
    complexity,
    specClarity,
    verificationContour,
    agentMode,
    deliveryMode,
    activeModules,
    roles,
    controls,
    pilotMode: state.releaseState.pilotMode,
    excludedModules: excludedSorted,
    configurationFingerprint: fingerprintParts.join('|'),
  };
}

export function isRiskApplicable(
  risk: RiskDefinition,
  arch: DerivedArchitecture,
): boolean {
  if (risk.excludableModuleId && arch.excludedModules.includes(risk.excludableModuleId)) {
    return false;
  }

  switch (risk.applicabilityRuleId) {
    case 'always':
      return true;
    case 'has_shifts_module':
      return arch.activeModules.includes('shifts');
    case 'has_payroll_module':
      return arch.activeModules.includes('payroll');
    case 'has_finance_module':
      return arch.activeModules.includes('finance');
    case 'has_roles_access_module':
      return arch.activeModules.includes('roles_access');
    case 'has_multi_store':
      return arch.activeModules.includes('multi_store');
    case 'has_roles_or_pos':
      return (
        arch.activeModules.includes('roles_access') ||
        arch.activeModules.includes('seller_pos')
      );
    case 'has_loyalty_module':
      return arch.activeModules.includes('loyalty_engine');
    case 'has_parallel_contracts':
      return arch.activeModules.includes('parallel_contracts');
    case 'has_draft_confirm':
      return arch.deliveryMode === 'draft_confirm';
    case 'has_confirm_or_auto':
      return (
        arch.deliveryMode === 'draft_confirm' ||
        (arch.deliveryMode === 'auto_rules' && !arch.excludedModules.includes('auto_policy'))
      );
    case 'has_auto_rules':
      return (
        arch.deliveryMode === 'auto_rules' && !arch.excludedModules.includes('auto_policy')
      );
    default:
      return false;
  }
}

export function getApplicableRisks(
  definition: MissionDefinition,
  arch: DerivedArchitecture,
): RiskDefinition[] {
  return definition.risks.filter((risk) => isRiskApplicable(risk, arch));
}
