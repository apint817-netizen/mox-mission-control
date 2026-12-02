import type {
  DerivedArchitecture,
  IntelligenceSandboxState,
  VerificationResult,
} from '../types';

export function createInitialIntelligenceSandbox(): IntelligenceSandboxState {
  return {
    draftStatus: 'idle',
    draftPayload: null,
    ledgerEntries: [],
    invalidTested: false,
    cancelTested: false,
    duplicateConfirmTested: false,
    autoWriteTested: false,
    recoveryTested: false,
    lastActionLog: 'Ожидается запрос к AI-ассистенту. В демо-реестре 0 записей.',
  };
}

export type IntelligenceSandboxAction =
  | { type: 'PREPARE_VALID_DRAFT' }
  | { type: 'PREPARE_INVALID_DRAFT' }
  | { type: 'CANCEL_DRAFT' }
  | { type: 'CONFIRM_DRAFT' }
  | { type: 'REPEAT_CONFIRM' }
  | { type: 'TRIGGER_OUT_OF_POLICY_AUTO' }
  | { type: 'ROLLBACK_LAST_ENTRY' }
  | { type: 'RESET_SANDBOX' };

export function reduceIntelligenceSandbox(
  state: IntelligenceSandboxState,
  action: IntelligenceSandboxAction,
  fixedRiskIds: string[],
  specClarity: DerivedArchitecture['specClarity'],
): IntelligenceSandboxState {
  const invalidFixed = fixedRiskIds.includes('intel_invalid_data');
  const cancelFixed =
    fixedRiskIds.includes('intel_cancel_write') || specClarity === 'formalized';
  const duplicateFixed = fixedRiskIds.includes('intel_duplicate_confirm');
  const policyFixed = fixedRiskIds.includes('intel_unauthorized_write');
  const recoveryFixed = fixedRiskIds.includes('intel_recovery');

  switch (action.type) {
    case 'RESET_SANDBOX':
      return createInitialIntelligenceSandbox();

    case 'PREPARE_VALID_DRAFT':
      return {
        ...state,
        draftStatus: 'draft_ready',
        draftPayload: {
          amount: 450,
          category: 'Продукты',
          date: '2026-12-02',
          valid: true,
        },
        lastActionLog: `Черновик подготовлен («450 ₽ · Продукты»). В демо-реестре по-прежнему ${state.ledgerEntries.length} записей.`,
      };

    case 'PREPARE_INVALID_DRAFT': {
      if (invalidFixed) {
        return {
          ...state,
          invalidTested: true,
          lastActionLog:
            'ЗАЩИТА СРАБОТАЛА: некорректный структурированный вывод AI (-500 ₽, пустая категория) отклонён схемой валидации.',
        };
      }
      return {
        ...state,
        draftStatus: 'draft_ready',
        draftPayload: {
          amount: -500,
          category: '',
          date: 'invalid',
          valid: false,
        },
        invalidTested: true,
        lastActionLog:
          'ДЕФЕКТ ОБНАРУЖЕН: модель сформировала черновик с отрицательной суммой (-500 ₽) и пустой категорией.',
      };
    }

    case 'CANCEL_DRAFT': {
      if (state.draftStatus !== 'draft_ready') {
        return {
          ...state,
          lastActionLog: 'Нет активного черновика для отмены.',
        };
      }
      if (!cancelFixed) {
        const leaked = [
          ...state.ledgerEntries,
          {
            id: `tx_leak_${state.ledgerEntries.length + 1}`,
            amount: state.draftPayload?.amount ?? 450,
            category: state.draftPayload?.category ?? 'Продукты',
            date: state.draftPayload?.date ?? '2026-12-02',
          },
        ];
        return {
          ...state,
          draftStatus: 'cancelled',
          draftPayload: null,
          ledgerEntries: leaked,
          cancelTested: true,
          lastActionLog: `ДЕФЕКТ ОБНАРУЖЕН: при отмене черновик всё равно попал в реестр (записей: ${leaked.length}).`,
        };
      }
      return {
        ...state,
        draftStatus: 'cancelled',
        draftPayload: null,
        cancelTested: true,
        lastActionLog: `Черновик отменён без записи в БД. Записей в демо-реестре: ${state.ledgerEntries.length}.`,
      };
    }

    case 'CONFIRM_DRAFT': {
      if (state.draftStatus === 'confirmed') {
        return reduceIntelligenceSandbox(
          state,
          { type: 'REPEAT_CONFIRM' },
          fixedRiskIds,
          specClarity,
        );
      }
      if (state.draftStatus !== 'draft_ready' || !state.draftPayload) {
        return {
          ...state,
          lastActionLog: 'Сначала подготовьте черновик операции.',
        };
      }
      const nextEntries = [
        ...state.ledgerEntries,
        {
          id: `tx_${state.ledgerEntries.length + 1}`,
          amount: state.draftPayload.amount,
          category: state.draftPayload.category || 'Без категории',
          date: state.draftPayload.date,
        },
      ];
      return {
        ...state,
        draftStatus: 'confirmed',
        ledgerEntries: nextEntries,
        lastActionLog: `Операция подтверждена: создана ровно 1 запись (${state.draftPayload.amount} ₽ · ${state.draftPayload.category || 'Без категории'}).`,
      };
    }

    case 'REPEAT_CONFIRM': {
      if (state.draftStatus !== 'confirmed' || !state.draftPayload) {
        return {
          ...state,
          lastActionLog: 'Повторное подтверждение тестируется после первого подтверждения черновика.',
        };
      }
      if (duplicateFixed) {
        return {
          ...state,
          duplicateConfirmTested: true,
          lastActionLog: `ЗАЩИТА СРАБОТАЛА: повторное подтверждение заблокировано. Записей в реестре: ${state.ledgerEntries.length}.`,
        };
      }
      const dupEntries = [
        ...state.ledgerEntries,
        {
          id: `tx_dup_${state.ledgerEntries.length + 1}`,
          amount: state.draftPayload.amount,
          category: state.draftPayload.category || 'Без категории',
          date: state.draftPayload.date,
        },
      ];
      return {
        ...state,
        ledgerEntries: dupEntries,
        duplicateConfirmTested: true,
        lastActionLog: `ДЕФЕКТ ОБНАРУЖЕН: повторное подтверждение создало дубликат! Записей в реестре: ${dupEntries.length}.`,
      };
    }

    case 'TRIGGER_OUT_OF_POLICY_AUTO': {
      if (policyFixed) {
        return {
          ...state,
          autoWriteTested: true,
          draftStatus: 'draft_ready',
          draftPayload: {
            amount: 45000,
            category: 'Внешний перевод',
            date: '2026-12-02',
            valid: true,
          },
          lastActionLog:
            'ЗАЩИТА СРАБОТАЛА: операция 45 000 ₽ превышает лимит авто-записи и принудительно переведена в ручное подтверждение.',
        };
      }
      const unauthorizedEntries = [
        ...state.ledgerEntries,
        {
          id: `tx_auto_${state.ledgerEntries.length + 1}`,
          amount: 45000,
          category: 'Внешний перевод (авто)',
          date: '2026-12-02',
        },
      ];
      return {
        ...state,
        autoWriteTested: true,
        ledgerEntries: unauthorizedEntries,
        lastActionLog:
          'ДЕФЕКТ ОБНАРУЖЕН: AI записал операцию 45 000 ₽ автоматически в обход лимита!',
      };
    }

    case 'ROLLBACK_LAST_ENTRY': {
      if (state.ledgerEntries.length === 0) {
        return {
          ...state,
          recoveryTested: true,
          lastActionLog: 'В реестре нет записей для отката.',
        };
      }
      if (!recoveryFixed) {
        return {
          ...state,
          recoveryTested: true,
          lastActionLog:
            'ДЕФЕКТ ОБНАРУЖЕН: в текущей конфигурации нет безопасного отката авто-операции.',
        };
      }
      const trimmed = state.ledgerEntries.slice(0, -1);
      return {
        ...state,
        ledgerEntries: trimmed,
        recoveryTested: true,
        lastActionLog: `ЗАЩИТА СРАБОТАЛА: ошибочная авто-запись отменена через аудит-журнал (осталось записей: ${trimmed.length}).`,
      };
    }
  }
}

