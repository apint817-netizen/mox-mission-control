import type { EvidenceRecord } from '../engine/types';

export const EVIDENCE_REGISTER: EvidenceRecord[] = [
  {
    id: 'ev_pvz',
    projectId: 'pvz-raschet',
    title: 'ПВЗ Расчёт',
    claim:
      'CRM для управления ПВЗ Wildberries: учёт смен, зарплат, финансов и отчётности. Используется сотрудниками с мая 2026 года.',
    verificationStatus: 'owner_confirmed',
    environment: 'production',
    sourceDescription: 'Подтверждено Product Owner и открытым публичным сайтом продукта.',
    publicUrl: 'https://pvzraschet.ru',
    publicationApproved: true,
  },
  {
    id: 'ev_dym',
    projectId: 'dym-loyalnost',
    title: 'Дым Лояльность',
    claim:
      'ERP/POS и программа лояльности для розничной сети: 9 активных торговых точек, 17 продавцов и управляющий, раздельные интерфейсы руководителя, продавцов и клиентов.',
    verificationStatus: 'owner_confirmed',
    environment: 'production',
    sourceDescription: 'Подтверждено Product Owner; закрытые бизнес-данные и внутренние отчёты не публикуются.',
    publicationApproved: true,
  },
  {
    id: 'ev_our_finance',
    projectId: 'our-finance',
    title: 'Our Finance',
    claim:
      'Личный финансовый сервис с AI-ассистентом на Gemini. В локальном тестовом окружении подтверждён полный цикл AI-операции: подготовка, отмена без записи в БД, подтверждение с созданием 1 записи и блокировка повторного подтверждения.',
    verificationStatus: 'artifact_verified',
    environment: 'local',
    sourceDescription:
      'Подтверждено в локальном тестовом окружении; не выдаётся за production-релиз всего продукта.',
    publicationApproved: true,
  },
  {
    id: 'ev_hotel',
    projectId: 'hotel-control-center',
    title: 'Hotel Control Center',
    claim:
      'Платформа управления операционной деятельностью гостиницы для владельца действующего отеля. Находится на этапе подготовки миграции и дополнительного тестирования.',
    verificationStatus: 'not_verified',
    environment: 'development',
    sourceDescription:
      'Полная текущая работоспособность не подтверждена; указан честно в дополнительном списке проектов и не используется как опора основных миссий.',
    publicationApproved: true,
  },
  {
    id: 'ev_mox_worklog',
    projectId: 'mox-mission-control',
    title: 'AI Mission Control (MOX_TEST_001)',
    claim:
      'Интерактивное веб-приложение, спроектированное и собранное по спецификации через оркестрацию AI-агентов с живым журналом AI_WORKLOG.md, unit-тестами Vitest и E2E-проверками Playwright.',
    verificationStatus: 'artifact_verified',
    environment: 'local',
    sourceDescription:
      'Подтверждается открытым исходным кодом репозитория, логом разработки и результатами автоматических проверок.',
    publicationApproved: true,
  },
];

export const EVIDENCE_BY_ID: Record<string, EvidenceRecord> = Object.fromEntries(
  EVIDENCE_REGISTER.map((record) => [record.id, record]),
);
