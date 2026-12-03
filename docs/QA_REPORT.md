# QA_REPORT.md — Итоговый отчёт проверки качества (`MOX_TEST_001`)

- **Дата проверки:** `2026-12-03`
- **Репозиторий:** https://github.com/apint817-netizen/mox-mission-control (`main`, `PUBLIC`)
- **Публичное приложение:** https://apint817-netizen.github.io/mox-mission-control/
- **Статус публикации:** `PUBLISHED (GitHub Pages via Actions)`

---

## 1. Статический анализ, lockfile и сборка
| Проверка | Команда | Результат |
| :--- | :--- | :--- |
| Чистая установка по lockfile | `npm ci --no-audit --no-fund` | **PASS** (`218` пакетов, воспроизводимо) |
| Аудит уязвимостей | `npm audit` / `npm audit --omit=dev` | **PASS** (`0 vulnerabilities`) |
| TypeScript (`strict`, `noUncheckedIndexedAccess`) | `npm run typecheck` | **PASS** (`0` ошибок) |
| ESLint (`react-hooks`, `react-refresh`, `typescript-eslint`) | `npm run lint` | **PASS** (`0` ошибок, `0` предупреждений) |
| Production Bundle (Vite + локальные WOFF2 + `favicon.svg`) | `npm run build` | **PASS** (`472.13 kB` / `133.45 kB` gzip JS; `66.09 kB` / `25.68 kB` gzip CSS) |

---

## 2. Unit и Integration тестирование (`Vitest`)
- **Команда:** `npm run test:coverage`
- **Файлов тестов:** `3` (`tests/unit/data_integrity.test.ts`, `tests/unit/engine.test.ts`, `tests/integration/sandboxes.test.ts`)
- **Всего тестов:** `14 / 14 PASSED`
- **Покрытие изолированного слоя `src/engine` (исключая чисто типовые `types.ts` и `index.ts`):**
  - Statements: **96.64%** (порог >= 90%)
  - Branches: **89.93%** (порог >= 85%)
  - Functions: **100%**
  - Lines: **98.70%**
- **Комбинаторная проверка и `QA-002`:**
  - Прогнаны все **81 комбинация** (`3 миссии × 27 комбинаций`).
  - Отдельным регрессионным тестом подтверждены: сохранение `failed` у неисправленного риска B при фиксе A, статус `fix_applied !== verified`, исключение и возврат модуля в `Release Gate` с обязательной повторной проверкой, невозможность `release_ready` при блокирующем риске и корректный `pilot_ready`.

---

## 3. E2E, адаптивность, доступность и Lighthouse
- **E2E (`npm run test:e2e`, `vite preview` `127.0.0.1:4173`):** `8 / 8 PASSED`
  - Ширины без горизонтального переполнения (`scrollWidth <= clientWidth`): `320, 375, 390, 768, 1280, 1440, 1920 px`.
  - Клавиатура (`Tab`-фокус, `Escape` на модалках), `prefers-reduced-motion: reduce`, сохранение прогресса после reload, fallback битого `localStorage`, заглушка незавершённого отчёта.
  - `@axe-core/playwright`: `0` нарушений WCAG 2.2 AA (дополнительно проверена ручная клавиатурная доступность и текстовое дерево графа).
  - Ошибки браузерной консоли / `pageerror`: `0`.
  - **Кроссбраузерное ограничение:** в локальном Playwright установлен только Chromium; Firefox и WebKit имеют статус **NOT TESTED**.
- **Lighthouse (`chrome-devtools` на `http://127.0.0.1:4173/`, `navigation` mode, desktop + mobile):**
  - Accessibility: **100** (desktop & mobile)
  - Best Practices: **100** (desktop & mobile)
  - SEO: **91** (desktop & mobile; `robots.txt` отсутствует на локальном предпросмотре)
  - Performance score (`lighthouse_audit`): **NOT AVAILABLE** (инструмент MCP `lighthouse_audit` исключает расчёт балла Performance).
- **Performance Trace (`chrome-devtools:performance_start_trace`, cold load `ignoreCache: true`, `http://127.0.0.1:4173/`, CPU `1x`, без троттлинга сети):**
  - **LCP:** `193 ms` (TTFB `4 ms`, Render delay `188 ms`; целевой ориентир `<= 2500 ms`)
  - **CLS:** `0.00` (целевой ориентир `<= 0.1`)

