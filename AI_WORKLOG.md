# AI_WORKLOG.md — MOX Creative Studio Test Assignment (`MOX_TEST_001`)

> Журнал AI-разработки ведётся с момента инициализации задачи по принципу **Zero-Fake**: фиксируются только подтверждённые действия, реальные промпты, ошибки AI, ручные корректировки и фактические временные интервалы. Если статистика токенов не предоставляется инструментом, указывается `Not available` — цифры не выдумываются задним числом.

---

## Сводка проекта
- **Идентификатор задачи:** `MOX_TEST_001`
- **Позиция:** AI-first Developer — MOX Creative Studio
- **Product Owner:** Саркис Авакян
- **Technical Lead / Product Architect:** ChatGPT (отдельный чат `MOX Creative Studio — Тестовое задание` в проекте «Поиск работы вайбкодером»)
- **Technical Executor:** Antigravity (модель: Gemini 4 Hydrogen (High))
- **Strategic Career Coordinator:** MainGPT (основной чат)
- **Рабочая директория / репозиторий:** `E:\Antigravity work\mox-creative-studio-test` (изолированный Git-репозиторий, ветка `master`, без изменений в других проектах)

---

## STEP 001 — Инициализация и изучение требований
- **Дата / время (локальное):** `2026-12-02 19:51` – `2026-12-02 20:02` (UTC+3)
- **Фактическое время этапа:** ~11 минут календарного времени (включая ожидание генерации ответа ChatGPT ~3.5 мин и переключение браузера по корректировке Product Owner)
- **Статистика токенов:** `Not available` (не экспонируется интерфейсом Antigravity / ChatGPT Web)

### Использованные инструменты, модели и MCP
1. **Antigravity (Gemini 4 Hydrogen High)** — координация инициализации, проверка ресурсов, сверка требований, ведение документации.
2. **Browser Subagent (`browser`, модель `flash`)** — чтение и полная верификация оригинального задания работодателя в Notion (`61` блок, проверка отсутствия скрытых toggles/вложенных страниц).
3. **Chrome DevTools MCP (`chrome-devtools`: `list_pages`, `new_page`, `take_snapshot`, `fill`, `click`, `press_key`, `evaluate_script`)** — работа в авторизованном браузере Саркиса, создание и переименование чата внутри проекта ChatGPT без вмешательства в существующие чаты.
4. **PowerShell / Git / GitHub CLI** — проверка дискового пространства, наличия CLI-инструментов и инициализация отдельного репозитория.

### Ключевой промпт этапа (передан в ChatGPT)
Передан полный сверенный контекст:
- Ролевая модель (`Product Owner` — Саркис, `Technical Lead` — ChatGPT, `Executor` — Antigravity, `Career Coordinator` — MainGPT).
- Сверенный текст задания из Notion («Тестовое задание | AI-first Developer в MOX — Почему с тобой стоит работать», 9 обязательных требований + акцент «не нужно доказывать, что ты лучше других кандидатов»).
- Подтверждённый профиль кандидата (ПВЗ Расчёт, Дым Лояльность, Our Finance, Hotel Control Center с честным статусом; позиционирование как AI-first product builder, а не классического fullstack-кодера).
- Предварительная концепция `AI Mission Control` от MainGPT и запрос на минимум 3 концепции, сравнение по 6 критериям, рекомендацию архитектуры и плана до начала реализации.

### Ошибки AI и корректировки Product Owner
- **Ошибка AI:** На шаге открытия ChatGPT Antigravity запустил встроенный браузер-субагент внутри среды Antigravity вместо личного браузера Саркиса с активной сессией.
- **Решение / корректировка Саркиса:** Саркис перехватил управление вкладкой (`Stop`) и явно указал: *«Стоп ты запустил браузер внутри антигравити, а мне нужно чтобы ты запустил мой браузер»*.
- **Исправление:** Выполнено переключение на `chrome-devtools` MCP, подключённый к открытому Chrome Саркиса; создан новый чат внутри проекта «Поиск работы вайбкодером» без изменения существующих чатов и инструкций проекта.

