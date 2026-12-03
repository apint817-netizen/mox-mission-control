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

export interface WorkflowHighlightCase {
  code: string;
  title: string;
  problem: string;
  correction: string;
  verification: string;
  lesson: string;
}

export const WORKFLOW_HIGHLIGHT_CASES: WorkflowHighlightCase[] = [
  {
    code: 'CASE 01 · ИНСТРУМЕНТЫ',
    title: 'AI выбрал встроенный браузер вместо авторизованного Chrome пользователя',
    problem:
      'На инициализации диалога с ChatGPT агент запустил внутренний браузер-субагент, не имеющий доступа к открытой сессии Саркиса.',
    correction:
      'Product Owner остановил вкладку и перенаправил работу в личный Chrome через Chrome DevTools MCP с изоляцией существующих чатов.',
    verification:
      'Проверен URL нового чата внутри проекта «Поиск работы вайбкодером» без изменения инструкций и соседних диалогов.',
    lesson:
      'Человек задаёт границы доступа и оперативно корректирует выбранный агентом инструмент на раннем шаге.',
  },
  {
    code: 'CASE 02 · ЛОГИКА',
    title: 'Исправление одного риска сбрасывало статус ошибки второго',
    problem:
      'При фиксе первого риска функция invalidateStaleRisks переводила соседние провалившиеся проверки из failed в unverified и скрывала кнопку исправления.',
    correction:
      'Обновлён reducer.ts: устаревшие verified-проверки сбрасываются в unverified, а неисправленные риски честно удерживают статус failed до починки.',
    verification:
      'Добавлен регрессионный тест Vitest и повторный E2E-прогон сценариев Our Finance и ПВЗ Расчёт.',
    lesson:
      'Готовность отдельной фичи нельзя принимать без регрессионной проверки её влияния на соседние состояния.',
  },
  {
    code: 'CASE 03 · ДОСТУПНОСТЬ',
    title: 'Автоаудит WCAG 2.2 выявил вложенные интерактивы и рассинхрон SVG-меток',
    problem:
      'Визуально схема Business X-Ray работала, но @axe-core/playwright зафиксировал nested-interactive и label-content-name-mismatch в SVG-кнопках.',
    correction:
      'Кнопка «Раскрыть схему» вынесена из вложенного контейнера, <rect role="button"> очищен от вложенного текста, текстовый слой переведён в aria-hidden.',
    verification:
      'Повторный прогон Playwright + AxeBuilder на 1440px, 390px и 320px: 0 нарушений WCAG 2.2 AA.',
    lesson:
      'Визуальной проверки недостаточно — доступность и контракты DOM должны проверяться автоматически.',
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
    stepCode: 'STEP 006–009',
    title: 'Тестирование, WCAG/Lighthouse-аудит, ревью техлида и P0-доводка',
    timing: '2026-12-02 · 20:32–21:12 (~40 мин календарно)',
    participants: 'Antigravity · ChatGPT (Tech Lead QA review) · Саркис',
    toolsAndSkills: [
      'Vitest + @vitest/coverage-v8',
      'Playwright + @axe-core/playwright (WCAG 2.2 AA)',
      'Chrome DevTools MCP (Lighthouse audit, performance trace, ревью-сессия в ChatGPT)',
      'npm ci / npm audit + Git history secret scan',
    ],
    keyPrompt:
      'Покрыть параметризованными тестами все 81 комбинацию сценариев и 9 инвариантов QA-002, прогнать Playwright на 320–1920 px + axe-core + Lighthouse, устранить замечания техлида и собрать пакет доказательств для независимого ревью.',
    outcome:
      '14/14 unit/integration тестов (покрытие src/engine: 96.64% statements / 89.93% branches), 8/8 E2E-сценариев на 7 ширинах экрана, Lighthouse Accessibility 100 / Best Practices 100, cold trace LCP 193 ms / CLS 0.00, npm audit: 0 уязвимостей.',
    aiErrorAndFix:
      'Выявленные дефекты: (1) invalidateStaleRisks в reducer.ts сбрасывал failed у второго риска при фиксе первого; (2) @axe-core/playwright выявил nested-interactive и label-content-name-mismatch в SVG/мобильной схеме; (3) в браузере обнаружен 404 на отсутствующий favicon.',
    verification:
      'Чистая переустановка npm ci, typecheck, lint, test:coverage, build, test:e2e, Lighthouse (desktop/mobile) и полный secret scan отслеживаемых файлов и коммитов Git.',
    tokenStats: 'Not available',
  },
  {
    id: 'wf_step_010_01',
    stepCode: 'STEP 010–010.1',
    title: 'Личная приёмка PO, исправление графа и Creative Studio апгрейд',
    timing: '2026-12-02 21:16 – 2026-12-03 13:05 (~25 мин активной работы)',
    participants: 'Саркис (Product Owner) · ChatGPT (Art Direction) · Antigravity',
    toolsAndSkills: [
      'Chrome DevTools MCP (передача скриншота и обратной связи в чат техлида)',
      'Skills: frontend-design, ui-visual-composition, transitions-dev',
      'WEBSITE_TASTE_PROFILE.md (Dual-Theme Mastery & Editorial Rhythm)',
    ],
    keyPrompt:
      'По замечанию Саркиса устранить пересечения линий и обрезку текста в схеме X-Ray (4 колонки вместо 3) и реализовать директиву STEP 010.1: Living Hero с живым переключаемым превью, двойную тему Studio Light × Graphite Dark и редакционный ритм без перегруза текстом.',
    outcome:
      'Схема LiveSystemGraph переведена на 4 колонки с 2-строчным переносом; добавлен Living Hero (01 Задача / 02 Система / 03 Контроль), тема Studio Light по умолчанию с переключателем на Graphite Dark в шапке и редакционный список слоёв в /stack.',
    aiErrorAndFix:
      'Ошибка AI в исходной визуализации: в LiveSystemGraph.tsx узлы контроля и рисков располагались в одной 3-й колонке, из-за чего связи шли назад сквозь карточки рисков, а длинные подписи обрезались в 1 строку. Саркис прислал скриншот на приёмке -> исправлено 4-колончатой маршрутизацией и 2-строчным переносом.',
    verification:
      'Повторный прогон Playwright + @axe-core/playwright в ОБЕИХ темах (Studio Light и Graphite Dark): 0 нарушений WCAG 2.2 AA, 8/8 E2E PASS, 14/14 Vitest PASS, ручной визуальный осмотр новых скриншотов.',
    tokenStats: 'Not available',
  },
  {
    id: 'wf_step_010_02',
    stepCode: 'STEP 010.2',
    title: 'Modern Editorial Motion, фоновые рендеры и Quick Inspect Drawer',
    timing: '2026-12-03 · ~20 мин активной доработки',
    participants: 'Саркис (Product Owner) · ChatGPT (Art Direction) · Antigravity',
    toolsAndSkills: [
      'Subagents: image-generator (генерация 2 архитектурных фонов без текста под Studio Light и Graphite Dark)',
      'Skills: motion-design, transitions-dev, ui-visual-composition',
      'Pure CSS Keyframes + IntersectionObserver + Pointer Spotlight (0 лишних зависимостей)',
    ],
    keyPrompt:
      'По запросу Саркиса добавить современности без визуального шума и неона: 2 тематических архитектурных рендера за градиентным скримом, 1 бегущая строка фактов с паузой по наведению/фокусу, плавный scroll-reveal секций, тонкий hover spotlight и всплывающий Quick Inspect Drawer для быстрого разбора миссий и кейсов.',
    outcome:
      'Защищённое ядро (src/engine/**) сохранено на 100% нетронутым; добавлены модули EditorialMarquee, RevealBlock, ThemeBackdrop, SpotlightSurface и QuickInspectDrawer с полной поддержкой prefers-reduced-motion и сохранением CLS 0.00.',
    verification:
      'Полный прогон typecheck, lint, Vitest (14/14), Vite build, Playwright + @axe-core/playwright в Studio Light и Graphite Dark и Lighthouse/Trace аудит.',
    tokenStats: 'Not available',
  },
  {
    id: 'wf_step_010_03',
    stepCode: 'STEP 010.3',
    title: 'Непрерывная бегущая строка, WebP-фоны, кинетический Hero и SVG-микросхемы',
    timing: '2026-12-03 · ~15 мин',
    participants: 'Саркис (Product Owner) · ChatGPT (Art Direction) · Antigravity',
    toolsAndSkills: [
      'Subagents: image-generator (происхождение фонов hero-backdrop-light/dark), сжатие в WebP через Pillow',
      'Skills: motion-design, frontend-design, ui-visual-composition',
      'Chrome DevTools MCP (холодный trace LCP/INP/CLS + Lighthouse)',
    ],
    keyPrompt:
      'По фидбеку Саркиса сделать бегущую строку бесконечной без остановки на наведении, перевести фоновые рендеры в WebP и добавить ещё выразительных студийных приёмов (каскадная типографика, счётчики фактов, кастомные SVG-микросхемы кейсов и тактильная фактура).',
    outcome:
      'Убрана пауза marquee на hover/focus; фоны уменьшены в 20–30 раз (17.59 КБ / 23.90 КБ WebP); добавлены AnimatedCounter (81/9/17/4), CaseMicroDiagram в Drawer и /cases, матовое зерно холста и лёгкий 1.5° tilt на HeroSystemPreview.',
    verification:
      'typecheck (0), lint (0), Vitest 14/14, Playwright 8/8 (включая проверку animationPlayState === running на hover по marquee и 0 нарушений WCAG 2.2 AA в обеих темах), cold LCP 294 ms, INP 13 ms, CLS 0.00.',
    tokenStats: 'Not available',
  },
  {
    id: 'wf_step_011',
    stepCode: 'STEP 011',
    title: 'Security Gate, публикация GitHub и деплой на GitHub Pages',
    timing: '2026-12-03 18:26–19:08 (~42 мин)',
    participants: 'Саркис (PO) · ChatGPT (Tech Lead) · Antigravity',
    toolsAndSkills: [
      'GitHub CLI (gh) + GitHub Actions (actions/deploy-pages@v4)',
      'npm audit + Git history secret scan',
      'Chrome DevTools MCP (production HTTP/console/network check, Lighthouse 100/100/100, cold trace)',
    ],
    keyPrompt:
      'Саркис утвердил публикацию репозитория на GitHub и деплой прямо внутри GitHub Pages. Провести Pre-Push Security Gate, настроить base и HTTP 200 entrypoints в CI, задеплоить и проверить боевую ссылку без авторизации и консольных ошибок.',
    outcome:
      'Открыт публичный репозиторий github.com/apint817-netizen/mox-mission-control (main) и опубликовано рабочее приложение на apint817-netizen.github.io/mox-mission-control/ (все 9 прямых маршрутов возвращают HTTP 200).',
    verification:
      'Production Lighthouse (desktop): Accessibility 100, Best Practices 100, SEO 100, Agentic Browsing 100; CLS 0.00, 0 console/network errors; 0 уязвимостей и 0 секретов в коде и истории Git.',
    tokenStats: 'Not available',
  },
];