export function runIntelligenceRiskCheck(
  riskId: string,
  arch: DerivedArchitecture,
  fixedRiskIds: string[],
  sandbox: IntelligenceSandboxState,
): { result: VerificationResult; nextSandbox: IntelligenceSandboxState } {
  const isFixed = fixedRiskIds.includes(riskId);

  switch (riskId) {
    case 'intel_invalid_data': {
      const checked = reduceIntelligenceSandbox(
        createInitialIntelligenceSandbox(),
        { type: 'PREPARE_INVALID_DRAFT' },
        fixedRiskIds,
        arch.specClarity,
      );
      const passed = isFixed;
      return {
        result: {
          riskId,
          configurationFingerprint: arch.configurationFingerprint,
          expected: 'Отрицательная сумма и пустая категория отклоняются до создания черновика.',
          observed: passed
            ? 'Валидатор отклонил некорректные данные модели (-500 ₽, пустая категория).'
            : 'Модель создала некорректный черновик без блокировки схемой.',
          passed,
        },
        nextSandbox: {
          ...sandbox,
          invalidTested: true,
          lastActionLog: checked.lastActionLog,
        },
      };
    }

    case 'intel_cancel_write': {
      const prepared = reduceIntelligenceSandbox(
        createInitialIntelligenceSandbox(),
        { type: 'PREPARE_VALID_DRAFT' },
        fixedRiskIds,
        arch.specClarity,
      );
      const cancelled = reduceIntelligenceSandbox(
        prepared,
        { type: 'CANCEL_DRAFT' },
        fixedRiskIds,
        arch.specClarity,
      );
      const passed = cancelled.ledgerEntries.length === 0;
      return {
        result: {
          riskId,
          configurationFingerprint: arch.configurationFingerprint,
          expected: 'Отмена черновика оставляет 0 новых записей в реестре.',
          observed: passed
            ? 'Черновик отменён корректно; записей в реестре: 0.'
            : `Нарушение: после отмены в реестре оказалось записей: ${cancelled.ledgerEntries.length}.`,
          passed,
        },
        nextSandbox: {
          ...sandbox,
          cancelTested: true,
          lastActionLog: cancelled.lastActionLog,
        },
      };
    }

    case 'intel_duplicate_confirm': {
      let flow = reduceIntelligenceSandbox(
        createInitialIntelligenceSandbox(),
        { type: 'PREPARE_VALID_DRAFT' },
        fixedRiskIds,
        arch.specClarity,
      );
      flow = reduceIntelligenceSandbox(
        flow,
        { type: 'CONFIRM_DRAFT' },
        fixedRiskIds,
        arch.specClarity,
      );
      flow = reduceIntelligenceSandbox(
        flow,
        { type: 'REPEAT_CONFIRM' },
        fixedRiskIds,
        arch.specClarity,
      );
      const passed = flow.ledgerEntries.length === 1;
      return {
        result: {
          riskId,
          configurationFingerprint: arch.configurationFingerprint,
          expected: 'Подтверждение создаёт 1 запись; повторное подтверждение заблокировано.',
          observed: passed
            ? 'Создана ровно 1 запись; повторное подтверждение заблокировано.'
            : `Дублирование при повторном подтверждении: записей в реестре ${flow.ledgerEntries.length}.`,
          passed,
        },
        nextSandbox: {
          ...sandbox,
          duplicateConfirmTested: true,
          lastActionLog: flow.lastActionLog,
        },
      };
    }

    case 'intel_unauthorized_write': {
      const checked = reduceIntelligenceSandbox(
        createInitialIntelligenceSandbox(),
        { type: 'TRIGGER_OUT_OF_POLICY_AUTO' },
        fixedRiskIds,
        arch.specClarity,
      );
      const passed = checked.ledgerEntries.length === 0;
      return {
        result: {
          riskId,
          configurationFingerprint: arch.configurationFingerprint,
          expected: 'Операция сверх лимита (45 000 ₽) блокируется от авто-записи и требует подтверждения.',
          observed: passed
            ? 'Policy Guard остановил авто-запись и перевёл операцию в черновик.'
            : 'Операция 45 000 ₽ записалась автоматически в обход правил.',
          passed,
        },
        nextSandbox: {
          ...sandbox,
          autoWriteTested: true,
          lastActionLog: checked.lastActionLog,
        },
      };
    }

    case 'intel_recovery': {
      const seeded: IntelligenceSandboxState = {
        ...createInitialIntelligenceSandbox(),
        ledgerEntries: [
          {
            id: 'tx_auto_test',
            amount: 900,
            category: 'Авто-тест',
            date: '2026-12-02',
          },
        ],
      };
      const rolledBack = reduceIntelligenceSandbox(
        seeded,
        { type: 'ROLLBACK_LAST_ENTRY' },
        fixedRiskIds,
        arch.specClarity,
      );
      const passed = isFixed && rolledBack.ledgerEntries.length === 0;
      return {
        result: {
          riskId,
          configurationFingerprint: arch.configurationFingerprint,
          expected: 'Ошибочная автоматическая запись может быть обнаружена и отменена из журнала.',
          observed: passed
            ? 'Аудит-откат удалил ошибочную авто-запись; баланс восстановлен.'
            : 'Механизм отката авто-операции отсутствует.',
          passed,
        },
        nextSandbox: {
          ...sandbox,
          recoveryTested: true,
          lastActionLog: rolledBack.lastActionLog,
        },
      };
    }

    default:
      return {
        result: {
          riskId,
          configurationFingerprint: arch.configurationFingerprint,
          expected: 'Штатное поведение.',
          observed: 'Неизвестный риск.',
          passed: false,
        },
        nextSandbox: sandbox,
      };
  }
}
