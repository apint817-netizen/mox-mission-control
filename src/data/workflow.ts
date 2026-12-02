export interface WorkflowStage {
  id: string;
  stepCode: string;
  title: string;
  timing: string;
  participants: string;
  toolsAndSkills: string[];
  keyPrompt: string;
  outcome: string;
  aiErrorAndFix?: string;
  verification: string;
  tokenStats: string;
}

export const WORKFLOW_PRINCIPLES = [
  {
    title: 'Распределение ролей',
    text: 'Саркис (Product Owner) задаёт продуктовую рамку, корректирует курс и принимает работу. ChatGPT в отдельном чате проекта выступает как Technical Lead и архитектор. Antigravity реализует код, тесты и документацию. MainGPT координирует стратегию трудоустройства.',
  },
  {
    title: 'Context Engineering & Zero-Fake',
    text: 'В промпты передавалось сверенное ТЗ из Notion и только подтверждённые факты по реальным продуктам (ПВЗ Расчёт, Дым Лояльность, Our Finance, Hotel Control Center с честным статусом). Вымышленные метрики и «очки разработчика» запрещены на уровне архитектуры.',
  },
  {
    title: 'Прозрачность метрик',
    text: 'Везде, где инструмент не отдаёт точное число токенов или внутренних шагов, в логе и интерфейсе честно указано Not available — цифры не реконструируются задним числом.',
  },
];

