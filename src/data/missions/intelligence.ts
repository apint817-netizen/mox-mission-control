import type { MissionDefinition } from '../../engine/types';

export const INTELLIGENCE_MISSION: MissionDefinition = {
  id: 'intelligence',
  code: 'MISSION 03',
  title: 'Intelligence',
  shortTag: 'AI-ассистент в финансах',
  subtitle: 'AI, которому можно доверить действие',
  realBasisTitle: 'Our Finance',
  realBasisStatus: 'Локально проверенный AI-сценарий (подготовка, отмена, подтверждение, защита от дубля)',
  businessContext:
    'Пользователь хочет добавлять финансовые операции естественным языком через AI-ассистента, но модель не должна бесконтрольно или дважды изменять его финансовые данные.',
  disclaimer:
    'Симуляция опирается на подтверждённый в локальном окружении цикл операций Our Finance. Вариант с полностью автоматической записью является сценарной альтернативой и не утверждается как реализованный в продукте.',
  evidenceIds: ['ev_our_finance', 'ev_mox_worklog'],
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
      title: 'Диагностика проблемы AI-ввода',
      subtitle: 'Phase 01 · Diagnose',
      context:
        'Интеграция LLM в личные финансы часто проваливается в одну из двух крайностей: либо неудобный ручной ввод, либо опасная магия, которая сама пишет ошибки в базу. На чём строим приоритет?',
      objective: 'Задайте главный продуктовый критерий для AI-финансов.',
      options: [
        {
          id: 'intel_d1_a',
          title: 'Ускорить ввод финансовых операций',
          description:
            'Минимизировать количество действий пользователя: фраза на естественном языке сразу переводится в готовую операцию.',
          advantages: ['Максимально быстрый пользовательский сценарий'],
          tradeoffs: ['Без жёстких барьеров возрастает риск пропустить неверный разбор суммы или категории'],
          effects: [
            { type: 'set_priority', priority: 'speed_entry' },
            { type: 'enable_module', moduleId: 'nlp_parser' },
          ],
          competencyIds: ['business_thinking', 'product_design'],
          evidenceIds: ['ev_our_finance'],
        },
        {
          id: 'intel_d1_b',
          title: 'Повысить точность разбора суммы, категории и даты',
          description:
            'Поставить во главу угла строгую структурированную схему извлечения полей и отсев невалидных ответов модели.',
          advantages: ['Снижается доля ошибочных записей и некорректных категорий'],
          tradeoffs: ['Модель чаще просит уточнение или отклоняет нечёткий запрос'],
          effects: [
            { type: 'set_priority', priority: 'parsing_accuracy' },
            { type: 'enable_module', moduleId: 'nlp_parser' },
            { type: 'enable_module', moduleId: 'schema_validator' },
          ],
          competencyIds: ['product_design', 'systems_thinking'],
          evidenceIds: ['ev_our_finance'],
        },
        {
          id: 'intel_d1_c',
          title: 'Обеспечить максимальный контроль пользователя',
          description:
            'Гарантировать прозрачный предпросмотр черновика, безопасную отмену без записи и явное подтверждение человеком.',
          advantages: ['Высокое доверие пользователя к AI-действиям над чувствительными данными'],
          tradeoffs: ['Добавляется обязательный шаг подтверждения перед записью в реестр'],
          effects: [
            { type: 'set_priority', priority: 'user_control' },
            { type: 'enable_module', moduleId: 'nlp_parser' },
            { type: 'enable_module', moduleId: 'human_gate' },
          ],
          competencyIds: ['business_thinking', 'quality_ownership'],
          evidenceIds: ['ev_our_finance'],
        },
      ],
    },
    {
      id: 'design',
      stepNumber: '02',
      title: 'Граница доверия к AI-операциям',
      subtitle: 'Phase 02 · Design',
      context:
        'Ключевое архитектурное решение для AI-first продукта: где заканчиваются полномочия языковой модели и начинается ответственность детерминированного кода?',
      objective: 'Выберите архитектуру жизненного цикла финансовой операции.',
      options: [
        {
          id: 'intel_d2_a',
          title: 'AI готовит подсказку, пользователь переносит в форму',
          description:
            'Модель выступает только советником: предлагает поля, а сохранение происходит через классическую форму вручную.',
          advantages: ['Минимальный риск автоматической порчи данных'],
          tradeoffs: ['Больше ручных действий и ниже ценность AI-ассистента'],
          effects: [
            { type: 'set_scope', scope: 'focused' },
            { type: 'set_complexity', complexity: 'low' },
            { type: 'set_delivery_mode', mode: 'manual_assist' },
            { type: 'enable_module', moduleId: 'manual_form' },
            { type: 'set_roles', roles: ['Пользователь', 'AI-подсказчик'] },
          ],
          competencyIds: ['product_design'],
          evidenceIds: ['ev_our_finance'],
        },
        {
          id: 'intel_d2_b',
          title: 'AI формирует черновик, запись только после подтверждения',
          description:
            'Модель подготавливает структурированный черновик; отмена оставляет БД нетронутой, подтверждение создаёт ровно одну запись и блокирует повтор.',
          advantages: ['Баланс скорости AI и безопасности, чёткий жизненный цикл переходов'],
          tradeoffs: ['Необходима защита от повторного подтверждения и гонок состояния'],
          effects: [
            { type: 'set_scope', scope: 'focused' },
            { type: 'set_complexity', complexity: 'medium' },
            { type: 'set_delivery_mode', mode: 'draft_confirm' },
            { type: 'enable_module', moduleId: 'draft_lifecycle' },
            { type: 'enable_module', moduleId: 'confirm_gate' },
            { type: 'set_roles', roles: ['Пользователь', 'AI-ассистент', 'Реестр операций'] },
          ],
          competencyIds: ['systems_thinking', 'quality_ownership'],
          evidenceIds: ['ev_our_finance'],
        },
        {
          id: 'intel_d2_c',
          title: 'Автоматическая запись по строго ограниченным правилам',
          description:
            'Сценарная альтернатива (не реализована в Our Finance): AI сам записывает мелкие операции, попадающие под жёсткий лимит и whitelist.',
          advantages: ['Минимум кликов при рутинных микротратах'],
          tradeoffs: ['Существенно выше требования к лимитам, аудиту и механизму отката ошибочных авто-записей'],
          effects: [
            { type: 'set_scope', scope: 'expanded' },
            { type: 'set_complexity', complexity: 'high' },
            { type: 'set_delivery_mode', mode: 'auto_rules' },
            { type: 'enable_module', moduleId: 'auto_policy' },
            { type: 'enable_module', moduleId: 'audit_rollback' },
            { type: 'set_roles', roles: ['Пользователь', 'AI-исполнитель', 'Policy Guard'] },
          ],
          competencyIds: ['systems_thinking', 'product_design'],
          evidenceIds: ['ev_our_finance'],
        },
      ],
    },
    {
      id: 'orchestrate',
      stepNumber: '03',
      title: 'Организация AI-разработки',
      subtitle: 'Phase 03 · Orchestrate',
      context:
        'Даже правильная идея с черновиками легко ломается в реализации, если AI-агент напишет красивый чат, но забудет про идемпотентность и отказы валидации.',
      objective: 'Задайте способ постановки задачи и контроля кода для агентов.',
      options: [
        {
          id: 'intel_d3_a',
          title: 'Сначала создать UX диалога и проверить удобство',
          description:
            'Быстро собираем диалоговый интерфейс и демо-поток от лица одного агента.',
          advantages: ['Мгновенная визуальная проверка пользовательского опыта'],
          tradeoffs: ['Техническая безопасность переходов состояния остаётся открытой до Release Gate'],
          effects: [
            { type: 'set_agent_mode', mode: 'single_proto' },
            { type: 'set_spec_clarity', clarity: 'preliminary' },
            { type: 'set_verification_contour', contour: 'limited' },
          ],
          competencyIds: ['ai_orchestration'],
          evidenceIds: ['ev_mox_worklog'],
        },
        {
          id: 'intel_d3_b',
          title: 'Сначала спроектировать конечный автомат и переходы состояний',
          description:
            'Формально описываем состояния (idle → draft → cancelled/confirmed) и инварианты до реализации интерфейса.',
          advantages: ['Предсказуемое поведение жизненного цикла и лёгкое тестирование переходов'],
          tradeoffs: ['Дополнительное время на проектирование контракта до UI'],
          effects: [
            { type: 'set_agent_mode', mode: 'spec_seq' },
            { type: 'set_spec_clarity', clarity: 'formalized' },
            { type: 'set_verification_contour', contour: 'limited' },
            { type: 'add_control', control: 'state_machine_spec' },
          ],
          competencyIds: ['ai_orchestration', 'systems_thinking'],
          evidenceIds: ['ev_our_finance', 'ev_mox_worklog'],
        },
        {
          id: 'intel_d3_c',
          title: 'Разделить интеграцию модели, бизнес-логику и проверку между агентами',
          description:
            'Изолируем парсер модели от реестра операций и выделяем отдельного агента на прогон критических сценариев.',
          advantages: ['Чёткое разделение ответственности и расширенный контур тестирования'],
          tradeoffs: ['Выше нагрузка на согласование контрактов между слоями'],
          effects: [
            { type: 'set_agent_mode', mode: 'split_qa' },
            { type: 'set_spec_clarity', clarity: 'formalized' },
            { type: 'set_verification_contour', contour: 'extended' },
            { type: 'add_control', control: 'isolated_qa_layer' },
          ],
          competencyIds: ['ai_orchestration', 'quality_ownership'],
          evidenceIds: ['ev_our_finance', 'ev_mox_worklog'],
        },
      ],
    },
    {
      id: 'release',
      stepNumber: '04',
      title: 'Release Gate: Transaction Sandbox',
      subtitle: 'Phase 04 · Release Gate',
      context:
        'Испытайте жизненный цикл AI-операции в локальной песочнице: подготовьте черновик, проверьте отмену, подтверждение, повторный клик и невалидный вывод модели.',
      objective:
        'Проведите реальную проверку инвариантов в Transaction Sandbox, устраните выявленные уязвимости и подтвердите исправление повторным прогоном.',
      options: [],
    },
  ],
  risks: [
    {
      id: 'intel_invalid_data',
      title: 'Некорректные структурированные данные от AI',
      description:
        'Модель возвращает отрицательную сумму или пустую категорию, что может попасть в финансовый реестр без строгой схемы.',
      severity: 'major',
      applicabilityRuleId: 'always',
      testScenarioId: 'INTEL-INVALID-AI',
      availableRemediations: ['fix_mechanism', 'defer_release'],
      fixLabel: 'Включить строгую схему валидации (сумма > 0, непустая категория и дата)',
      provenance: 'simulated',
      evidenceIds: ['ev_our_finance'],
    },
    {
      id: 'intel_cancel_write',
      title: 'Отмена черновика создаёт запись в реестре',
      description:
        'При нажатии «Отмена» черновик сбрасывается с утечкой записи в реестр при небезопасном прототипе.',
      severity: 'critical',
      applicabilityRuleId: 'has_draft_confirm',
      testScenarioId: 'INTEL-CANCEL-WRITE',
      availableRemediations: ['fix_mechanism', 'defer_release'],
      fixLabel: 'Изолировать черновик от реестра до явного подтверждения',
      provenance: 'simulated',
      evidenceIds: ['ev_our_finance'],
    },
    {
      id: 'intel_duplicate_confirm',
      title: 'Повторное подтверждение создаёт дубликат операции',
      description:
        'Двойной клик или повторный запрос на уже подтверждённый черновик создаёт вторую финансовую запись.',
      severity: 'critical',
      applicabilityRuleId: 'has_confirm_or_auto',
      testScenarioId: 'INTEL-DUPLICATE-CONFIRM',
      availableRemediations: ['fix_mechanism', 'defer_release'],
      fixLabel: 'Ввести блокировку повторного подтверждения (одноразовый переход состояния)',
      provenance: 'simulated',
      evidenceIds: ['ev_our_finance'],
    },
    {
      id: 'intel_unauthorized_write',
      title: 'Автоматическая запись за пределами разрешённых правил',
      description:
        'Операция с суммой выше лимита или вне whitelist пытается пройти автоматически без подтверждения.',
      severity: 'critical',
      applicabilityRuleId: 'has_auto_rules',
      testScenarioId: 'INTEL-UNAUTHORIZED-WRITE',
      availableRemediations: ['fix_mechanism', 'exclude_from_pilot', 'defer_release'],
      excludableModuleId: 'auto_policy',
      fixLabel: 'Добавить жёсткий Policy Guard с переводом в ручное подтверждение сверх лимита',
      excludeLabel: 'Отключить авто-запись в пилоте (оставить только черновик)',
      provenance: 'simulated',
      evidenceIds: ['ev_our_finance'],
    },
    {
      id: 'intel_recovery',
      title: 'Отсутствие механизма отката ошибочной авто-операции',
      description:
        'Пользователь не может мгновенно обнаружить и отменить автоматически записанную транзакцию.',
      severity: 'major',
      applicabilityRuleId: 'has_auto_rules',
      testScenarioId: 'INTEL-RECOVERY',
      availableRemediations: ['fix_mechanism', 'exclude_from_pilot', 'defer_release'],
      excludableModuleId: 'auto_policy',
      fixLabel: 'Добавить журнал авто-операций с откатом в 1 действие',
      excludeLabel: 'Отключить авто-запись в пилоте',
      provenance: 'simulated',
      evidenceIds: ['ev_our_finance'],
    },
  ],
};