### Способы проверки
- Полная выгрузка и проверка 61 блока страницы Notion (подтверждено через `BROWSER_HOST_FACTS`).
- Проверка дисков (`E:` 192.94 GB свободно, `C:` 32.44 GB свободно) и CLI (`git 2.47.1`, `node v22.12.0`, `npm 10.9.0`, `python 3.12.10`, `gh 2.81.0` авторизован как `apint817-netizen`).
- Проверка создания изолированного Git-репозитория в `E:\Antigravity work\mox-creative-studio-test`.
- Проверка URL чата (`https://chatgpt.com/g/g-p-6af97a5efe988191b54671a88b92c206-poisk-raboty-vaibkoderom/c/6b104e01-3550-83ed-a14f-d4a94221a4fe`), принадлежности к проекту и переименования в `MOX Creative Studio — Тестовое задание`.

### Результат этапа
- Оригинальное ТЗ сверено с Notion, расхождений не выявлено.
- Отдельный чат в ChatGPT создан, контекст передан, получены 3 концепции, сравнительная матрица, предварительная архитектура и план на 12 шагов.
- Реализация кода **не начата** — ожидает согласования концепции с Product Owner (переход к STEP 002).

---

## STEP 002–003 — Утверждение концепции, продуктовая спецификация и арт-дирекшен
- **Дата / время (локальное):** `2026-12-02 20:04` – `2026-12-02 20:15` (UTC+3)
- **Фактическое время этапа:** ~11 минут календарного времени
- **Статистика токенов:** `Not available`

### Разделение работы (Human vs AI)
- **Product Owner (Саркис):** Одобрил вектор `AI Mission Control` и явно делегировал детальную проработку связке ChatGPT + Antigravity: *«Делайте на своём усмотрение с GPT но сделать нужно пиздато, я в вас верю»*.
- **Technical Lead (ChatGPT):** Зафиксировал гибридную механику `AI Mission Control × Release Room × Business X-Ray`, 4-сценовую структуру, правила каскадной инвалидации, 5 характеристик состояния без вымышленных «баллов», дизайн-систему и критерии приёмки.
- **Technical Executor (Antigravity):** Перенёс спецификацию в 6 версионированных документов в `docs/` и активировал профильные skills (`frontend-design`, `ui-visual-composition`, `frontend-design-system`, `transitions-dev`).

### Результат этапа
Созданы и выверены артефакты спецификации:
- `docs/PRODUCT_SPEC.md`
- `docs/ART_DIRECTION.md`
- `docs/ARCHITECTURE.md`
- `docs/ACCEPTANCE_CRITERIA.md`
- `docs/SCENARIO_MATRIX.md`
- `docs/EVIDENCE_REGISTER.md`

---

## STEP 004–005 — Фундамент, Scenario Engine и интерактивный UI
- **Дата / время (локальное):** `2026-12-02 20:15` – `2026-12-02 20:32` (UTC+3)
- **Фактическое время этапа:** ~17 минут календарного времени
- **Статистика токенов:** `Not available`

### Использованные инструменты и стек
- `React 19`, `TypeScript 5.8` (`strict: true`, `noUncheckedIndexedAccess: true`), `Vite`, `Tailwind CSS v4`, `react-router-dom`.
- Локальные кириллические шрифты `@fontsource/manrope` и `@fontsource/ibm-plex-mono`.
- Изолированный доменный слой `src/engine/` без зависимостей от React/DOM.

### Ключевой промпт этапа
Реализовать чистый детерминированный `Scenario Engine` с каскадной инвалидацией, 3 миссии (`Operations`, `Scale`, `Intelligence`) — 27 базовых опций / 81 комбинация, 3 интерактивные песочницы `Release Gate`, живую SVG-схему `Business X-Ray` с клавиатурной навигацией, 7-блочный динамический `Mission Report` и обязательные разделы `AI Workflow`, `Стек`, `Реальные кейсы`.

### Ошибки AI, сбои инфраструктуры и способы их исправления
1. **`typescript@^7.0.2` peer dependency conflict:** Начальный шаблон `package.json` содержал несуществующую для `typescript-eslint` версию TypeScript `^7.0.2` (`>=4.8.4 <6.1.0`). **Исправление:** зафиксирован `typescript@^5.8.3`.
2. **HTTP 404 на свежих пакетах `@babel/*@7.29.17`:** Пакеты, опубликованные в npm за ~4 минуты до установки, ещё не распространились на CDN и ломали `npm install`. Временная попытка ручных `overrides` была отброшена, так как проблему решала чистая временная отсечка реестра: **Исправление:** выполнена установка `npm install -D --before=2026-12-02T15:00:00Z`, что сформировало воспроизводимый `package-lock.json` без обходных хаков.
3. **Strict TypeScript и ESLint React 19:** Выявлены нарушения `react-hooks/set-state-in-effect` (`SiteHeader.tsx`, `LiveSystemGraph.tsx`), `react-refresh/only-export-components` и потенциально `undefined` индексы при `noUncheckedIndexedAccess`. **Исправление:** `useMissionContext` вынесен в отдельный модуль, синхронизация активного узла графа и закрытие мобильного меню переведены в вычисления во время рендера без `useEffect`, добавлены типизированные fallback-константы.

