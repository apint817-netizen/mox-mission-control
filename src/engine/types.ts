export type MissionId = 'operations' | 'scale' | 'intelligence';

export type PhaseId = 'diagnose' | 'design' | 'orchestrate' | 'release';

export type CompetencyId =
  | 'business_thinking'
  | 'product_design'
  | 'systems_thinking'
  | 'ai_orchestration'
  | 'quality_ownership';

export type ProductScope = 'focused' | 'expanded';
export type SystemComplexity = 'low' | 'medium' | 'high';
export type SpecClarity = 'preliminary' | 'formalized';
export type VerificationContour = 'limited' | 'extended';

export type ReleaseReadiness = 'unverified' | 'blocked' | 'pilot_ready' | 'release_ready';

export type AgentMode = 'single_proto' | 'spec_seq' | 'split_qa' | 'contracts_parallel';

export type DeliveryMode =
  | 'mvp'
  | 'unified'
  | 'phased_pilot'
  | 'manual_assist'
  | 'draft_confirm'
  | 'auto_rules';

export type DecisionEffect =
  | { type: 'set_priority'; priority: string }
  | { type: 'set_scope'; scope: ProductScope }
  | { type: 'set_complexity'; complexity: SystemComplexity }
  | { type: 'set_spec_clarity'; clarity: SpecClarity }
  | { type: 'set_verification_contour'; contour: VerificationContour }
  | { type: 'set_agent_mode'; mode: AgentMode }
  | { type: 'set_delivery_mode'; mode: DeliveryMode }
  | { type: 'enable_module'; moduleId: string }
  | { type: 'set_roles'; roles: string[] }
  | { type: 'add_control'; control: string };

export interface DecisionOption {
  id: string;
  title: string;
  description: string;
  advantages: string[];
  tradeoffs: string[];
  effects: DecisionEffect[];
  competencyIds: CompetencyId[];
  evidenceIds?: string[];
  /** Optional dynamic override for description/advantages when upstream decisions change context */
  contextualLabel?: (selectedDecisions: Partial<Record<PhaseId, string>>) => {
    title?: string;
    description?: string;
  };
}

export interface SceneDefinition {
  id: PhaseId;
  stepNumber: string;
  title: string;
  subtitle: string;
  context: string;
  objective: string;
  options: DecisionOption[];
}

export type RiskStatus = 'unverified' | 'failed' | 'fix_applied' | 'verified';

export type RemediationKind = 'fix_mechanism' | 'exclude_from_pilot' | 'defer_release';

export interface RiskDefinition {
  id: string;
  title: string;
  description: string;
  severity: 'critical' | 'major' | 'minor';
  applicabilityRuleId: string;
  testScenarioId: string;
  availableRemediations: RemediationKind[];
  excludableModuleId?: string;
  fixLabel: string;
  excludeLabel?: string;
  provenance: 'simulated' | 'verified_historical';
  evidenceIds: string[];
}

export interface VerificationResult {
  riskId: string;
  configurationFingerprint: string;
  expected: string;
  observed: string;
  passed: boolean;
}

export interface RiskState {
  riskId: string;
  status: RiskStatus;
  remediationApplied?: RemediationKind;
  verification?: VerificationResult;
}

export type GraphNodeKind = 'actor' | 'process' | 'module' | 'data' | 'agent' | 'control' | 'risk';

export type GraphNodeStatus = 'active' | 'unverified' | 'warning' | 'blocked' | 'verified';

export interface GraphNode {
  id: string;
  kind: GraphNodeKind;
  label: string;
  description: string;
  status: GraphNodeStatus;
}

export type GraphEdgeKind =
  | 'data_flow'
  | 'dependency'
  | 'permission'
  | 'execution'
  | 'verification';

export interface GraphEdge {
  id: string;
  sourceId: string;
  targetId: string;
  kind: GraphEdgeKind;
  label: string;
}

