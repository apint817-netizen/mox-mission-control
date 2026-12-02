import type {
  DerivedArchitecture,
  GraphEdge,
  GraphNode,
  GraphNodeStatus,
  GraphSnapshot,
  MissionDefinition,
  MissionState,
  RiskStatus,
} from './types';
import { getApplicableRisks } from './rules';

const MODULE_LABELS: Record<string, { label: string; description: string }> = {
  shifts: { label: 'Учёт смен', description: 'Модуль фиксации рабочих смен сотрудников ПВЗ' },
  payroll: { label: 'Зарплаты', description: 'Расчёт начислений и ставок по закрытым сменам' },
  finance: { label: 'Финансы', description: 'Журнал доходов, расходов и кассовых проводок' },
  reports: { label: 'Отчётность', description: 'Управленческая сводка по работе точки' },
  roles_access: { label: 'Роли и доступы', description: 'Разграничение операций между ролями пользователей' },
  manager_console: { label: 'Кабинет управляющего', description: 'Сводный контроль 9 торговых точек и персонала' },
  seller_pos: { label: 'POS кассира', description: 'Операционный интерфейс оформления продаж' },
  client_portal: { label: 'Клиентский кабинет', description: 'Просмотр баланса и истории бонусов' },
  loyalty_engine: { label: 'Бонусное ядро', description: 'Начисление и списание бонусных баллов' },
  multi_store: { label: 'Контур 9 точек', description: 'Изоляция и привязка данных по торговым точкам' },
  parallel_contracts: { label: 'Контракты модулей', description: 'Согласованные интерфейсы данных между модулями' },
  nlp_parser: { label: 'AI-разбор запроса', description: 'Извлечение суммы, категории и даты из естественного языка' },
  schema_validator: { label: 'Схема валидации', description: 'Детерминированная проверка формата ответа модели' },
  human_gate: { label: 'Подтверждение', description: 'Обязательное действие пользователя перед записью' },
  manual_form: { label: 'Ручная форма', description: 'Перенос подсказки AI в форму пользователем' },
  draft_lifecycle: { label: 'Жизненный цикл черновика', description: 'Состояния idle → draft → cancelled / confirmed' },
  confirm_gate: { label: 'Шлюз записи', description: 'Одноразовый переход подтверждения в реестр' },
  auto_policy: { label: 'Политика авто-записи', description: 'Правила и лимиты автоматических операций' },
  audit_rollback: { label: 'Аудит и откат', description: 'Журнал и отмена ошибочных авто-операций' },
};

function mapRiskToNodeStatus(status: RiskStatus | undefined): GraphNodeStatus {
  switch (status) {
    case 'verified':
      return 'verified';
    case 'failed':
      return 'blocked';
    case 'fix_applied':
      return 'warning';
    case 'unverified':
    default:
      return 'unverified';
  }
}

