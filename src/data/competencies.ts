import type { CompetencyDefinition, CompetencyId } from '../engine/types';

export const COMPETENCIES: CompetencyDefinition[] = [
  {
    id: 'business_thinking',
    title: 'Понимание практических задач бизнеса',
    summary:
      'Умение начинать не с набора фич, а с операционной боли владельца и сотрудников — от учёта смен и кассы до контроля финансов.',
    evidenceIds: ['ev_pvz', 'ev_dym'],
  },
  {
    id: 'product_design',
    title: 'Превращение задачи в требования и продуктовую логику',
    summary:
      'Фиксация границ первой версии (MVP), ролевой модели, компромиссов и понятных критериев приёмки до начала массовой генерации кода.',
    evidenceIds: ['ev_pvz', 'ev_dym', 'ev_mox_worklog'],
  },
  {
    id: 'systems_thinking',
    title: 'Проектирование взаимодействия модулей, ролей и данных',
    summary:
      'Связывание интерфейсов, хранилища, правил доступа и контрактов данных в единую предсказуемую систему без противоречий.',
    evidenceIds: ['ev_dym', 'ev_our_finance'],
  },
  {
    id: 'ai_orchestration',
    title: 'Организация AI-разработки и постановка задач агентам',
    summary:
      'Формирование контекста, разделение ролей между агентами (архитектор, исполнитель, контролёр), фиксация ошибок AI и ручные корректировки.',
    evidenceIds: ['ev_mox_worklog'],
  },
  {
    id: 'quality_ownership',
    title: 'Проверка критических сценариев и контроль готовности',
    summary:
      'Личная приёмка критических инвариантов (отмена без записи, защита от дублей, границы ролей) вместо слепого доверия сгенерированному коду.',
    evidenceIds: ['ev_our_finance', 'ev_mox_worklog'],
  },
];

export const COMPETENCY_BY_ID: Record<CompetencyId, CompetencyDefinition> = Object.fromEntries(
  COMPETENCIES.map((item) => [item.id, item]),
) as Record<CompetencyId, CompetencyDefinition>;
