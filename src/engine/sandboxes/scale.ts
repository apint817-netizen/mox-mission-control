import type {
  DerivedArchitecture,
  ScaleSandboxState,
  VerificationResult,
} from '../types';

export function createInitialScaleSandbox(): ScaleSandboxState {
  return {
    activeRole: 'seller',
    activeStore: 'store_01',
    loyaltyBonusCount: 0,
    crossStoreTested: false,
    roleBoundaryTested: false,
    doubleBonusTested: false,
    contractTested: false,
    lastActionLog: 'Активна роль «Продавец», Точка №1. Готово к проверке доступа и бонусных операций.',
  };
}

export type ScaleSandboxAction =
  | { type: 'SET_ROLE'; role: ScaleSandboxState['activeRole'] }
  | { type: 'SET_STORE'; store: ScaleSandboxState['activeStore'] }
  | { type: 'ALLOWED_SELLER_SALE' }
  | { type: 'ATTEMPT_CROSS_STORE_READ' }
  | { type: 'ATTEMPT_MANAGER_OVERRIDE' }
  | { type: 'ATTEMPT_DOUBLE_BONUS' }
  | { type: 'RESET_SANDBOX' };

export function reduceScaleSandbox(
  state: ScaleSandboxState,
  action: ScaleSandboxAction,
  fixedRiskIds: string[],
): ScaleSandboxState {
  const crossStoreFixed = fixedRiskIds.includes('scale_cross_store');
  const roleFixed = fixedRiskIds.includes('scale_role_boundary');
  const doubleBonusFixed = fixedRiskIds.includes('scale_double_bonus');

  switch (action.type) {
    case 'RESET_SANDBOX':
      return createInitialScaleSandbox();

    case 'SET_ROLE':
      return {
        ...state,
        activeRole: action.role,
        lastActionLog: `Переключена роль: ${
          action.role === 'seller' ? 'Продавец' : action.role === 'manager' ? 'Управляющий' : 'Клиент'
        }.`,
      };

    case 'SET_STORE':
      return {
        ...state,
        activeStore: action.store,
        lastActionLog: `Выбрана точка: ${action.store === 'store_01' ? 'Точка №1' : 'Точка №2'}.`,
      };

    case 'ALLOWED_SELLER_SALE':
      return {
        ...state,
        lastActionLog: `Штатная продажа оформлена на ${
          state.activeStore === 'store_01' ? 'Точке №1' : 'Точке №2'
        } от имени роли «${state.activeRole === 'manager' ? 'Управляющий' : 'Продавец'}».`,
      };

    case 'ATTEMPT_CROSS_STORE_READ': {
      if (state.activeRole === 'manager') {
        return {
          ...state,
          crossStoreTested: true,
          lastActionLog: 'Управляющий имеет штатный доступ к сводке по всем 9 точкам.',
        };
      }
      if (crossStoreFixed) {
        return {
          ...state,
          crossStoreTested: true,
          lastActionLog:
            'ЗАЩИТА СРАБОТАЛА: запрос продавца к данным Точки №2 отклонён политикой изоляции точек.',
        };
      }
      return {
        ...state,
        crossStoreTested: true,
        lastActionLog:
          'ДЕФЕКТ ОБНАРУЖЕН: продавец Точки №1 получил журнал продаж чужой Точки №2.',
      };
    }

    case 'ATTEMPT_MANAGER_OVERRIDE': {
      if (state.activeRole === 'manager') {
        return {
          ...state,
          roleBoundaryTested: true,
          lastActionLog: 'Операция корректировки выполнена под ролью «Управляющий».',
        };
      }
      if (roleFixed) {
        return {
          ...state,
          roleBoundaryTested: true,
          lastActionLog:
            'ЗАЩИТА СРАБОТАЛА: попытка выполнить управленческую корректировку из роли «Продавец» отклонена.',
        };
      }
      return {
        ...state,
        roleBoundaryTested: true,
        lastActionLog:
          'ДЕФЕКТ ОБНАРУЖЕН: роль «Продавец» смогла обойти ограничение и изменить настройки скидки.',
      };
    }

    case 'ATTEMPT_DOUBLE_BONUS': {
      if (doubleBonusFixed) {
        return {
          ...state,
          loyaltyBonusCount: 1,
          doubleBonusTested: true,
          lastActionLog:
            'ЗАЩИТА СРАБОТАЛА: повторное начисление по тому же чеку отклонено, начислен ровно 1 бонусный пакет.',
        };
      }
      return {
        ...state,
        loyaltyBonusCount: 2,
        doubleBonusTested: true,
        lastActionLog:
          'ДЕФЕКТ ОБНАРУЖЕН: бонусы по одному чеку начислены дважды (x2).',
      };
    }
  }
}