export function buildGraphSnapshot(
  state: MissionState,
  definition: MissionDefinition,
  arch: DerivedArchitecture,
): GraphSnapshot {
  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];

  // 1. Primary Actor(s)
  const actorLabel =
    definition.id === 'operations'
      ? arch.roles.length > 0
        ? arch.roles[0]!
        : 'Владелец ПВЗ'
      : definition.id === 'scale'
        ? arch.roles.length > 0
          ? arch.roles.join(' · ')
          : 'Сеть: 9 точек'
        : 'Пользователь';

  nodes.push({
    id: 'node_actor_primary',
    kind: 'actor',
    label: actorLabel,
    description: 'Инициатор бизнес-сценариев и потребитель результата системы',
    status: 'active',
  });

  // 2. Core Process Node
  const processLabel =
    definition.id === 'operations'
      ? 'Операционный процесс ПВЗ'
      : definition.id === 'scale'
        ? 'Операции розничной сети'
        : 'AI-ввод финансов';

  nodes.push({
    id: 'node_process_core',
    kind: 'process',
    label: processLabel,
    description: `Приоритет: ${arch.priority === 'not_selected' ? 'не задан' : arch.priority}`,
    status: 'active',
  });

  edges.push({
    id: 'edge_actor_process',
    sourceId: 'node_actor_primary',
    targetId: 'node_process_core',
    kind: 'execution',
    label: 'Запуск сценария',
  });

  // 3. Enabled Product Modules
  const moduleIds = arch.activeModules;
  for (const modId of moduleIds) {
    const meta = MODULE_LABELS[modId] ?? {
      label: modId,
      description: 'Активный функциональный модуль архитектуры',
    };
    const nodeId = `node_mod_${modId}`;
    nodes.push({
      id: nodeId,
      kind: 'module',
      label: meta.label,
      description: meta.description,
      status: 'active',
    });
    edges.push({
      id: `edge_proc_${modId}`,
      sourceId: 'node_process_core',
      targetId: nodeId,
      kind: 'dependency',
      label: 'Модуль контура',
    });
  }

  // 4. Core Data Store Node
  const dataLabel =
    definition.id === 'operations'
      ? 'Реестр смен и финансов'
      : definition.id === 'scale'
        ? 'База точек и транзакций'
        : 'Демо-реестр операций';

  nodes.push({
    id: 'node_data_store',
    kind: 'data',
    label: dataLabel,
    description: 'Целевое состояние данных, защищаемое инвариантами',
    status: 'active',
  });

  if (moduleIds.length > 0) {
    edges.push({
      id: 'edge_mod_data',
      sourceId: `node_mod_${moduleIds[0]!}`,
      targetId: 'node_data_store',
      kind: 'data_flow',
      label: 'Запись / чтение',
    });
  } else {
    edges.push({
      id: 'edge_proc_data',
      sourceId: 'node_process_core',
      targetId: 'node_data_store',
      kind: 'data_flow',
      label: 'Поток данных',
    });
  }

  // 5. AI Orchestration / Agent Node (after Orchestrate or default preliminary)
  if (state.decisions.orchestrate) {
    const agentLabel =
      arch.agentMode === 'single_proto'
        ? '1 AI-агент (прототип)'
        : arch.agentMode === 'spec_seq'
          ? 'Спецификация → AI-сборка'
          : arch.agentMode === 'contracts_parallel'
            ? 'Параллельные AI-агенты'
            : 'Build Agent + QA Agent';

    nodes.push({
      id: 'node_agent_flow',
      kind: 'agent',
      label: agentLabel,
      description:
        arch.specClarity === 'formalized'
          ? 'Формализованные требования и прослеживаемость задач'
          : 'Предварительные требования, высокий темп',
      status: arch.specClarity === 'formalized' ? 'verified' : 'warning',
    });

    edges.push({
      id: 'edge_agent_process',
      sourceId: 'node_agent_flow',
      targetId: 'node_process_core',
      kind: 'execution',
      label: 'Реализация',
    });
  }

  // 6. Control Node (if formalized / QA / fixed risks)
  const fixedCount = state.releaseState.fixedRiskIds.length;
  if (arch.controls.length > 0 || fixedCount > 0 || arch.roles.length > 1) {
    const controlStatus: GraphNodeStatus =
      fixedCount > 0 ? 'verified' : arch.verificationContour === 'extended' ? 'active' : 'unverified';
    nodes.push({
      id: 'node_control_gate',
      kind: 'control',
      label: fixedCount > 0 ? `Защита (${fixedCount} испр.)` : 'Контур контроля',
      description:
        fixedCount > 0
          ? 'Применены архитектурные ограничения и проверки переходов'
          : 'Контроль спецификации, ролей и ограничений записи',
      status: controlStatus,
    });

    edges.push({
      id: 'edge_control_data',
      sourceId: 'node_control_gate',
      targetId: 'node_data_store',
      kind: arch.roles.length > 1 ? 'permission' : 'verification',
      label: 'Проверка и защита',
    });
  }

  // 7. Applicable Risk Nodes (shown in Phase 04 or when risks are active)
  const applicableRisks = getApplicableRisks(definition, arch);
  if (state.currentPhase === 'release' || state.completed || Object.keys(state.releaseState.risks).length > 0) {
    for (const risk of applicableRisks) {
      const rState = state.releaseState.risks[risk.id];
      const status = mapRiskToNodeStatus(rState?.status);
      const riskNodeId = `node_risk_${risk.id}`;
      nodes.push({
        id: riskNodeId,
        kind: 'risk',
        label: risk.title,
        description: risk.description,
        status,
      });
      edges.push({
        id: `edge_risk_${risk.id}`,
        sourceId: riskNodeId,
        targetId: 'node_data_store',
        kind: 'verification',
        label: status === 'verified' ? 'Инвариант подтверждён' : 'Риск Release Gate',
      });
    }
  }

  // Ensure edge integrity: keep only edges whose sourceId and targetId exist in nodes
  const validNodeIds = new Set(nodes.map((n) => n.id));
  const cleanEdges = edges.filter(
    (edge) => validNodeIds.has(edge.sourceId) && validNodeIds.has(edge.targetId),
  );

  return {
    nodes,
    edges: cleanEdges,
  };
}
