# ARCHITECTURE.md — Техническая архитектура (`MOX_TEST_001`)

## 1. Главный принцип: Single Source of Truth
`Scenario Engine` (`src/engine/`) полностью отделён от React, DOM, SVG-координат, роутера и `localStorage`.
Граф системы (`buildGraphSnapshot`), активные риски (`evaluateApplicableRisks`), готовность к релизу (`evaluateReleaseReadiness`), песочницы Release Gate и итоговый `MissionReport` (`generateReport`) вычисляются детерминированно из канонического `MissionState` и `MissionDefinition`.

```text
MissionDefinitions (src/data/missions/*)
          │
          ▼
Scenario Engine (src/engine/* — pure TypeScript, zero DOM/React deps)
   ├── reducer & transitions (START_MISSION, SELECT_DECISION, COMMIT_DECISION, ...)
   ├── invalidation rules (cascading reset on upstream decision change + configFingerprint)
   ├── graph builder (GraphSnapshot: nodes, edges, status)
   ├── deterministic sandboxes (operations, scale, intelligence)
   └── report generator (generateReport -> 7-block MissionReport)
          │
          ▼
React UI Layer (src/app, src/features, src/components)
   ├── Entry (/)
   ├── Mission Workspace (/mission/:id) + Live System SVG + Release Gate Sandboxes
   ├── Mission Report (/mission/:id/report)
   ├── AI Workflow (/workflow)
   ├── Stack (/stack)
   └── Real Cases (/cases)
```

---

## 2. Правила инвалидации и `configurationFingerprint`
- При изменении решения на этапе **Diagnose (Phase 01)** сбрасываются зафиксированные решения этапов 2–3, все проверки `Release Gate` и статус завершения.
- При изменении решения на этапе **Design (Phase 02)** сбрасываются решения этапа 3, проверки `Release Gate` и статус завершения.
- При изменении решения на этапе **Orchestrate (Phase 03)** сбрасываются проверки `Release Gate` и статус завершения.
- Повторный выбор уже принятого решения без изменения конфигурации не сбрасывает прогресс.
- Каждый `VerificationResult` привязан к `configurationFingerprint` текущей архитектуры + применённых исправлений + режима пилота: при любом изменении конфигурации устаревшие проверки сбрасываются в `unverified`.

---

## 3. Почему без Backend, БД и Runtime AI API
- **Backend не требуется:** все сценарии детерминированы, не содержат закрытых пользовательских данных или серверных вычислений; приложение работает полностью автономно на статическом хостинге.
- **База данных не требуется:** между сессиями не хранятся общие данные пользователей; прогресс текущего посетителя сохраняется локально в `localStorage` с версионированием (`schemaVersion`) и безопасным fallback при недоступном/повреждённом хранилище.
- **Runtime AI API не требуется:** использование LLM в рантайме ради эффекта добавило бы задержки, зависимость от квот/ключей, риск нестабильных ответов и стоимость. Зрелое инженерное решение — детерминированный движок в рантайме + полная прозрачность реального AI-процесса разработки в `AI Workflow` и `AI_WORKLOG.md`.
