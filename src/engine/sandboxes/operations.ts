import type {
  DerivedArchitecture,
  OperationsSandboxState,
  VerificationResult,
} from '../types';

export function createInitialOperationsSandbox(): OperationsSandboxState {
  return {
    shifts: [],
    lastActionLog: 'Реестр смен пуст. Готово к проверке закрытия смен и расчётов.',
    duplicateTested: false,
    rateTested: false,
    financeTested: false,
    roleTested: false,
  };
}

export type OperationsSandboxAction =
  | { type: 'ADD_SHIFT'; employee?: string; date?: string; rate?: number }
  | { type: 'ATTEMPT_DUPLICATE_SHIFT' }
  | { type: 'RESET_SANDBOX' };

export function reduceOperationsSandbox(
  state: OperationsSandboxState,
  action: OperationsSandboxAction,
  fixedRiskIds: string[],
): OperationsSandboxState {
  const hasUniqueGuard = fixedRiskIds.includes('ops_duplicate_shift');

  switch (action.type) {
    case 'RESET_SANDBOX':
      return createInitialOperationsSandbox();

    case 'ADD_SHIFT': {
      const employee = action.employee ?? 'Алина К.';
      const date = action.date ?? '2026-12-02';
      const rate = action.rate ?? 2800;
      const alreadyExists = state.shifts.some(
        (item) => item.employee === employee && item.date === date,
      );
      if (alreadyExists && hasUniqueGuard) {
        return {
          ...state,
          duplicateTested: true,
          lastActionLog: `Блокировка дубля: смена ${employee} за ${date} уже учтена (записей: ${state.shifts.length}).`,
        };
      }
      const next = [
        ...state.shifts,
        { id: `shift_${state.shifts.length + 1}`, employee, date, rate },
      ];
      return {
        ...state,
        shifts: next,
        lastActionLog: `Добавлена смена: ${employee} (${date}, ${rate} ₽). Всего записей: ${next.length}.`,
      };
    }

    case 'ATTEMPT_DUPLICATE_SHIFT': {
      const employee = 'Алина К.';
      const date = '2026-12-02';
      const baseShifts =
        state.shifts.length === 0
          ? [{ id: 'shift_1', employee, date, rate: 2800 }]
          : state.shifts;

      if (hasUniqueGuard) {
        return {
          ...state,
          shifts: baseShifts,
          duplicateTested: true,
          lastActionLog: `Повторная смена для ${employee} за ${date} отклонена ключом уникальности. Записей в реестре: ${baseShifts.length}.`,
        };
      }

      const duplicate = {
        id: `shift_${baseShifts.length + 1}`,
        employee,
        date,
        rate: 2800,
      };
      const next = [...baseShifts, duplicate];
      return {
        ...state,
        shifts: next,
        duplicateTested: true,
        lastActionLog: `ДЕФЕКТ ОБНАРУЖЕН: повторная отправка создала дубликат смены (${next.length} записи за одну дату).`,
      };
    }
  }
}

export function runOperationsRiskCheck(
  riskId: string,
  arch: DerivedArchitecture,
  fixedRiskIds: string[],
  sandbox: OperationsSandboxState,
): { result: VerificationResult; nextSandbox: OperationsSandboxState } {
  const isFixed = fixedRiskIds.includes(riskId);

  switch (riskId) {
    case 'ops_duplicate_shift': {
      // Simulate submitting same shift twice in an isolated deterministic check
      const afterFirst = reduceOperationsSandbox(
        createInitialOperationsSandbox(),
        { type: 'ADD_SHIFT', employee: 'Алина К.', date: '2026-12-02', rate: 2800 },
        fixedRiskIds,
      );
      const afterSecond = reduceOperationsSandbox(
        afterFirst,
        { type: 'ATTEMPT_DUPLICATE_SHIFT' },
        fixedRiskIds,
      );
      const passed = afterSecond.shifts.length === 1;
      return {
        result: {
          riskId,
          configurationFingerprint: arch.configurationFingerprint,
          expected: 'Повторное закрытие той же смены отклоняется; записей в реестре: 1.',
          observed: passed
            ? `Дубликат отклонён ключом уникальности; записей: ${afterSecond.shifts.length}.`
            : `Зафиксировано дублирование: создано записей ${afterSecond.shifts.length} за одну смену.`,
          passed,
        },
        nextSandbox: {
          ...sandbox,
          duplicateTested: true,
          lastActionLog: afterSecond.lastActionLog,
        },
      };
    }

    case 'ops_rate_change': {
      const protectedBySpec =
        arch.specClarity === 'formalized' && arch.verificationContour === 'extended';
      const passed = isFixed || protectedBySpec;
      return {
        result: {
          riskId,
          configurationFingerprint: arch.configurationFingerprint,
          expected: 'Изменение текущего тарифа не меняет закрытые прошлые смены.',
          observed: passed
            ? 'Тариф сохраняется в снимке смены на момент закрытия; исторические начисления неизменны.'
            : 'Смена ставки задним числом пересчитала прошлые закрытые начисления в модели.',
          passed,
        },
        nextSandbox: {
          ...sandbox,
          rateTested: true,
          lastActionLog: passed
            ? 'Проверка истории тарифов пройдена: прошлые смены защищены снимком ставки.'
            : 'Обнаружен пересчёт исторических начислений при смене тарифа.',
        },
      };
    }

    case 'ops_finance_consistency': {
      const passed = isFixed || (arch.agentMode === 'split_qa' && arch.complexity !== 'high');
      return {
        result: {
          riskId,
          configurationFingerprint: arch.configurationFingerprint,
          expected: 'Итоговый отчёт совпадает с суммой подтверждённых финансовых проводок.',
          observed: passed
            ? 'Агрегат отчёта исключает отменённые проводки; баланс совпадает с журналом.'
            : 'Отчёт включил отменённую проводку — сумма разошлась с журналом операций.',
          passed,
        },
        nextSandbox: {
          ...sandbox,
          financeTested: true,
          lastActionLog: passed
            ? 'Финансовая сверка пройдена: отчёт синхронизирован с подтверждёнными проводками.'
            : 'Выявлено расхождение отчёта и финансового журнала.',
        },
      };
    }

    case 'ops_role_access': {
      const passed = isFixed;
      return {
        result: {
          riskId,
          configurationFingerprint: arch.configurationFingerprint,
          expected: 'Операция редактирования тарифов недоступна для роли «Сотрудник».',
          observed: passed
            ? 'Вызов от роли «Сотрудник» отклонён ролевой политикой (403 Forbidden).'
            : 'Роль «Сотрудник» смогла вызвать изменение ставки без проверки прав на уровне домена.',
          passed,
        },
        nextSandbox: {
          ...sandbox,
          roleTested: true,
          lastActionLog: passed
            ? 'Проверка ролевой матрицы пройдена: запрещённая операция заблокирована.'
            : 'Нарушение доступа: сотрудник получил доступ к административной операции.',
        },
      };
    }

    default:
      return {
        result: {
          riskId,
          configurationFingerprint: arch.configurationFingerprint,
          expected: 'Штатное поведение сценария.',
          observed: 'Неизвестный идентификатор риска.',
          passed: false,
        },
        nextSandbox: sandbox,
      };
  }
}
