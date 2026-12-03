# MISSION CONTROL — Интерактивное приложение для MOX Creative Studio (`MOX_TEST_001`)

Интерактивный симулятор проектирования и проверки цифровых продуктов с помощью AI-агентов, созданный Саркисом Авакяном на позицию **AI-first Developer**.

- **Публичное приложение (GitHub Pages):** https://apint817-netizen.github.io/mox-mission-control/
- **Репозиторий (GitHub):** https://github.com/apint817-netizen/mox-mission-control

> **Принцип Zero-Fake:** все сценарии, песочницы и найденные дефекты в Release Gate помечены как `simulated` и опираются на логику и архитектуру реальных проектов без выдуманных метрик, «баллов разработчика» и фальшивых отзывов.

## Реализованные маршруты
- `/` — Выбор бизнес-миссии (**Operations**, **Scale**, **Intelligence**) и прямой доступ к обязательным разделам.
- `/mission/:id` — Пошаговое прохождение миссии (Diagnose → Design → Orchestrate → Release Gate) с живой SVG-схемой системы (`Business X-Ray`) и интерактивными песочницами.
- `/mission/:id/report` — Динамический 7-блочный **Mission Report** (незавершённые миссии защищены от показа фиктивного отчёта).
- `/workflow` — Раздел **AI Workflow** (хронология, модели, MCP, Skills, ключевые промпты, ошибки AI и ручные правки, фактические тайминги, статус токенов).
- `/stack` — Раздел **Стек и архитектура** (используемые слои + обоснование осознанного отказа от backend, БД и runtime AI).
- `/cases` — Реестр реальных проектов с честной верификацией (**ПВЗ Расчёт**, **Дым Лояльность**, **Our Finance**, а также честный статус **Hotel Control Center**).

## Локальный запуск и проверки

```bash
npm install
npm run dev
```

Проверки качества:

```bash
npm run typecheck
npm run lint
npm test
npm run test:coverage
npm run build
npm run test:e2e
```

## Обязательный журнал разработки
Полный лог этапов, промптов, ошибок AI, исправлений, способов проверки и будущих улучшений см. в [AI_WORKLOG.md](./AI_WORKLOG.md).