### Способы проверки и результат
- `npm run typecheck`: `0` ошибок.
- `npm run lint`: `0` ошибок, `0` предупреждений.
- `npm run build`: успешная production-сборка `dist/` (gzip JS `~131 kB`, CSS `~26 kB`).

---

## STEP 006–009 — Тестирование, WCAG/Lighthouse-аудит, ревью техлида и P0-доводка
- **Дата / время (локальное):** `2026-12-02 20:32` – `2026-12-02 21:05` (UTC+3)
- **Фактическое время этапа:** ~33 минуты календарного времени
- **Статистика токенов:** `Not available`

### Выявленные баги и исправления (через тесты, визуальный осмотр и ревью техлида)
1. **Логический баг каскадной инвалидации (`src/engine/reducer.ts`):** При применении исправления к одному риску `invalidateStaleRisks` переводил остальные уже провалившиеся (`failed`) риски обратно в `unverified`, из-за чего в интерфейсе исчезали кнопки устранения для второго риска. **Исправление:** `invalidateStaleRisks` сохраняет статус `failed` для ещё не исправленных рисков и инвалидирует в `unverified` только `verified`-проверки.
2. **Нарушения WCAG 2.2 AA от `@axe-core/playwright` (`LiveSystemGraph.tsx` и Release Gate):**
   - `nested-interactive`: мобильная карточка схемы была кликабельным контейнером вокруг кнопки «Раскрыть схему». **Исправление:** кнопка вынесена отдельно, превью графа оставлено с `aria-hidden="true"`.
   - `label-content-name-mismatch` в SVG: `<rect role="button">` содержал вложенный `<text>`. **Исправление:** `<rect role="button">` сделан самозакрывающимся элементом, текстовый слой рендерится с `aria-hidden="true"` и `pointerEvents="none"`.
   - `heading-order`: скорректирована иерархия `h1 -> h2 -> h3` в панелях Release Gate.
3. **Покрытие движка Vitest:** Первый прогон показал `69.56%` statements / `57.17%` branches из-за учёта чисто типовых файлов и нехватки краевых тестов. После доработок и добавления регрессионного теста `QA-002` — **14/14 тестов (3 файла), 96.64% statements / 89.93% branches / 100% functions / 98.70% lines**.
4. **Визуальная полировка, консоль браузера и замечания Technical Lead (`CONDITIONAL PASS -> P0 closure`):**
   - В `StackPage` добавлены теги категорий (`Runtime`, `Development & QA`, `Infrastructure`) и `md:col-span-2` на нечётную 7-ю карточку; в `MissionReportPage` 4 компетенции выровнены в `2×2`.
   - В `AiWorkflowPage` добавлена секция `CASE 01..03` для быстрого чтения ключевых уроков без перегруза длинным логом.
   - Добавлен `public/favicon.svg` для устранения единственного `404` в консоли браузера при предпросмотре.
   - При съёмке `fullPage`-скриншотов в Playwright добавлен `window.scrollTo(0, 0)` во избежание артефакта склейки sticky-шапки.

### Финальная верификация этапа (статус публикации: `NOT DEPLOYED`)
- `npm ci --no-audit --no-fund`: `218` пакетов установлено чисто из `package-lock.json` (`0` уязвимостей в `npm audit`).
- `npm run typecheck`, `npm run lint`, `npm run test:coverage` (`14/14`), `npm run build`, `npm run test:e2e` (`8/8` desktop/mobile по 7 ширинам `320..1920 px`, `0` нарушений `axe-core`, `0` console/page ошибок).
- Lighthouse (`vite preview` desktop + mobile): Accessibility **100**, Best Practices **100**, SEO **91**. (Firefox/WebKit: `NOT TESTED` — не установлены в локальном Playwright).
- Полный secret scan по всем отслеживаемым файлам, истории коммитов Git и `dist/`: `0` совпадений.
- Подготовлены отчёты: `docs/QA_REPORT.md`, `docs/TEST_TRACEABILITY_MATRIX.md`, `docs/BUILD_REPORT.md`, `docs/SECURITY_REPORT.md`; пакет направлен техлиду (ChatGPT) и Product Owner.