export interface GraphSnapshot {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface OperationsSandboxState {
  shifts: Array<{ id: string; employee: string; date: string; rate: number }>;
  lastActionLog: string;
  duplicateTested: boolean;
  rateTested: boolean;
  financeTested: boolean;
  roleTested: boolean;
}

export interface ScaleSandboxState {
  activeRole: 'seller' | 'manager' | 'client';
  activeStore: 'store_01' | 'store_02';
  loyaltyBonusCount: number;
  crossStoreTested: boolean;
  roleBoundaryTested: boolean;
  doubleBonusTested: boolean;
  contractTested: boolean;
  lastActionLog: string;
}

export interface IntelligenceSandboxState {
  draftStatus: 'idle' | 'draft_ready' | 'cancelled' | 'confirmed';
  draftPayload: { amount: number; category: string; date: string; valid: boolean } | null;
  ledgerEntries: Array<{ id: string; amount: number; category: string; date: string }>;
  invalidTested: boolean;
  cancelTested: boolean;
  duplicateConfirmTested: boolean;
  autoWriteTested: boolean;
  recoveryTested: boolean;
  lastActionLog: string;
}

export interface SandboxState {
  operations: OperationsSandboxState;
  scale: ScaleSandboxState;
  intelligence: IntelligenceSandboxState;
}

export interface ReleaseState {
  pilotMode: boolean;
  excludedModules: string[];
  releaseDeferred: boolean;
  fixedRiskIds: string[];
  risks: Record<string, RiskState>;
}

export interface MissionState {
  schemaVersion: number;
  missionId: MissionId;
  currentPhase: PhaseId;
  decisions: Partial<Record<PhaseId, string>>;
  committedPhases: PhaseId[];
  releaseState: ReleaseState;
  sandboxState: SandboxState;
  completed: boolean;
  lastChangeSummary: string;
}

export interface EvidenceRecord {
  id: string;
  projectId: string;
  title: string;
  claim: string;
  verificationStatus: 'owner_confirmed' | 'artifact_verified' | 'not_verified';
  environment: 'production' | 'local' | 'development' | 'not_applicable';
  sourceDescription: string;
  publicUrl?: string;
  publicationApproved: boolean;
}

export interface CompetencyDefinition {
  id: CompetencyId;
  title: string;
  summary: string;
  evidenceIds: string[];
}

export interface MissionDefinition {
  id: MissionId;
  code: string;
  title: string;
  shortTag: string;
  subtitle: string;
  realBasisTitle: string;
  realBasisStatus: string;
  businessContext: string;
  disclaimer: string;
  scenes: SceneDefinition[];
  risks: RiskDefinition[];
  evidenceIds: string[];
  competencyIds: CompetencyId[];
}

export interface DerivedArchitecture {
  priority: string;
  scope: ProductScope;
  complexity: SystemComplexity;
  specClarity: SpecClarity;
  verificationContour: VerificationContour;
  agentMode: AgentMode;
  deliveryMode: DeliveryMode;
  activeModules: string[];
  roles: string[];
  controls: string[];
  pilotMode: boolean;
  excludedModules: string[];
  configurationFingerprint: string;
}

export interface DecisionSummary {
  phaseId: PhaseId;
  phaseTitle: string;
  optionId: string;
  optionTitle: string;
  description: string;
}

export interface TradeoffSummary {
  phaseId: PhaseId;
  choiceTitle: string;
  advantages: string[];
  tradeoffs: string[];
}

export interface MissionReport {
  missionId: MissionId;
  missionTitle: string;
  architecture: DerivedArchitecture;
  decisions: DecisionSummary[];
  graph: GraphSnapshot;
  readiness: ReleaseReadiness;
  tradeoffs: TradeoffSummary[];
  verificationResults: VerificationResult[];
  unresolvedRiskIds: string[];
  competencyIds: CompetencyId[];
  evidenceIds: string[];
  simulationDisclaimer: string;
}
