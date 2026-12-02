import type { MissionDefinition } from '../../engine/types';

export const OPERATIONS_MISSION: MissionDefinition = {
  id: 'operations',
  code: 'MISSION 01',
  title: 'Operations',
  shortTag: 'Операционный учёт ПВЗ',
  subtitle: 'От ручного учёта к управляемому бизнесу',
  realBasisTitle: 'ПВЗ Расчёт',
  realBasisStatus: 'Действующий продукт · используется сотрудниками с мая 2026 года',
  businessContext:
    'Владелец пункта выдачи заказов хочет сократить объём ручной операционной работы, сделать учёт смен прозрачным и обеспечить корректный расчёт оплаты сотрудников.',
  disclaimer:
    'Симуляция построена на контексте реального продукта «ПВЗ Расчёт». Все сценарии ошибок и риски на этапе Release Gate моделируются для демонстрации подхода и не являются историей сбоев действующей системы.',
  evidenceIds: ['ev_pvz', 'ev_mox_worklog'],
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
      title: 'Диагностика бизнес-проблемы',
      subtitle: 'Phase 01 · Diagnose',
      context:
        'Владелец ПВЗ ведёт смены, авансы и расходы в разрозненных таблицах и чатах. С чего начать проектирование системы, чтобы она быстро дала пользу и не утонула в доработках?',
      objective: 'Выберите приоритетный фокус запуска — от него зависит стартовая схема и границы MVP.',
      options: [
        {
          id: 'ops_d1_a',
          title: 'Начать с учёта смен и зарплат',
          description:
            'Сфокусироваться на самой частой ручной рутине: фиксация смен сотрудников и прозрачный расчёт начислений.',
          advantages: ['Узкий фокус позволяет быстрее проверить гипотезу в работе', 'Простой онбординг для сотрудников ПВЗ'],
          tradeoffs: ['Управленческая аналитика по общим расходам откладывается на следующий этап'],
          effects: [
            { type: 'set_priority', priority: 'shifts_payroll' },
            { type: 'enable_module', moduleId: 'shifts' },
            { type: 'enable_module', moduleId: 'payroll' },
          ],
          competencyIds: ['business_thinking', 'product_design'],
          evidenceIds: ['ev_pvz'],
        },
        {
          id: 'ops_d1_b',
          title: 'Начать с финансовой прозрачности',
          description:
            'Вывести на первый план доходы, расходы и финансовую отчётность точки для контроля экономики владельцем.',
          advantages: ['Владелец сразу видит целостную картину движения денег'],
          tradeoffs: ['Растут требования к регулярности и точности ввода исходных операций'],
          effects: [
            { type: 'set_priority', priority: 'finance_visibility' },
            { type: 'enable_module', moduleId: 'finance' },
            { type: 'enable_module', moduleId: 'reports' },
          ],
          competencyIds: ['business_thinking'],
          evidenceIds: ['ev_pvz'],
        },
        {
          id: 'ops_d1_c',
          title: 'Систематизировать всю операционную деятельность',
          description:
            'Объединить смены, начисления, финансы и отчётность в единый операционный контур с первого релиза.',
          advantages: ['Отсутствие разрывов между сменами, фондом оплаты и итоговой отчётностью'],
          tradeoffs: ['Выше сложность интеграции модулей и объём проверок до запуска'],
          effects: [
            { type: 'set_priority', priority: 'full_operations' },
            { type: 'enable_module', moduleId: 'shifts' },
            { type: 'enable_module', moduleId: 'payroll' },
            { type: 'enable_module', moduleId: 'finance' },
            { type: 'enable_module', moduleId: 'reports' },
          ],
          competencyIds: ['business_thinking', 'systems_thinking'],
          evidenceIds: ['ev_pvz'],
        },
      ],
    },
    {
      id: 'design',
      stepNumber: '02',
      title: 'Границы первой версии и роли',
      subtitle: 'Phase 02 · Design',
      context:
        'Приоритетная проблема выбрана. Теперь нужно определить состав первой версии и модель доступа, не превращая MVP в неподъёмный комбайн.',
      objective: 'Задайте конфигурацию продукта с учётом выбранного фокуса.',
      options: [
        {
          id: 'ops_d2_a',
          title: 'Минимальная система учёта под выбранный приоритет',
          description:
            'Запускаем только ключевой контур с минимальным набором сущностей, чтобы быстрее вывести систему к пользователям.',
          advantages: ['Минимальная сложность схемы и быстрый выход в проверку'],
          tradeoffs: ['Часть смежных отчётов и тонких прав доступа остаётся за скобками первой версии'],
          contextualLabel: (decisions) => {
            if (decisions.diagnose === 'ops_d1_b') {
              return {
                title: 'Минимальный финансовый контур (MVP)',
                description:
                  'Запускаем только учёт финансовых операций и базовые отчёты без модуля смен и зарплат — строго под выбранный приоритет.',
              };
            }
            if (decisions.diagnose === 'ops_d1_c') {
              return {
                title: 'Сфокусированное операционное ядро',
                description:
                  'Ограничиваем каждый из выбранных модулей базовыми операциями без сложных правил перерасчёта.',
              };
            }
            return {};
          },
          effects: [
            { type: 'set_scope', scope: 'focused' },
            { type: 'set_complexity', complexity: 'low' },
            { type: 'set_delivery_mode', mode: 'mvp' },
            { type: 'set_roles', roles: ['Владелец ПВЗ', 'Сотрудник'] },
          ],
          competencyIds: ['product_design'],
          evidenceIds: ['ev_pvz'],
        },
        {
          id: 'ops_d2_b',
          title: 'Единая система смен, зарплат, финансов и отчётов',
          description:
            'Связываем все четыре блока в общей модели данных, чтобы изменения в сменах сразу отражались на зарплатах и отчётности.',
          advantages: ['Исключается двойной ввод данных между учётом времени и финансами'],
          tradeoffs: ['Повышенная связность модулей требует обязательной проверки согласованности данных'],
          effects: [
            { type: 'set_scope', scope: 'expanded' },
            { type: 'set_complexity', complexity: 'high' },
            { type: 'set_delivery_mode', mode: 'unified' },
            { type: 'enable_module', moduleId: 'shifts' },
            { type: 'enable_module', moduleId: 'payroll' },
            { type: 'enable_module', moduleId: 'finance' },
            { type: 'enable_module', moduleId: 'reports' },
            { type: 'set_roles', roles: ['Владелец ПВЗ', 'Сотрудник'] },
          ],
          competencyIds: ['systems_thinking', 'product_design'],
          evidenceIds: ['ev_pvz'],
        },
        {
          id: 'ops_d2_c',
          title: 'Поэтапное внедрение с разделением ролей',
          description:
            'Вводим явную матрицу ролей (Владелец / Старший смены / Сотрудник) и переносим процессы поэтапно без остановки работы ПВЗ.',
          advantages: ['Управляемая миграция с ручных таблиц и чёткие границы доступа по ролям'],
          tradeoffs: ['В переходный период часть операций параллельно сверяется вручную, нужен строгий RBAC-контроль'],
          effects: [
            { type: 'set_scope', scope: 'expanded' },
            { type: 'set_complexity', complexity: 'medium' },
            { type: 'set_delivery_mode', mode: 'phased_pilot' },
            { type: 'enable_module', moduleId: 'roles_access' },
            { type: 'set_roles', roles: ['Владелец ПВЗ', 'Старший смены', 'Сотрудник'] },
          ],
          competencyIds: ['product_design', 'systems_thinking'],
          evidenceIds: ['ev_pvz'],
        },
      ],
    },
    {
      id: 'orchestrate',
      stepNumber: '03',
      title: 'Организация AI-разработки',
      subtitle: 'Phase 03 · Orchestrate',
      context:
        'Границы системы определены. Как вы организуете работу AI-агентов, чтобы получить не просто быстрый макет, а управляемый и проверяемый код?',
      objective: 'Определите регламент постановки задач и проверки результатов работы агентов.',
      options: [
        {
          id: 'ops_d3_a',
          title: 'Один агент создаёт быстрый прототип',
          description:
            'Передаём задачу одному исполнителю для максимальной скорости получения первого рабочего интерфейса.',
          advantages: ['Минимальные накладные расходы на координацию и быстрый визуальный результат'],
          tradeoffs: ['Требования остаются предварительными — возрастает риск скрытых дефектов бизнес-логики'],
          effects: [
            { type: 'set_agent_mode', mode: 'single_proto' },
            { type: 'set_spec_clarity', clarity: 'preliminary' },
            { type: 'set_verification_contour', contour: 'limited' },
          ],
          competencyIds: ['ai_orchestration'],
          evidenceIds: ['ev_mox_worklog'],
        },
        {
          id: 'ops_d3_b',
          title: 'Сначала спецификация, затем последовательная разработка',
          description:
            'Фиксируем сущности, правила расчётов и критерии приёмки до генерации кода и ведём реализацию по этапам.',
          advantages: ['Прозрачная прослеживаемость требований и меньше переделок архитектуры'],
          tradeoffs: ['Больше времени на подготовку спецификации до появления первых экранов'],
          effects: [
            { type: 'set_agent_mode', mode: 'spec_seq' },
            { type: 'set_spec_clarity', clarity: 'formalized' },
            { type: 'set_verification_contour', contour: 'limited' },
            { type: 'add_control', control: 'spec_traceability' },
          ],
          competencyIds: ['ai_orchestration', 'product_design'],
          evidenceIds: ['ev_mox_worklog'],
        },
        {
          id: 'ops_d3_c',
          title: 'Разделить разработку и независимую проверку между агентами',
          description:
            'Один агент собирает реализацию по спецификации, другой проводит независимое ревью критических инвариантов и тестов.',
          advantages: ['Сильный контур контроля качества и раннее выявление логических расхождений'],
          tradeoffs: ['Дополнительные затраты времени на синхронизацию агентов и ведение артефактов проверки'],
          effects: [
            { type: 'set_agent_mode', mode: 'split_qa' },
            { type: 'set_spec_clarity', clarity: 'formalized' },
            { type: 'set_verification_contour', contour: 'extended' },
            { type: 'add_control', control: 'independent_qa' },
          ],
          competencyIds: ['ai_orchestration', 'quality_ownership'],
          evidenceIds: ['ev_mox_worklog'],
        },
      ],
    },
    {
      id: 'release',
      stepNumber: '04',
      title: 'Release Gate: проверка перед запуском',
      subtitle: 'Phase 04 · Release Gate',
      context:
        'Перед вами собранная по вашим решениям система. Протестируйте критические сценарии в песочнице, устраните найденные дефекты и примите решение о готовности к релизу.',
      objective:
        'Запустите проверки активных рисков, примените архитектурные исправления (или ограничьте пилот) и перепроверьте поведение.',
      options: [],
    },
  ],
  risks: [
    {
      id: 'ops_duplicate_shift',
      title: 'Повторный учёт одной смены',
      description:
        'Сотрудник или сбой сети отправляет форму закрытия смены дважды — в реестре появляются две записи за один день.',
      severity: 'critical',
      applicabilityRuleId: 'has_shifts_module',
      testScenarioId: 'OPS-DUPLICATE-SHIFT',
      availableRemediations: ['fix_mechanism', 'defer_release'],
      fixLabel: 'Добавить ключ уникальности (сотрудник + дата смены)',
      provenance: 'simulated',
      evidenceIds: ['ev_pvz'],
    },
    {
      id: 'ops_rate_change',
      title: 'Пересчёт исторических начислений при смене тарифа',
      description:
        'При изменении ставки сотрудника система пересчитывает прошлые закрытые смены вместо фиксации тарифа в снимке смены.',
      severity: 'major',
      applicabilityRuleId: 'has_payroll_module',
      testScenarioId: 'OPS-RATE-HISTORY',
      availableRemediations: ['fix_mechanism', 'exclude_from_pilot', 'defer_release'],
      excludableModuleId: 'payroll',
      fixLabel: 'Фиксировать ставку в снимке смены на момент закрытия',
      excludeLabel: 'Исключить авто-расчёт зарплат из пилота',
      provenance: 'simulated',
      evidenceIds: ['ev_pvz'],
    },
    {
      id: 'ops_finance_consistency',
      title: 'Расхождение финансовых операций и итоговых отчётов',
      description:
        'Отчёт агрегирует суммы без учёта отменённых или корректирующих проводок, искажая баланс точки.',
      severity: 'critical',
      applicabilityRuleId: 'has_finance_module',
      testScenarioId: 'OPS-FINANCE-CONSISTENCY',
      availableRemediations: ['fix_mechanism', 'exclude_from_pilot', 'defer_release'],
      excludableModuleId: 'finance',
      fixLabel: 'Перевести отчёт на единый агрегат подтверждённых проводок',
      excludeLabel: 'Оставить финансовый модуль за пределами пилота',
      provenance: 'simulated',
      evidenceIds: ['ev_pvz'],
    },
    {
      id: 'ops_role_access',
      title: 'Доступ сотрудника к запрещённым операциям',
      description:
        'При наличии нескольких ролей сотрудник может вызвать операцию редактирования чужих ставок или закрытых отчётов.',
      severity: 'critical',
      applicabilityRuleId: 'has_roles_access_module',
      testScenarioId: 'OPS-ROLE-ACCESS',
      availableRemediations: ['fix_mechanism', 'defer_release'],
      fixLabel: 'Включить проверку ролевой политики на уровне операций',
      provenance: 'simulated',
      evidenceIds: ['ev_pvz'],
    },
  ],
};