---

## 4. Визуальный QA, Creative Studio (`STEP 010.1` + `STEP 010.2`) и безопасность
- После обратной связи Product Owner устранено наложение связей в `LiveSystemGraph.tsx` (переход с 3 на 4 колонки и перенос подписей в 2 строки).
- Реализован `STEP 010.1`: **Living Hero**, двойная тема **Studio Light** (default `#F5F1E8` / `#90452F`) × **Graphite Dark** (`#141615` / `#C8B58D`) с контрастным токеном `--accent-cta-text` и редакционный список в `StackPage`.
- Реализован `STEP 010.2`: два тематических студийных фона (`ThemeBackdrop`), бегущая строка фактов с кнопкой `Пауза / Пуск` и поддержкой `reduced-motion` (`EditorialMarquee`), `IntersectionObserver` scroll-reveal (`RevealBlock`), pointer spotlight (`SpotlightSurface`) и боковая панель `QuickInspectDrawer`.
- Повторный прогон после финальной правки `STEP 010.2`: `git diff --name-only cfff3ec -- src/engine` пуст (`0` правок ядра); `npm run typecheck` (`0`), `npm run lint` (`0`), `npm run test:coverage` (`14/14`), `npm run build` (`504.52 kB` / `141.68 kB` gzip JS; `75.80 kB` / `27.64 kB` gzip CSS) и `npm run test:e2e` (`8/8 PASSED`, `0` ошибок консоли, `0` overflow `320–1920px`, `0` нарушений WCAG 2.2 AA в `Studio Light` и `Graphite Dark`).
- Замеры Chrome DevTools на `http://127.0.0.1:4173/` после `STEP 010.2`: Lighthouse Accessibility **100**, Best Practices **100**, SEO **91**; cold trace LCP **354 ms**, CLS **0.00**.
- По фидбеку PO и замечаниям техлида выполнен `STEP 010.3`: убрана остановка marquee по hover/focus (`animationPlayState: running` подтверждено автотестом), фоновые рендеры оптимизированы в WebP (`17.59 КБ` / `23.90 КБ`), уточнён статус `Our Finance · локальный тест`, добавлены кинетический Hero с `AnimatedCounter`, SVG-микросхемы кейсов (`CaseMicroDiagram`), матовая фактура холста и `1.5°` tilt на `HeroSystemPreview`.
- Финальные локальные замеры Chrome DevTools (`STEP 010.3`, `http://127.0.0.1:4173/`): Lighthouse Desktop Accessibility **100**, Best Practices **100**, SEO **91**; cold trace **LCP 294 ms**, **INP 13 ms**, **CLS 0.00**; `typecheck` (`0`), `lint` (`0`), Vitest (`14/14`), Playwright (`8/8 PASSED`, `0` Axe WCAG 2.2 AA в обеих темах).
- **Production Smoke Test (`STEP 011`, `https://apint817-netizen.github.io/mox-mission-control/`):**
  - Прямые HTTP-статусы (РФ, без VPN и авторизации): **HTTP 200** на `/`, `/workflow/`, `/stack/`, `/cases/`, `/mission/operations/`, `/mission/scale/`, `/mission/intelligence/`, `/robots.txt` и `/favicon.svg`.
  - В браузере Chrome (`pageId: 19`): все 20 ресурсов (JS, CSS, WebP-фоны, локальные шрифты WOFF2, SVG) загрузились с кодом `200`, `0` консольных и сетевых ошибок на главной, в `QuickInspectDrawer` и при прямом переходе на `/mission/operations/`.
  - **Production Lighthouse (desktop):** Accessibility **100**, Best Practices **100**, SEO **100**, Agentic Browsing **100** (`52/52 passed`). **Cold Trace:** CLS **0.00**, LCP **6159 ms** (холодная сетевая загрузка CDN GitHub Pages). Firefox/WebKit: `NOT TESTED`.
- Подробные материалы вынесены в [TEST_TRACEABILITY_MATRIX.md](./TEST_TRACEABILITY_MATRIX.md), [BUILD_REPORT.md](./BUILD_REPORT.md) и [SECURITY_REPORT.md](./SECURITY_REPORT.md).
