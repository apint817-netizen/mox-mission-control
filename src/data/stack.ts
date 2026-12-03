export type StackCategory = 'Runtime' | 'Development & QA' | 'Infrastructure' | 'Excluded';

export interface StackItem {
  id: string;
  category: StackCategory;
  layer: string;
  technology: string;
  status: 'used' | 'intentionally_omitted';
  purpose: string;
  rationale: string;
  tradeoffs: string;
}

export const STACK_ITEMS: StackItem[] = [
  {
    id: 'stack_frontend',
    category: 'Runtime',
    layer: 'Frontend UI',
    technology: 'React 19 + TypeScript (strict) + React Router',
    status: 'used',
    purpose: 'Компонентный интерфейс, маршрутизация между миссиями, отчётом и обязательными разделами.',
    rationale:
      'Строгая типизация (strict: true, noUncheckedIndexedAccess: true) удерживает контракт между движком сценариев и UI без рантайм-сюрпризов.',
    tradeoffs: 'Добавляет сборку по сравнению с чистым HTML/JS, но даёт предсказуемость при 81 комбинации сценариев.',
  },
  {
    id: 'stack_engine',
    category: 'Runtime',
    layer: 'Бизнес-логика',
    technology: 'Изолированный детерминированный Scenario Engine (Pure TS)',
    status: 'used',
    purpose: 'Обработка решений, каскадная инвалидация, песочницы Release Gate, граф и генерация Mission Report.',
    rationale:
      'Полностью отделён от React, DOM и координат SVG — всю логику можно проверять параметризованными unit-тестами за миллисекунды.',
    tradeoffs: 'Требует явного описания эффектов в типизированных данных вместо быстрых inline-условий в компонентах.',
  },
  {
    id: 'stack_styling',
    category: 'Runtime',
    layer: 'Стили и визуальная система',
    technology: 'Tailwind CSS v4 + собственные CSS-токены + локальные WOFF2 (@fontsource Manrope & IBM Plex Mono)',
    status: 'used',
    purpose: 'Редакционная типографика с полной поддержкой кириллицы, точные токены контраста и адаптивный mobile/desktop UX.',
    rationale:
      'Шрифты встроены в сборку локально, поэтому типографика не зависит от внешнего CDN; CSS-токены держат контраст >= 4.5:1 и reduced-motion.',
    tradeoffs: 'Размер бандла чуть больше за счёт локальных кириллических шрифтов, зато нет FOUT и сетевых отказов.',
  },
  {
    id: 'stack_graph',
    category: 'Runtime',
    layer: 'Живая схема (Business X-Ray)',
    technology: 'Собственный адаптивный SVG-рендерер',
    status: 'used',
    purpose: 'Визуализация узлов системы (акторы, процессы, модули, данные, агенты, контроль, риски) с клавиатурной инспекцией.',
    rationale:
      'Тяжёлые библиотеки графов избыточны для структурированных схем до 12 узлов и ухудшают мобильный UX. Собственный SVG читает данные напрямую из Scenario Engine и имеет текстовую альтернативу для скринридеров.',
    tradeoffs: 'Фиксированная семантическая компоновка вместо свободного перетаскивания узлов.',
  },
  {
    id: 'stack_qa',
    category: 'Development & QA',
    layer: 'Тестирование и доступность',
    technology: 'Vitest + @vitest/coverage-v8 + Playwright + @axe-core/playwright + ESLint',
    status: 'used',
    purpose: 'Проверка всех 81 комбинаций сценариев, регрессий песочниц, desktop/mobile E2E-маршрутов и WCAG 2.2 AA.',
    rationale:
      'Качество подтверждается не только глазами разработчика, но и воспроизводимыми прогонами в реальном браузере и на уровне чистой логики.',
    tradeoffs: 'Увеличивает время подготовки релиза, но снижает риск скрытых регрессий после правок.',
  },
  {
    id: 'stack_ai_dev',
    category: 'Development & QA',
    layer: 'AI, MCP и Skills в разработке',
    technology: 'ChatGPT (Technical Lead) + Antigravity / Gemini 4 Hydrogen + Browser Subagent + Chrome DevTools MCP',
    status: 'used',
    purpose: 'Сверка ТЗ в Notion, проектирование архитектуры в отдельном чате, генерация кода, автоматизация в Chrome и визуальное QA.',
    rationale:
      'Использовались профильные скиллы (frontend-design, ui-visual-composition, frontend-design-system, transitions-dev, chrome-devtools) и внутренний ориентир композиции (WEBSITE_TASTE_PROFILE.md).',
    tradeoffs: 'Требует ручной дисциплины контекста и строгого ведения AI_WORKLOG.md без придуманных метрик.',
  },
  {
    id: 'stack_hosting',
    category: 'Infrastructure',
    layer: 'Репозиторий, сборка и хостинг',
    technology: 'Git / GitHub + Vite Production Build + GitHub Pages (Actions CI/CD)',
    status: 'used',
    purpose: 'Воспроизводимая установка (package-lock.json / npm ci), сборка dist/ и публикация статического SPA на GitHub Pages без авторизации.',
    rationale:
      'Публикация идёт напрямую из репозитория через GitHub Actions: на каждый известный маршрут копируется entry HTML, поэтому прямые переходы и обновление страницы возвращают HTTP 200 без внешнего сервера.',
    tradeoffs: 'Прогресс хранится локально в localStorage браузера пользователя (с безопасным fallback).',
  },
  {
    id: 'stack_backend_omitted',
    category: 'Excluded',
    layer: 'Backend',
    technology: 'Не используется (осознанно исключён)',
    status: 'intentionally_omitted',
    purpose: 'Серверные API не требуются для работы симулятора.',
    rationale:
      'Вся бизнес-логика симуляции и песочниц детерминированно исполняется в клиенте. Лишний сервер усложнил бы деплой, добавил точки отказа и ничего не дал бы пользовательскому опыту.',
    tradeoffs: 'Отсутствует межустройственная синхронизация прогресса — для тестового задания длительностью 3–5 минут это оптимальный компромисс.',
  },
  {
    id: 'stack_db_omitted',
    category: 'Excluded',
    layer: 'База данных',
    technology: 'Не используется (вместо неё версионированный localStorage)',
    status: 'intentionally_omitted',
    purpose: 'Приложение не собирает персональные данные и не требует общих таблиц между пользователями.',
    rationale:
      'Хранение прогресса миссий в localStorage с валидацией schemaVersion сохраняет сценарий при перезагрузке без серверной БД, регистрации и рисков приватности.',
    tradeoffs: 'Данные привязаны к текущему браузеру; предусмотрена безопасная работа и при отключённом хранилище.',
  },
  {
    id: 'stack_runtime_ai_omitted',
    category: 'Excluded',
    layer: 'Runtime AI API (LLM внутри приложения)',
    technology: 'Не используется в рантайме (AI применялся в разработке)',
    status: 'intentionally_omitted',
    purpose: 'Исключены вызовы внешних LLM-API с клиента или через прокси при прохождении симулятора.',
    rationale:
      'Утечка API-ключей в клиентском коде запрещена ТЗ, а бесплатный публичный прокси без авторизации непредсказуем по задержкам, лимитам и стабильности ответов. Зрелый AI-first подход — применять AI там, где он даёт пользу (архитектура, разработка, QA), а не вставлять нестабильный чат ради галочки.',
    tradeoffs: 'Песочницы работают на заранее смоделированных сценариях, что честно указано в интерфейсе.',
  },
];
