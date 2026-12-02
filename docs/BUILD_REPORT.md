# BUILD_REPORT.md — Отчёт воспроизводимости сборки (`MOX_TEST_001`)

- **Дата проверки:** `2026-12-02`
- **Среда сборки:** Node.js `v22.12.0`, npm `10.9.0`, Windows 11 (PowerShell)
- **Статус публикации:** **NOT DEPLOYED** (локальный production preview проверен; публикация на внешний хостинг ожидает явного одобрения Product Owner)

---

## 1. Воспроизводимая установка из lockfile (`QA-004`)
- **Команда:** `npm ci --no-audit --no-fund`
- **Результат:** **PASS** (код возврата `0`; установлено `218` пакетов за `30s` без ручных правок `node_modules` или обходных `overrides`).
- **Lockfile:** `package-lock.json` зафиксирован в Git (`229de95`).

### Историческая справка по ранней проблеме зависимостей (STEP 004)
- На первичной инициализации шаблона присутствовал несовместимый диапазон `typescript@^7.0.2` (конфликт peer dependency с `typescript-eslint`) и временный HTTP 404 на зеркалах CDN npm для только что опубликованных пакетов `@babel/*@7.29.17`.
- Оба сбоя решены системно: `typescript` зафиксирован на `^5.8.3` (`5.9.3` в lockfile), а `package-lock.json` сформирован через `--before=2026-12-02T15:00:00Z`. После этого чистая установка через `npm ci` выполняется штатно без дополнительных флагов.

---

## 2. Статический анализ и Production Bundle
| Этап | Команда | Результат |
| :--- | :--- | :--- |
| TypeScript check | `npm run typecheck` (`tsc --noEmit`) | **PASS** (`0` ошибок) |
| Linter check | `npm run lint` (`eslint .`) | **PASS** (`0` ошибок, `0` предупреждений) |
| Production Build | `npm run build` (`vite build`) | **PASS** (`2241 modules transformed` за `475ms`) |

### Итоговые ассеты `dist/`
- `dist/index.html`: `0.74 kB` (`gzip: 0.50 kB`)
- `dist/assets/index-*.css`: `66.09 kB` (`gzip: 25.68 kB`)
- `dist/assets/index-*.js`: `472.13 kB` (`gzip: 133.45 kB`)
- Локальные шрифты WOFF2/WOFF (`@fontsource/manrope`, `@fontsource/ibm-plex-mono`): встроены в `dist/assets/` (внешние font CDN не требуются).
- SPA-конфигурации хостинга: `vercel.json` (rewrites -> `/index.html`) и `public/_redirects` (fallback `/* /index.html 200`).

---

## 3. Проверка конфигурации хостинга (`Vercel Hobby`)
- **Framework Preset:** `Vite`
- **Root Directory:** `.` (корень репозитория)
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Runtime Environment Variables:** отсутствуют (не требуются)
- **Deployment Protection:** перед отправкой ссылки MOX отключить защиту авторизацией на production URL