export const WORKFLOW_STAGES: WorkflowStage[] = [
  {
    id: 'wf_step_001',
    stepCode: 'STEP 001',
    title: 'Инициализация, сверка Notion и запуск диалога с техлидом',
    timing: '2026-12-02 · 19:51–20:02 (11 мин календарно)',
    participants: 'Саркис (PO) · Antigravity · Browser Subagent · ChatGPT',
    toolsAndSkills: [
      'Antigravity (Gemini 4 Hydrogen High)',
      'Browser Subagent (flash)',
      'Chrome DevTools MCP (list_pages, new_page, fill, click, take_snapshot, evaluate_script)',
      'Git / GitHub CLI',
    ],
    keyPrompt:
      'Передача в новый чат проекта ChatGPT сверенного задания из Notion (61 блок), подтверждённого контекста кандидата и запроса на 3 интерактивные концепции со сравнением по 6 критериям без начала реализации до согласования.',
    outcome:
      'ТЗ сверено с Notion без расхождений; создан отдельный изолированный Git-репозиторий; получены 3 концепции от ChatGPT (лидер — AI Mission Control, 56/60).',
    aiErrorAndFix:
      'Ошибка AI: Antigravity сначала открыл ChatGPT во встроенном браузере внутри среды вместо авторизованного Chrome Саркиса. Саркис остановил вкладку и потребовал использовать свой браузер. Исправление: переключение на chrome-devtools MCP к открытому Chrome Саркиса, создание и переименование чата «MOX Creative Studio — Тестовое задание» без изменения существующих чатов.',
    verification:
      'Проверено наличие 61 блока Notion через host-facts, свободное место на дисках (E: 192.94 GB), авторизация gh CLI и итоговый URL/заголовок нового чата.',
    tokenStats: 'Not available (не экспонируется интерфейсом Antigravity / ChatGPT Web)',
  },
  {
    id: 'wf_step_002_003',
    stepCode: 'STEP 002–003',
    title: 'Утверждение концепции, продуктовая спецификация и арт-дирекшен',
    timing: '2026-12-02 · 20:04–20:15 (11 мин календарно)',
    participants: 'Саркис (PO) · ChatGPT (Tech Lead) · Antigravity',
    toolsAndSkills: [
      'ChatGPT (отдельный чат проекта)',
      'Skills: frontend-design, ui-visual-composition, frontend-design-system, transitions-dev',
      'Website Taste Profile (локальный ориентир композиции)',
    ],
    keyPrompt:
      'Зафиксировать гибридную механику AI Mission Control × Release Room × Business X-Ray, 4-сценовую структуру, правила инвалидации, 5 характеристик состояния без «баллов», цветовую/типографическую систему и матрицу тестов DoD.',
    outcome:
      'Product Owner делегировал детальную реализацию связке ChatGPT + Antigravity; зафиксированы 6 документов спецификации в docs/ (PRODUCT_SPEC, ART_DIRECTION, ARCHITECTURE, ACCEPTANCE_CRITERIA, SCENARIO_MATRIX, EVIDENCE_REGISTER).',
    verification:
      'Полная выгрузка спецификации из чата техлида и перенос доменных контрактов в TypeScript-типы без расхождения терминов.',
    tokenStats: 'Not available',
  },
  {
    id: 'wf_step_004_005',
    stepCode: 'STEP 004–005',
    title: 'Фундамент, чистый Scenario Engine, три миссии, Live System и UI',
    timing: '2026-12-02 · 20:15–20:32 (17 мин календарно)',
    participants: 'Antigravity (реализация) · ChatGPT (по согласованной архитектуре)',
    toolsAndSkills: [
      'React 19 + TypeScript (strict + noUncheckedIndexedAccess) + Vite + Tailwind CSS v4',
      'Локальные WOFF2 (@fontsource/manrope, @fontsource/ibm-plex-mono)',
      'Изолированный слой src/engine/ (без зависимостей от DOM/React)',
    ],
    keyPrompt:
      'Реализовать чистый Scenario Engine с каскадной инвалидацией, 3 миссии (27 базовых опций, 81 комбинация), 3 интерактивные песочницы Release Gate, SVG-схему Business X-Ray и полный адаптивный интерфейс под 320–1920 px.',
    outcome:
      'Собраны движок, песочницы Operations/Scale/Intelligence, живой SVG-граф с инспектором узлов, 7-блочный динамический Mission Report и обязательные разделы AI Workflow / Стек / Реальные кейсы.',
    aiErrorAndFix:
      'Ошибки сборки и зависимостей: (1) typescript@^7.0.2 конфликтовал с peer-зависимостью typescript-eslint; (2) свежие @babel/*@7.29.17 отдавали HTTP 404 на CDN npm; (3) ESLint react-hooks/set-state-in-effect и react-refresh. Исправление: фиксация typescript@^5.8.3, установка детерминированных зависимостей через --before=2026-12-02T15:00:00Z без ручных костылей overrides, вынос useMissionContext и вычисление состояния закрытия/активного узла на рендере без лишних useEffect.',
    verification:
      'tsc --noEmit (0 ошибок), eslint . (0 ошибок и предупреждений), vite build (0 ошибок).',
    tokenStats: 'Not available',
  },
  {
    id: 'wf_step_006_007',
    stepCode: 'STEP 006–007',
    title: 'Unit/E2E тестирование, WCAG-аудит, визуальный QA и ревью техлида',
    timing: '2026-12-02 · 20:32–20:50 (~18 мин календарно)',
    participants: 'Antigravity · ChatGPT (Tech Lead QA review) · Саркис (приёмка перед публикацией)',
    toolsAndSkills: [
      'Vitest + @vitest/coverage-v8',
      'Playwright + @axe-core/playwright (WCAG 2.2 AA)',
      'Skills: frontend-visualqa, design-qa',
      'Chrome DevTools MCP (передача QA-пакета техлиду в ChatGPT)',
    ],
    keyPrompt:
      'Покрыть параметризованными тестами все 81 комбинацию сценариев и 3 песочницы, прогнать Playwright E2E на 1440px/390px/320px + axe-core, проверить скриншоты глазами, устранить баги и синхронизировать документацию.',
    outcome:
      '13 unit/integration тестов (100% прохождение, покрытие src/engine: 96.44% statements / 89.73% branches), 8 desktop/mobile E2E-сценариев и 0 нарушений WCAG 2.2 AA; проверены скриншоты всех экранов и сформирован QA_REPORT.md.',
    aiErrorAndFix:
      'Баги, выявленные автотестами и визуальной проверкой: (1) invalidateStaleRisks в reducer.ts сбрасывал статус failed у остальных неисправленных рисков в unverified, скрывая кнопку фикса; (2) @axe-core/playwright выявил nested-interactive и label-content-name-mismatch в SVG-узлах и мобильной карточке графа; (3) на /stack нечётная 7-я карточка и 4 карточки компетенций в Отчёте оставляли пустую колонку. Исправление: сохранение failed до реального фикса в reducer.ts, вынос кнопки «Раскрыть схему» и перевод <rect role="button"> в изолированный элемент с aria-hidden текстовым слоем, балансировка сеток и очистка сырых бэктиков в /stack.',
    verification:
      'Повторный полный прогон typecheck, lint, test:coverage, build, test:e2e и regex-проверки секретов в src/, dist/ и git diff.',
    tokenStats: 'Not available',
  },
];