---

## STEP 010–010.1 — Личная приёмка Product Owner, фикс схемы и Creative Studio Visual Polish
- **Дата / время (локальное):** `2026-12-02 21:16` – `2026-12-03 13:05` (~25 мин активной работы в двух сессиях)
- **Статистика токенов:** `Not available`

### Фактические действия и решения Product Owner (Саркиса)
1. **Обнаружение дефекта схемы на реальном просмотре (`2026-12-02 21:16`):** Саркис лично прошёл приложение в Chrome (`127.0.0.1:4173`), прислал скриншот экрана `Mission Report` (`12` узлов в `Live System X-Ray`) и указал: *«Иллюстрации чуть ломано выглядят, переживаю что им зашло»*.
2. **Причина бага в `LiveSystemGraph.tsx`:** Узлы `control` и `risk` размещались в одной 3-й колонке, из-за чего пунктирные связи рисовали кривые назад прямо сквозь карточки рисков, а длинные кириллические названия обрезались в одну строку с `…`.
3. **Исправление 1 (`cfff3ec`):** `LiveSystemGraph.tsx` перестроен в **4 колонки** (`Актор / AI-контур` → `Процесс / Модули` → `Данные / Контроль` → `Риски`) с 2-строчным переносом текста (`wrapLabelLines`) — пересечения и обрезки устранены.
4. **Выбор направления Creative Studio (`Вариант 2`):** Саркис попросил усилить подачу совместно с ChatGPT (*«Вариант 2 конечно, постарайтесь с чатом ещё»*) и утвердил реализацию директивы `STEP 010.1` без изменения проверенной бизнес-логики `src/engine/`.

### Реализованные изменения `STEP 010.1`
- **Living Hero (`HeroSystemPreview.tsx` + `EntryPage.tsx`):** Крупный заголовок «Каждое решение меняет систему», минимум пояснительного текста, живой интерактивный виджет-модель в Hero (`01 Задача` / `02 Система` / `03 Контроль`) и редакционные нумерованные строки выбора миссий.
- **Двойная тема `Studio Light` (по умолчанию) × `Graphite Dark` (`tokens.css`, `theme.ts`, `SiteHeader.tsx`):** Тёплая архитектурная бумага (`#F5F1E8`) + терракотовый акцент (`#90452F`) с переключателем в шапке (`data-theme`), сохранением выбора и токенизацией всех цветов `LiveSystemGraph` через CSS-переменные (включая токен контраста текста кнопок `--accent-cta-text`).
- **Editorial Rhythm:** Раздел `Стек` переведён в чистый редакционный список с hairline-разделителями вместо однообразной сетки карточек; усилен баннер `Release Gate`.

### Верификация после доработки
- `npm run typecheck`, `npm run lint`, `npm run test:coverage` (`14/14` Vitest, `96.64%` statements / `89.93%` branches), `npm run build` — **PASS**.
- `npm run test:e2e` (`Playwright` + `@axe-core/playwright`): `8/8 PASSED`, **0 нарушений WCAG 2.2 AA в обеих темах** (`Studio Light` и `Graphite Dark`), проверено переключение темы с сохранением при `reload()` и визуальный осмотр новых скриншотов.

---

## STEP 010.2 — Modern Editorial Motion, фоновые рендеры и Quick Inspect Drawer
- **Дата / время (локальное):** `2026-12-03` (~20 мин активной доработки)
- **Статистика токенов:** `Not available`

### Запрос Product Owner и архитектурные границы
- После просмотра `STEP 010.1` Саркис запросил добавить современности и динамики: бегущие строки, всплывающие блоки и фоновые картинки.
- Совместно с ChatGPT утверждена директива `STEP 010.2`: усилить визуальный уровень Creative Studio без изменения защищённого ядра (`src/engine/**`), без неона, без тяжёлых JS-анимаций и без нарушения `CLS 0.00` и контраста.