export function runScaleRiskCheck(
  riskId: string,
  arch: DerivedArchitecture,
  fixedRiskIds: string[],
  sandbox: ScaleSandboxState,
): { result: VerificationResult; nextSandbox: ScaleSandboxState } {
  const isFixed = fixedRiskIds.includes(riskId);

  switch (riskId) {
    case 'scale_cross_store': {
      const checked = reduceScaleSandbox(
        { ...createInitialScaleSandbox(), activeRole: 'seller', activeStore: 'store_01' },
        { type: 'ATTEMPT_CROSS_STORE_READ' },
        fixedRiskIds,
      );
      const passed = isFixed;
      return {
        result: {
          riskId,
          configurationFingerprint: arch.configurationFingerprint,
          expected: 'Продавец Точки №1 получает отказ при запросе данных Точки №2.',
          observed: passed
            ? 'Запрос к чужой точке отклонён на уровне фильтрации домена.'
            : 'Утечка данных: продавец получил записи чужой торговой точки.',
          passed,
        },
        nextSandbox: { ...sandbox, crossStoreTested: true, lastActionLog: checked.lastActionLog },
      };
    }

    case 'scale_role_boundary': {
      const checked = reduceScaleSandbox(
        { ...createInitialScaleSandbox(), activeRole: 'seller' },
        { type: 'ATTEMPT_MANAGER_OVERRIDE' },
        fixedRiskIds,
      );
      const passed = isFixed || arch.controls.includes('rbac_first');
      return {
        result: {
          riskId,
          configurationFingerprint: arch.configurationFingerprint,
          expected: 'Операция управляющего отклоняется для ролей «Продавец» и «Клиент».',
          observed: passed
            ? 'RBAC-проверка отклонила неразрешённую операцию.'
            : 'Продавец смог выполнить управленческую операцию без проверки роли.',
          passed,
        },
        nextSandbox: {
          ...sandbox,
          roleBoundaryTested: true,
          lastActionLog: passed
            ? 'Проверка границ ролей пройдена: доступ разграничен.'
            : checked.lastActionLog,
        },
      };
    }

    case 'scale_double_bonus': {
      const checked = reduceScaleSandbox(
        createInitialScaleSandbox(),
        { type: 'ATTEMPT_DOUBLE_BONUS' },
        fixedRiskIds,
      );
      const passed = isFixed;
      return {
        result: {
          riskId,
          configurationFingerprint: arch.configurationFingerprint,
          expected: 'По одному чеку начисляется ровно 1 бонусная транзакция.',
          observed: passed
            ? 'Повторное начисление отклонено по ключу чека (начислений: 1).'
            : `Обнаружено дублирование начисления бонусов (начислений: ${checked.loyaltyBonusCount}).`,
          passed,
        },
        nextSandbox: {
          ...sandbox,
          loyaltyBonusCount: checked.loyaltyBonusCount,
          doubleBonusTested: true,
          lastActionLog: checked.lastActionLog,
        },
      };
    }

    case 'scale_data_contract': {
      const passed = isFixed;
      return {
        result: {
          riskId,
          configurationFingerprint: arch.configurationFingerprint,
          expected: 'POS-модуль и модуль лояльности используют единую схему storeId и суммы.',
          observed: passed
            ? 'Единая схема валидации подтверждена для всех модулей.'
            : 'Несовместимость: POS передаёт numeric storeId, лояльность ожидает string UUID.',
          passed,
        },
        nextSandbox: {
          ...sandbox,
          contractTested: true,
          lastActionLog: passed
            ? 'Контракты параллельных модулей согласованы и проверены.'
            : 'Обнаружено расхождение контракта данных между POS и лояльностью.',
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
