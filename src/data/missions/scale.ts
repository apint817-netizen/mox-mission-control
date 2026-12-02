import type { MissionDefinition } from '../../engine/types';

export const SCALE_MISSION: MissionDefinition = {
  id: 'scale',
  code: 'MISSION 02',
  title: 'Scale',
  shortTag: 'Розничная сеть · 9 точек',
  subtitle: 'Одна система для розничной сети',
  realBasisTitle: 'Дым Лояльность',
  realBasisStatus: 'Действующая система · 9 активных точек, 17 продавцов и управляющий',
  businessContext:
    'Розничной сети нужен единый цифровой контур, связывающий управляющего, 17 продавцов на 9 торговых точках и клиентов программы лояльности — без путаницы в правах и контрактах данных.',
  disclaimer:
    'Симуляция опирается на масштаб и ролевую структуру системы «Дым Лояльность». Смоделированные дефекты в Release Gate демонстрируют проверку архитектуры, а не инциденты реальной сети.',
  evidenceIds: ['ev_dym', 'ev_mox_worklog'],
  competencyIds: [
    'business_thinking',
    'product_design',
    'systems_thinking',
    'ai_orchestration',
    'quality_ownership',
  ],
  scenes: [
    {
      id: 'diagnose',
      stepNumber: '01',
      title: 'Диагностика задачи сети',
      subtitle: 'Phase 01 · Diagnose',
      context:
        'Управляющий, продавцы на кассах и постоянные клиенты предъявляют разные требования к системе. Какой бизнес-узел вы ставите в центр первого этапа?',
      objective: 'Определите ключевой вектор цифровизации сети.',
      options: [
        {
          id: 'scale_d1_a',
          title: 'Повысить прозрачность управления сетью',
          description:
            'Сфокусироваться на управленческом интерфейсе и сводной аналитике по всем 9 торговым точкам.',
          advantages: ['Управляющий сразу получает контроль остатков, смен и выручки по точкам'],
          tradeoffs: ['Кассовые сценарии продавцов и клиентская бонусная механика проектируются во вторую очередь'],
          effects: [
            { type: 'set_priority', priority: 'management_visibility' },
            { type: 'enable_module', moduleId: 'manager_console' },
          ],
          competencyIds: ['business_thinking'],
          evidenceIds: ['ev_dym'],
        },
        {
          id: 'scale_d1_b',
          title: 'Упростить повседневную работу продавцов',
          description:
            'Сделать приоритетом быстрый POS-интерфейс кассира: оформление продажи, выбор точки, минимум кликов.',
          advantages: ['Снижается количество ошибок на кассе и ускоряется обучение новых продавцов'],
          tradeoffs: ['Требуется строгая изоляция данных между торговыми точками'],
          effects: [
            { type: 'set_priority', priority: 'seller_pos' },
            { type: 'enable_module', moduleId: 'seller_pos' },
          ],
          competencyIds: ['business_thinking', 'product_design'],
          evidenceIds: ['ev_dym'],
        },
        {
          id: 'scale_d1_c',
          title: 'Развивать клиентскую лояльность',
          description:
            'Вынести в центр клиентский интерфейс, начисление/списание бонусов и единую историю покупок по сети.',
          advantages: ['Клиент получает прозрачный баланс и мотивацию возвращаться в любую из 9 точек'],
          tradeoffs: ['Нужна идемпотентная связка кассы и бонусного баланса, чтобы не начислять баллы дважды'],
          effects: [
            { type: 'set_priority', priority: 'client_loyalty' },
            { type: 'enable_module', moduleId: 'loyalty_engine' },
            { type: 'enable_module', moduleId: 'client_portal' },
          ],
          competencyIds: ['business_thinking', 'systems_thinking'],
          evidenceIds: ['ev_dym'],
        },
      ],
    },
    {
      id: 'design',
      stepNumber: '02',
      title: 'Архитектура ролей и масштабирование',
      subtitle: 'Phase 02 · Design',
      context:
        'В сети одновременно работают управляющий, 17 продавцов и клиенты. Как построить архитектуру ролей и контур запуска?',
      objective: 'Выберите модель интерфейсов и границ запуска.',
      options: [
        {
          id: 'scale_d2_a',
          title: 'Запустить одну приоритетную подсистему',
          description:
            'Ограничить первый релиз выбранным приоритетным направлением на единой базе точек, не распыляясь на три интерфейса сразу.',
          advantages: ['Быстрая проверка ключевой потребности без перегрузки разработки'],
          tradeoffs: ['Другие участники сети временно работают по-старому'],
          contextualLabel: (decisions) => {
            if (decisions.diagnose === 'scale_d1_a') {
              return {
                title: 'Запустить только консоль управляющего (MVP)',
                description:
                  'Собираем управленческий контур по 9 точкам без отдельного клиентского кабинета и сложной кассовой обвязки.',
              };
            }
            if (decisions.diagnose === 'scale_d1_b') {
              return {
                title: 'Запустить только рабочее место продавца (POS MVP)',
                description:
                  'Фокус на одном интерфейсе продавца с привязкой к торговой точке.',
              };
            }
            return {
              title: 'Запустить контур лояльности и клиентский кабинет (MVP)',
              description:
                'Сфокусироваться на бонусном счёте и клиентском интерфейсе без полной замены управленческого ERP.',
            };
          },
          effects: [
            { type: 'set_scope', scope: 'focused' },
            { type: 'set_complexity', complexity: 'low' },
            { type: 'set_delivery_mode', mode: 'mvp' },
            { type: 'enable_module', moduleId: 'multi_store' },
            { type: 'set_roles', roles: ['Управляющий', 'Продавец'] },
          ],
          competencyIds: ['product_design'],
          evidenceIds: ['ev_dym'],
        },
        {
          id: 'scale_d2_b',
          title: 'Единое ядро с отдельными интерфейсами ролей',
          description:
            'Спроектировать общее ядро данных и три изолированных интерфейса: для управляющего, продавцов и клиентов.',
          advantages: ['Целостная система для всей сети из 9 точек без дублирования справочников'],
          tradeoffs: ['Повышенные требования к ролевой политике (RBAC) и изоляции торговых точек'],
          effects: [
            { type: 'set_scope', scope: 'expanded' },
            { type: 'set_complexity', complexity: 'high' },
            { type: 'set_delivery_mode', mode: 'unified' },
            { type: 'enable_module', moduleId: 'manager_console' },
            { type: 'enable_module', moduleId: 'seller_pos' },
            { type: 'enable_module', moduleId: 'client_portal' },
            { type: 'enable_module', moduleId: 'loyalty_engine' },
            { type: 'enable_module', moduleId: 'multi_store' },
            { type: 'enable_module', moduleId: 'roles_access' },
            { type: 'set_roles', roles: ['Управляющий', 'Продавец (17)', 'Клиент'] },
          ],
          competencyIds: ['systems_thinking', 'product_design'],
          evidenceIds: ['ev_dym'],
        },
        {
          id: 'scale_d2_c',
          title: 'Поэтапное внедрение, начиная с пилота на части точек',
          description:
            'Разделяем роли управляющего и продавцов на общем ядре, но ограничиваем первичный запуск контрольным контуром точек.',
          advantages: ['Меньший радиус риска при переходе сети, быстрая обратная связь с точек'],
          tradeoffs: ['Более длительный полный переход всей сети и необходимость поддержки пилотного режима'],
          effects: [
            { type: 'set_scope', scope: 'expanded' },
            { type: 'set_complexity', complexity: 'medium' },
            { type: 'set_delivery_mode', mode: 'phased_pilot' },
            { type: 'enable_module', moduleId: 'manager_console' },
            { type: 'enable_module', moduleId: 'seller_pos' },
            { type: 'enable_module', moduleId: 'multi_store' },
            { type: 'enable_module', moduleId: 'roles_access' },
            { type: 'set_roles', roles: ['Управляющий', 'Продавец (пилот)'] },
          ],
          competencyIds: ['systems_thinking', 'quality_ownership'],
          evidenceIds: ['ev_dym'],
        },
      ],
    },
    {
      id: 'orchestrate',
      stepNumber: '03',
      title: 'Оркестрация AI-команды',
      subtitle: 'Phase 03 · Orchestrate',
      context:
        'В системе несколько ролей и торговых точек. Как вы организуете AI-агентов, чтобы интерфейсы не разошлись в контрактах данных и правах доступа?',
      objective: 'Выберите схему координации агентов и контрактов.',
      options: [
        {
          id: 'scale_d3_a',
          title: 'Последовательно разработать интерфейсы приоритетных ролей',
          description:
            'Один поток реализации по шагам: сначала основной экран, затем вторичные роли без параллельного расхождения.',
          advantages: ['Меньше конфликтов кода при сборке'],
          tradeoffs: ['Медленнее расширение, проверка безопасности остаётся ближе к финалу'],
          effects: [
            { type: 'set_agent_mode', mode: 'spec_seq' },
            { type: 'set_spec_clarity', clarity: 'preliminary' },
            { type: 'set_verification_contour', contour: 'limited' },
          ],
          competencyIds: ['ai_orchestration'],
          evidenceIds: ['ev_mox_worklog'],
        },
        {
          id: 'scale_d3_b',
          title: 'Общие контракты данных и параллельная работа агентов',
          description:
            'Фиксируем интерфейсы модулей и распределяем разработку UI управляющего, кассы и лояльности между несколькими агентами.',
          advantages: ['Высокая скорость параллельной разработки крупных модулей'],
          tradeoffs: ['Возможен риск несовместимости контрактов данных без жёсткой валидации на стыках'],
          effects: [
            { type: 'set_agent_mode', mode: 'contracts_parallel' },
            { type: 'set_spec_clarity', clarity: 'formalized' },
            { type: 'set_verification_contour', contour: 'limited' },
            { type: 'enable_module', moduleId: 'parallel_contracts' },
            { type: 'add_control', control: 'shared_contracts' },
          ],
          competencyIds: ['ai_orchestration', 'systems_thinking'],
          evidenceIds: ['ev_mox_worklog'],
        },
        {
          id: 'scale_d3_c',
          title: 'Сначала проверить ядро и ролевую модель, затем интерфейсы',
          description:
            'Выделяем отдельный этап спецификации и проверки RBAC/изоляции точек до генерации клиентских экранов.',
          advantages: ['Сильный архитектурный фундамент и высокая устойчивость прав доступа'],
          tradeoffs: ['Визуальные экраны появляются позже на первом цикле'],
          effects: [
            { type: 'set_agent_mode', mode: 'split_qa' },
            { type: 'set_spec_clarity', clarity: 'formalized' },
            { type: 'set_verification_contour', contour: 'extended' },
            { type: 'add_control', control: 'rbac_first' },
          ],
          competencyIds: ['ai_orchestration', 'quality_ownership', 'systems_thinking'],
          evidenceIds: ['ev_mox_worklog'],
        },
      ],
    },
    {
      id: 'release',
      stepNumber: '04',
      title: 'Release Gate: проверка изоляции и ролей',
      subtitle: 'Phase 04 · Release Gate',
      context:
        'Проверьте смоделированную систему сети в песочнице ролей: переключите роль и торговую точку, воспроизведите попытки обхода ограничений и подтвердите защиту.',
      objective: 'Закройте критические риски изоляции точек и ролевой модели перед запуском.',
      options: [],
    },
  ],
  risks: [
    {
      id: 'scale_cross_store',
      title: 'Доступ продавца к данным чужой торговой точки',
      description:
        'Продавец с Точки №1 может запросить остатки или журнал продаж Точки №2 через параметр фильтра.',
      severity: 'critical',
      applicabilityRuleId: 'has_multi_store',
      testScenarioId: 'SCALE-CROSS-STORE',
      availableRemediations: ['fix_mechanism', 'defer_release'],
      fixLabel: 'Ограничить выборку по привязанной точке на уровне доменного слоя',
      provenance: 'simulated',
      evidenceIds: ['ev_dym'],
    },
    {
      id: 'scale_role_boundary',
      title: 'Обход ограничений пользовательской роли',
      description:
        'Пользователь с ролью продавца пытается вызвать управленческую операцию корректировки баланса/настроек.',
      severity: 'critical',
      applicabilityRuleId: 'has_roles_or_pos',
      testScenarioId: 'SCALE-ROLE-BOUNDARY',
      availableRemediations: ['fix_mechanism', 'defer_release'],
      fixLabel: 'Включить строгую проверку прав роли перед выполнением операции',
      provenance: 'simulated',
      evidenceIds: ['ev_dym'],
    },
    {
      id: 'scale_double_bonus',
      title: 'Повторное начисление бонусов за одну операцию',
      description:
        'При повторном нажатии на кассе начисление по одному чеку срабатывает дважды.',
      severity: 'major',
      applicabilityRuleId: 'has_loyalty_module',
      testScenarioId: 'SCALE-DOUBLE-BONUS',
      availableRemediations: ['fix_mechanism', 'exclude_from_pilot', 'defer_release'],
      excludableModuleId: 'loyalty_engine',
      fixLabel: 'Добавить идемпотентный ключ транзакции чека',
      excludeLabel: 'Отключить бонусные начисления в рамках пилота',
      provenance: 'simulated',
      evidenceIds: ['ev_dym'],
    },
    {
      id: 'scale_data_contract',
      title: 'Несовместимость контрактов данных между модулями',
      description:
        'При параллельной работе агентов модуль лояльности и POS используют несовпадающий формат суммы/идентификатора точки.',
      severity: 'critical',
      applicabilityRuleId: 'has_parallel_contracts',
      testScenarioId: 'SCALE-DATA-CONTRACT',
      availableRemediations: ['fix_mechanism', 'defer_release'],
      fixLabel: 'Зафиксировать единую схему валидации на границе модулей',
      provenance: 'simulated',
      evidenceIds: ['ev_mox_worklog'],
    },
  ],
};