### Реализованные изменения `STEP 010.2`
- **Тематические архитектурные фоны (`src/assets/hero-backdrop-light.webp`, `hero-backdrop-dark.webp`, `ThemeBackdrop.tsx`):** Два сгенерированных студийных рендера без текста (происхождение: субагент Antigravity `image-generator` / модель Imagen; алебастр/шампань для `Studio Light` и матовый сланец/бронза для `Graphite Dark`), оптимизированные из JPG в WebP (`17.59 КБ` и `23.90 КБ`), уложенные за градиентным скримом в Hero и верхнем баннере `/cases`.
- **Editorial Marquee (`EditorialMarquee.tsx`):** Непрерывная бегущая строка подтверждённых фактов (`ПВЗ Расчёт · в работе с мая 2026`, `Дым Лояльность · 9 точек · 17 продавцов`, `Our Finance · локальный тест confirm-before-write · без дублей`, `Pure TypeScript Core · 81 сценарий`) с кнопкой доступности `Пауза / Пуск` и статичным переносом при `prefers-reduced-motion: reduce`.
- **Scroll Reveal & Pointer Spotlight (`RevealBlock.tsx`, `SpotlightSurface.tsx`, `HeroSystemPreview.tsx`):** Плавный `IntersectionObserver`-reveal (`opacity` + `transform`, `cubic-bezier(0.16, 1, 0.3, 1)`) с fallback от залипания пустых секций при статичных снимках, лёгкое свечение карточки под курсором и компактные полупрозрачные плашки в `HeroSystemPreview`.
- **Единый всплывающий паттерн `QuickInspectDrawer.tsx`:** Доступная боковая панель быстрого разбора миссий и реальных кейсов (кнопка `Разбор` / `Быстрый разбор`, закрытие по `Escape` и клику по фону, возврат фокуса).

### Верификация `STEP 010.2`
- `git diff --name-only cfff3ec -- src/engine`: `0` изменённых файлов в защищённом ядре.
- `npm run typecheck`, `npm run lint`, `npm run test:coverage` (`14/14` Vitest), `npm run build` (`dist/index.html` + `504.52 kB` JS / `141.68 kB` gzip; `75.80 kB` CSS / `27.64 kB` gzip) — **PASS**.
- `npm run test:e2e`: `8/8 PASSED` (включая проверку переключателя `Пауза / Пуск` в marquee, открытие/закрытие `QuickInspectDrawer` по `Escape` и `0` нарушений WCAG 2.2 AA в `Studio Light` и `Graphite Dark`).
- **Lighthouse (`http://127.0.0.1:4173/`, desktop):** Accessibility **100**, Best Practices **100**, SEO **91**.
- **Performance Trace (cold load):** LCP **354 ms**, CLS **0.00**.

---

## STEP 010.3 — Непрерывная бегущая строка, кинетический Hero, WebP и системные микросхемы кейсов
- **Дата / время (локальное):** `2026-12-03` (~15 мин)
- **Статистика токенов:** `Not available`

### Фидбек Product Owner и закрытие замечаний Technical Lead
- **Фидбек Саркиса:** Указал, что бегущая строка останавливалась (при наведении/фокусе), и попросил добавить ещё сильных современных студийных приёмов без шума.
- **Реализованные приёмы и исправления (`STEP 010.3`):**
  1. Убрана пауза marquee по `:hover` и `:focus-within`, скорость увеличена до `24s linear infinite` — лента течёт непрерывно (кнопка доступности `Пауза / Пуск` и `prefers-reduced-motion` сохранены); формулировка Our Finance уточнена с пометкой `локальный тест`.
  2. Оба архитектурных фона переведены в **WebP** (`17.59 КБ` и `23.90 КБ` вместо `593 КБ` и `499 КБ`), что снизило холодный LCP с `354 ms` до **`294 ms`**.
  3. **Кинетическая типографика Hero + счётчики (`AnimatedCounter.tsx`):** Каскадный line-mask подъём заголовка и живой count-up подтверждённых метрик (`81`, `9`, `17`, `4`) без сдвига макета (`CLS 0.00`).
  4. **Кастомные геометрические SVG-микросхемы кейсов (`CaseMicroDiagram.tsx`):** Символические архитектурные схемы для `ПВЗ Расчёт`, `Дым Лояльность`, `Our Finance`, `Hotel Control Center` и `AI Mission Control` внутри `QuickInspectDrawer` и двухколоночного `/cases`.
  5. **Тактильная поверхность:** Тонкая SVG-фактура зерна (`opacity: 0.024`) на холсте и деликатный `1.5°` hover-tilt только на `HeroSystemPreview` (desktop `pointer: fine`, отключено при `reduced-motion`).

