import type {
  CompetencyId,
  DecisionSummary,
  MissionDefinition,
  MissionReport,
  MissionState,
  PhaseId,
  TradeoffSummary,
  VerificationResult,
} from './types';
import { deriveArchitecture, getApplicableRisks } from './rules';
import { buildGraphSnapshot } from './graph';
import { evaluateReleaseReadiness, getUnresolvedRiskIds } from './readiness';

const DECISION_PHASES: PhaseId[] = ['diagnose', 'design', 'orchestrate'];

export function generateReport(
  state: MissionState,
  definition: MissionDefinition,
): MissionReport {
  const arch = deriveArchitecture(state, definition);
  const graph = buildGraphSnapshot(state, definition, arch);
  const readiness = evaluateReleaseReadiness(state, definition, arch);
  const unresolvedRiskIds = getUnresolvedRiskIds(state, definition, arch);
  const applicableRisks = getApplicableRisks(definition, arch);

  const decisions: DecisionSummary[] = [];
  const tradeoffs: TradeoffSummary[] = [];
  const competencySet = new Set<CompetencyId>();
  const evidenceSet = new Set<string>(definition.evidenceIds);

  for (const phaseId of DECISION_PHASES) {
    const scene = definition.scenes.find((s) => s.id === phaseId);
    const chosenId = state.decisions[phaseId];
    const option = scene?.options.find((o) => o.id === chosenId);
    if (!scene || !option) continue;

    const override = option.contextualLabel?.(state.decisions);
    const title = override?.title ?? option.title;
    const description = override?.description ?? option.description;

    decisions.push({
      phaseId,
      phaseTitle: scene.title,
      optionId: option.id,
      optionTitle: title,
      description,
    });

    tradeoffs.push({
      phaseId,
      choiceTitle: title,
      advantages: option.advantages,
      tradeoffs: option.tradeoffs,
    });

    for (const comp of option.competencyIds) {
      competencySet.add(comp);
    }
    for (const evId of option.evidenceIds ?? []) {
      evidenceSet.add(evId);
    }
  }

  // Release Gate decision summary & quality_ownership competency
  const verificationResults: VerificationResult[] = [];
  for (const risk of applicableRisks) {
    const rState = state.releaseState.risks[risk.id];
    if (rState?.verification) {
      verificationResults.push(rState.verification);
    }
  }

  decisions.push({
    phaseId: 'release',
    phaseTitle: 'Release Gate: приёмка и проверки',
    optionId: readiness,
    optionTitle:
      readiness === 'release_ready'
        ? 'Подтверждён релизный контур симуляции'
        : readiness === 'pilot_ready'
          ? 'Ограниченный пилот (исключён риск из скоупа)'
          : readiness === 'blocked'
            ? 'Выпуск остановлен до закрытия критических рисков'
            : 'Проверки не завершены',
    description: `Проведено проверок: ${verificationResults.length}. Нерешённых рисков: ${unresolvedRiskIds.length}.`,
  });

  if (verificationResults.length > 0 || state.releaseState.releaseDeferred) {
    competencySet.add('quality_ownership');
  }

  // Ensure minimum 3 competencies per mission (always satisfied by the 3 decision phases + mission baseline)
  if (competencySet.size < 3) {
    for (const comp of definition.competencyIds) {
      competencySet.add(comp);
      if (competencySet.size >= 3) break;
    }
  }

  return {
    missionId: definition.id,
    missionTitle: definition.title,
    architecture: arch,
    decisions,
    graph,
    readiness,
    tradeoffs,
    verificationResults,
    unresolvedRiskIds,
    competencyIds: Array.from(competencySet),
    evidenceIds: Array.from(evidenceSet),
    simulationDisclaimer:
      'Результат симуляции: отражает последствия выбранной в Mission Control конфигурации и не является отчётом о реальном инциденте или готовности действующего бизнеса.',
  };
}
