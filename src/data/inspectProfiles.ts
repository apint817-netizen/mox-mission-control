import type { EvidenceRecord, MissionId } from '../engine/types';

export type InspectVerificationStatus = EvidenceRecord['verificationStatus'];

export interface InspectProfile {
  id: string;
  eyebrow: string;
  title: string;
  projectLabel: string;
  verificationStatus: InspectVerificationStatus;
  environmentLabel: string;
  businessContext: string;
  engineeringInvariant: string;
  verifiedBoundary: string;
  missionId?: MissionId;
  publicUrl?: string;
}

export const INSPECT_PROFILES: Record<string, InspectProfile> = {
  operations: {
    id: 'operations',
    eyebrow: 'МИССИЯ 01 · ОПЕРАЦИОННЫЙ КОНТУР',
    title: 'Единая система смен, ставок и выплат',
    projectLabel: 'На базе продакшен-кейса «ПВЗ Расчёт»',
    verificationStatus: 'owner_confirmed',
    environmentLabel: 'PRODUCTION · С МАЯ 2026',
    businessContext:
      'Владельцу сети ПВЗ нужен прозрачный учёт смен, зарплат, доходов и отчётности без ручных таблиц и пересчёта прошлых периодов задним числом.',
    engineeringInvariant:
      'При изменении ставки сотрудника исторические закрытые смены фиксируют тариф в снимке, а начисления за одну смену не дублируются.',
    verifiedBoundary:
      'Система «ПВЗ Расчёт» используется сотрудниками в реальной работе с мая 2026 года и открыта по публичному адресу pvzraschet.ru.',
    missionId: 'operations',
    publicUrl: 'https://pvzraschet.ru',
  },
  scale: {
    id: 'scale',
    eyebrow: 'МИССИЯ 02 · РОЗНИЧНАЯ СЕТЬ И ЛОЯЛЬНОСТЬ',
    title: 'ERP/POS и раздельные контуры для 9 точек',
    projectLabel: 'На базе продакшен-кейса «Дым Лояльность»',
    verificationStatus: 'owner_confirmed',
    environmentLabel: 'PRODUCTION · 9 ТОЧЕК / 17 ПРОДАВЦОВ',
    businessContext:
      'Рознице важно разделить права управляющего, продавцов и клиентов, чтобы касса не теряла продажи и не путала бонусный баланс.',
    engineeringInvariant:
      'У продавца открыта только кассовая и клиентская зона своего контура, а управленческая аналитика и настройки правил изолированы.',
    verifiedBoundary:
      'Подтверждён масштаб эксплуатации: 9 активных торговых точек, 17 продавцов и управляющий. Закрытая выручка и базы не раскрываются.',
    missionId: 'scale',
  },
  intelligence: {
    id: 'intelligence',
    eyebrow: 'МИССИЯ 03 · БЕЗОПАСНЫЙ AI-АССИСТЕНТ',
    title: 'Финансовые операции через confirm-before-write',
    projectLabel: 'На базе локального контура «Our Finance»',
    verificationStatus: 'artifact_verified',
    environmentLabel: 'LOCAL VERIFIED · GEMINI ASSISTANT',
    businessContext:
      'AI-ассистент в финансах полезен только тогда, когда ускоряет ввод операций, но не может сам молча списать или продублировать запись в БД.',
    engineeringInvariant:
      'Цикл строго разделён: подготовка черновика → явная отмена без записи в БД → подтверждение с созданием ровно 1 записи и блокировкой повтора.',
    verifiedBoundary:
      'Полный цикл операции проверен и подтверждён в локальном тестовом окружении; не выдаётся за публичный релиз всего сервиса.',
    missionId: 'intelligence',
  },
  ev_pvz: {
    id: 'ev_pvz',
    eyebrow: 'КЕЙС 01 · PRODUCTION SYSTEM',
    title: 'ПВЗ Расчёт',
    projectLabel: 'CRM для управления ПВЗ Wildberries',
    verificationStatus: 'owner_confirmed',
    environmentLabel: 'PRODUCTION · С МАЯ 2026',
    businessContext:
      'Ежедневное управление сменами, расчётом зарплат, финансовыми потоками и отчётностью для пунктов выдачи заказов.',
    engineeringInvariant:
      'Связка смен, начислений и финансового учёта в едином контуре с контролем корректности закрытых смен.',
    verifiedBoundary:
      'Подтверждено Product Owner: сервис работает у реальных сотрудников с мая 2026 года. Доступна публичная ссылка pvzraschet.ru.',
    missionId: 'operations',
    publicUrl: 'https://pvzraschet.ru',
  },
  ev_dym: {
    id: 'ev_dym',
    eyebrow: 'КЕЙС 02 · MULTI-ROLE RETAIL POS',
    title: 'Дым Лояльность',
    projectLabel: 'ERP/POS и программа лояльности',
    verificationStatus: 'owner_confirmed',
    environmentLabel: 'PRODUCTION · 9 ТОЧЕК · 17 ПРОДАВЦОВ',
    businessContext:
      'Единая операционная система для сети: раздельные интерфейсы для управляющего, продавцов на смене и клиентов.',
    engineeringInvariant:
      'Чёткое разделение ролей и прав доступа между кассовым рабочим местом, клиентским интерфейсом и контуром управления.',
    verifiedBoundary:
      'Подтверждены масштаб (9 точек, 17 продавцов, 1 управляющий) и фактическая архитектура интерфейсов. Закрытые финансовые метрики скрыты.',
    missionId: 'scale',
  },
  ev_our_finance: {
    id: 'ev_our_finance',
    eyebrow: 'КЕЙС 03 · SAFE AI PIPELINE',
    title: 'Our Finance',
    projectLabel: 'Личный финансовый сервис с Gemini',
    verificationStatus: 'artifact_verified',
    environmentLabel: 'LOCAL TEST ENVIRONMENT',
    businessContext:
      'Разговорный AI-ассистент помогает пользователю заносить финансовые операции без ручных форм, сохраняя контроль над записью в БД.',
    engineeringInvariant:
      'Обязательное подтверждение перед записью, откат при отмене без побочных эффектов и идемпотентная защита от повторного подтверждения.',
    verifiedBoundary:
      'В локальном тестовом окружении подтверждён весь цикл prepare → cancel/confirm → block duplicate.',
    missionId: 'intelligence',
  },
  ev_hotel: {
    id: 'ev_hotel',
    eyebrow: 'КЕЙС 04 · HONEST STATUS BOUNDARY',
    title: 'Hotel Control Center',
    projectLabel: 'Операционная платформа гостиницы',
    verificationStatus: 'not_verified',
    environmentLabel: 'DEVELOPMENT · В МИГРАЦИИ',
    businessContext:
      'Разрабатывался под операционные задачи владельца действующего отеля; сейчас проходит этап подготовки миграции и доработки.',
    engineeringInvariant:
      'Принцип Zero-Fake запрещает опирать основные миссии или продакшен-заявления на неподтверждённый контур.',
    verifiedBoundary:
      'Полная текущая работоспособность не подтверждена; статус честно отмечен как «в миграции / не подтверждён».',
  },
  ev_mox_worklog: {
    id: 'ev_mox_worklog',
    eyebrow: 'КЕЙС 05 · META ARCHITECTURE',
    title: 'AI Mission Control (MOX_TEST_001)',
    projectLabel: 'Это приложение как инженерный артефакт',
    verificationStatus: 'artifact_verified',
    environmentLabel: 'LOCAL VERIFIED · VITEST + PLAYWRIGHT',
    businessContext:
      'Интерактивный симулятор решений Product Owner × AI-оркестрации с прозрачным логом разработки AI_WORKLOG.md и разделом Стек.',
    engineeringInvariant:
      'Чистое ядро сценариев (81 комбинация) отделено от UI-слоя, защищено параметризованными тестами Vitest и E2E Playwright + Axe WCAG 2.2 AA.',
    verifiedBoundary:
      'Полностью проверяемо в исходном коде репозитория, журнале AI_WORKLOG.md и автоматических отчётах QA.',
  },
};