### Верификация `STEP 010.3`
- `git diff --name-only cfff3ec -- src/engine`: `0` правок в защищённом ядре; `14/14` Vitest PASS.
- `npm run typecheck`, `npm run lint`, `npm run build` — **PASS**.
- `npm run test:e2e`: `8/8 PASSED` (проверено сохранение `animationPlayState === 'running'` на hover по marquee, переключатель `Пауза / Пуск`, `QuickInspectDrawer` и `0` нарушений WCAG 2.2 AA в обеих темах).
- **Lighthouse (desktop):** Accessibility **100**, Best Practices **100**, SEO **91**; **Trace (cold):** LCP **294 ms**, INP **13 ms**, CLS **0.00**.

---

## STEP 011 — Фиксация приёмки PO, Pre-Push Security Gate, GitHub и GitHub Pages
- **Дата / время (локальное):** `2026-12-03 18:26–19:08` (UTC+3)
- **Фактическая обратная связь Саркиса (Product Owner):** После проверки обновлённой локальной версии `9c3cf56` оценил результат как «Вроде неплохо», дал команду на публикацию «1. На гитхаб, 2. С чатом обсуди», а после согласования плана с ChatGPT утвердил деплой напрямую через **GitHub Pages** («GitHub Pages прямо внутри GitHub»).
- **Pre-Push Security Gate & GitHub Publication (`dd07ddd` → `c18db5c`):**
  - Создан публичный репозиторий https://github.com/apint817-netizen/mox-mission-control (`main`), `npm audit` и `npm audit --omit=dev`: `0` уязвимостей, поиск секретов/ключей/токенов в tracked-файлах и истории Git: `0` совпадений, `src/engine/` без изменений относительно `cfff3ec`.
- **Настройка и публикация GitHub Pages (`.github/workflows/deploy.yml`, `vite.config.ts`, `App.tsx`, `public/robots.txt`, `src/data/stack.ts`):**
  - Настроен условный `base: '/mox-mission-control/'` при сборке в Actions (`GITHUB_PAGES=true`) и `<BrowserRouter basename={import.meta.env.BASE_URL}>` без поломки локального `npm run test:e2e`.
  - В CI-пайплайне для всех 9 вложенных маршрутов (`/workflow`, `/stack`, `/cases`, `/mission/{operations,scale,intelligence}`, `/mission/*/report`) копируются entry-файлы `index.html`, чтобы прямые переходы возвращали HTTP `200` без ошибок 404 в консоли.
- **Живая проверка боевой ссылки (`https://apint817-netizen.github.io/mox-mission-control/`):**
  - Из РФ без авторизации/VPN все 9 проверенных URL (главная, `/workflow/`, `/stack/`, `/cases/`, `/mission/operations/`, `/mission/scale/`, `/mission/intelligence/`, `/robots.txt`, `/favicon.svg`) отдали **HTTP 200**; все 20 ресурсов страницы (JS/CSS/локальные WOFF2/WebP/SVG) загрузились с кодом `200`; `0` ошибок консоли и `0` ошибок сети, в том числе при прямом переходе на `/mission/operations/` и открытии `QuickInspectDrawer`.
  - **Lighthouse (production desktop):** Accessibility **100**, Best Practices **100**, SEO **100**, Agentic Browsing **100** (`52` passed, `0` failed; полный Lighthouse Performance Score в MCP-инструменте исключён — `NOT AVAILABLE`).
  - **Cold Trace (production, `ignoreCache: true`):** **CLS 0.00**, **LCP 6159 ms** (из-за холодной загрузки TLS/бандла через CDN GitHub Pages из РФ; локальный trace: `294 ms`). Firefox/WebKit и отдельный mobile trace в production имеют статус `NOT TESTED`.

---

## Возможные дальнейшие улучшения (Post-Test Scope)
1. **Серверная синхронизация (Backend + PostgreSQL / Supabase):** При переводе из формата тестового задания в постоянный командный инструмент — сохранение прохождений и шаринг ссылок на конкретную конфигурацию между участниками.
2. **Интерактивная дифф-сравнительница вариантов:** Сравнение двух конфигураций одной миссии рядом («быстрый пилот» vs «полный контур») на едином экране `Live System Graph`.
3. **Опциональный AI-интервьюер по кейсам (через серверный BFF-прокси):** Ответы на вопросы рекрутера/заказчика с опорой строго на `EVIDENCE_REGISTER.md` без раскрытия ключей в клиенте.
4. **Экспорт Mission Report:** Генерация структурированного Markdown / PDF-отчёта из текущего состояния миссии.
