import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';
import path from 'node:path';

const SCREENSHOT_DIR =
  'C:/Users/sarki/.gemini/antigravity/brain/230111bd-dbbf-437e-8657-d0a96289f3c6/scratch/qa-screenshots';

function ensureScreenshotDir() {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

test.describe('MISSION CONTROL — End-to-End & Accessibility Verification', () => {
  test.beforeEach(async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    (page as unknown as { __runtimeErrors?: string[] }).__runtimeErrors = errors;
  });

  test.afterEach(async ({ page }) => {
    const errors = (page as unknown as { __runtimeErrors?: string[] }).__runtimeErrors ?? [];
    expect(errors, `Unexpected browser runtime/console errors: ${errors.join(' | ')}`).toEqual([]);
  });

  test('E2E-01..05: Entry, mandatory routes, no-auth access, and unfinished report guard', async ({
    page,
  }, testInfo) => {
    test.setTimeout(90_000);
    ensureScreenshotDir();
    const prefix = testInfo.project.name.includes('mobile') ? 'mobile' : 'desktop';

    // 1. Entry screen (default Studio Light) + interactive HeroSystemPreview + Marquee + QuickInspectDrawer
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /Каждое решение/i })).toBeVisible();
    await expect(page.locator('a[href="/mission/operations"]').first()).toBeVisible();
    await page.getByRole('button', { name: /03\s*Контроль/i }).click();
    await expect(page.getByText(/Ловим дубли, отмену с записью/i)).toBeVisible();

    const marqueeToggle = page.getByRole('button', { name: /движения строки фактов/i });
    await page.locator('.editorial-marquee-root').hover();
    const playStateOnHover = await page
      .locator('.editorial-marquee-track')
      .evaluate((el) => window.getComputedStyle(el).animationPlayState);
    expect(playStateOnHover).toBe('running');

    await marqueeToggle.click();
    await expect(marqueeToggle).toHaveAttribute('aria-pressed', 'true');
    await marqueeToggle.click();
    await expect(marqueeToggle).toHaveAttribute('aria-pressed', 'false');

    // Allow scroll-reveal fallback & transitions to settle before Axe & full-page capture
    await page.waitForTimeout(950);

    await page.getByRole('button', { name: /Быстрый разбор: Operations/i }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByRole('dialog')).toContainText('ПВЗ Расчёт');
    await page.waitForTimeout(360);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, `${prefix}_01_drawer.png`) });
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(150);

    const axeEntry = await new AxeBuilder({ page }).analyze();
    expect(axeEntry.violations).toEqual([]);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, `${prefix}_01_entry.png`), fullPage: true });

    // Dual-Theme toggle & persistence check + Axe verification in Graphite Dark
    const themeToggleId = testInfo.project.name.includes('mobile')
      ? 'theme-toggle-mobile'
      : 'theme-toggle';
    await page.getByTestId(themeToggleId).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    // Allow short button color transition (150ms) to settle before Axe computed-contrast check
    await page.waitForTimeout(200);
    const axeEntryDark = await new AxeBuilder({ page }).analyze();
    expect(axeEntryDark.violations).toEqual([]);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, `${prefix}_01_entry_dark.png`), fullPage: true });
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    // Return to default Studio Light for remaining screenshots
    await page.getByTestId(themeToggleId).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

    // 2. Mandatory routes directly accessible without passing a mission
    await page.goto('/workflow');
    await expect(page.getByRole('heading', { name: /Как создавалось это приложение/i })).toBeVisible();
    await expect(page.getByText(/Not available/i).first()).toBeVisible();
    await page.waitForTimeout(1150);
    const axeWorkflow = await new AxeBuilder({ page }).analyze();
    expect(axeWorkflow.violations).toEqual([]);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, `${prefix}_06_workflow.png`), fullPage: true });

    await page.goto('/stack');
    await expect(page.getByRole('heading', { name: /Технологический выбор/i })).toBeVisible();
    await expect(page.getByText(/ЧТО ОСОЗНАННО НЕ ИСПОЛЬЗУЕТСЯ/i)).toBeVisible();
    await page.waitForTimeout(1150);
    const axeStack = await new AxeBuilder({ page }).analyze();
    expect(axeStack.violations).toEqual([]);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, `${prefix}_07_stack.png`), fullPage: true });

    await page.goto('/cases');
    await expect(page.getByRole('heading', { name: /Реальные проекты/i })).toBeVisible();
    await expect(page.getByText(/Hotel Control Center/i)).toBeVisible();
    await expect(page.getByText(/NOT VERIFIED/i)).toBeVisible();
    await page.waitForTimeout(1150);
    const axeCases = await new AxeBuilder({ page }).analyze();
    expect(axeCases.violations).toEqual([]);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, `${prefix}_08_cases.png`), fullPage: true });

    // 3. Unfinished mission report guard
    await page.goto('/mission/operations/report');
    await expect(page.getByText(/ещё не завершена/i)).toBeVisible();

    // 4. Corrupted localStorage graceful fallback
    await page.evaluate(() => {
      localStorage.setItem('mox_mission_operations_v1', '{corrupted_json');
      localStorage.setItem('mox_mission_scale_v1', JSON.stringify({ schemaVersion: 99, bogus: true }));
    });
    await page.goto('/mission/operations');
    await expect(page.getByRole('heading', { name: 'Operations' })).toBeVisible();
  });

  test('E2E-06..12: Full Operations walkthrough, live graph, Release Gate fix + re-check, persistence & cascading reset', async ({
    page,
  }, testInfo) => {
    ensureScreenshotDir();
    const prefix = testInfo.project.name.includes('mobile') ? 'mobile' : 'desktop';

    await page.goto('/mission/operations');
    await expect(page.getByText(/Диагностика бизнес-проблемы/i)).toBeVisible();

    // Phase 1: Diagnose
    await page.getByTestId('option-ops_d1_a').click();
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, `${prefix}_02_diagnose.png`) });
    await page.getByRole('button', { name: /Зафиксировать и продолжить/i }).click();

    // Phase 2: Design
    await expect(page.getByText(/Границы первой версии и роли/i)).toBeVisible();
    await page.getByTestId('option-ops_d2_a').click();
    await page.getByRole('button', { name: /Зафиксировать и продолжить/i }).click();

    // Phase 3: Orchestrate
    await expect(page.getByText(/Организация AI-разработки/i)).toBeVisible();
    await page.getByTestId('option-ops_d3_c').click();
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, `${prefix}_03_orchestrate.png`) });
    await page.getByRole('button', { name: /Перейти к Release Gate/i }).click();

    // Phase 4: Release Gate + Interactive Sandbox
    await expect(page.getByText(/Идемпотентность закрытия смены/i)).toBeVisible();
    await page.getByRole('button', { name: /Закрыть смену/i }).click();
    await page.getByRole('button', { name: /Повторить закрытие смены/i }).click();
    await expect(
      page.getByRole('region', { name: /песочница/i }).getByText(/ДЕФЕКТ ОБНАРУЖЕН/i),
    ).toBeVisible();

    // Run checks -> critical ops_duplicate_shift fails -> BLOCKED
    await page.getByRole('button', { name: /Проверить все сценарии/i }).click();
    await expect(page.getByText(/Статус допуска: Заблокирован/i)).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, `${prefix}_04_release_failed.png`), fullPage: true });

    // Apply fix -> FIX APPLIED (still requires re-check)
    const dupCard = page.getByTestId('risk-card-ops_duplicate_shift');
    await dupCard.getByRole('button', { name: /Добавить ключ уникальности/i }).click();
    await expect(dupCard.getByText(/FIX APPLIED/i)).toBeVisible();

    // Re-check all scenarios for updated configurationFingerprint -> VERIFIED & RELEASE READY
    await page.getByRole('button', { name: /Проверить все сценарии/i }).click();
    await expect(dupCard.getByText(/^VERIFIED$/i)).toBeVisible();
    await expect(page.getByText(/Статус допуска: Готов к релизу/i)).toBeVisible();

    const axeRelease = await new AxeBuilder({ page }).analyze();
    expect(axeRelease.violations).toEqual([]);

    // Complete -> Mission Report
    await page.getByRole('button', { name: /Завершить миссию и открыть отчёт/i }).click();
    await expect(page).toHaveURL(/\/mission\/operations\/report$/);
    await expect(page.getByText(/RELEASE READY · ГОТОВ К РЕЛИЗУ/i)).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, `${prefix}_05_report.png`), fullPage: true });

    // Reload persistence check
    await page.reload();
    await expect(page.getByText(/RELEASE READY · ГОТОВ К РЕЛИЗУ/i)).toBeVisible();

    // Go back and change Phase 1 decision -> invalidates downstream
    await page.getByRole('link', { name: /Вернуться и изменить решения/i }).click();
    await page.getByRole('button', { name: /01\s*Diagnose/i }).click();
    await page.getByTestId('option-ops_d1_b').click();
    await expect(page.getByText(/сбросил зависимые этапы/i)).toBeVisible();
  });

  test('E2E-13..16: Scale multi-role sandbox & Intelligence Our Finance transaction sandbox', async ({
    page,
  }) => {
    // Intelligence mission walkthrough (draft_confirm)
    await page.goto('/mission/intelligence');
    await page.getByTestId('option-intel_d1_c').click();
    await page.getByRole('button', { name: /Зафиксировать и продолжить/i }).click();
    await page.getByTestId('option-intel_d2_b').click();
    await page.getByRole('button', { name: /Зафиксировать и продолжить/i }).click();
    await page.getByTestId('option-intel_d3_c').click();
    await page.getByRole('button', { name: /Перейти к Release Gate/i }).click();

    // Fix duplicate confirm & invalid data guards, then run full Our Finance sandbox cycle
    await page.getByRole('button', { name: /Проверить все сценарии/i }).click();
    await page
      .getByTestId('risk-card-intel_duplicate_confirm')
      .getByRole('button', { name: /Ввести блокировку повторного подтверждения/i })
      .click();
    await page
      .getByTestId('risk-card-intel_invalid_data')
      .getByRole('button', { name: /Включить строгую схему валидации/i })
      .click();

    const sandboxRegion = page.getByRole('region', { name: /Интерактивная песочница/i });

    await page.getByRole('button', { name: /Подготовить черновик/i }).click();
    await page.getByRole('button', { name: /Отменить черновик/i }).click();
    await expect(sandboxRegion.getByText(/ДЕМО-РЕЕСТР ОПЕРАЦИЙ \(0\)/i)).toBeVisible();

    await page.getByRole('button', { name: /Подготовить черновик/i }).click();
    await page.getByRole('button', { name: /Подтвердить операцию/i }).click();
    await expect(sandboxRegion.getByText(/создана ровно 1 запись/i)).toBeVisible();

    await page.getByRole('button', { name: /Повторить подтверждение/i }).click();
    await expect(sandboxRegion.getByText(/повторное подтверждение заблокировано/i)).toBeVisible();
    await expect(sandboxRegion.getByText('ЗАПИСЕЙ В РЕЕСТРЕ: 1', { exact: true })).toBeVisible();

    // Scale mission quick check (role switcher + double bonus)
    await page.goto('/mission/scale');
    await page.getByTestId('option-scale_d1_c').click();
    await page.getByRole('button', { name: /Зафиксировать и продолжить/i }).click();
    await page.getByTestId('option-scale_d2_b').click();
    await page.getByRole('button', { name: /Зафиксировать и продолжить/i }).click();
    await page.getByTestId('option-scale_d3_c').click();
    await page.getByRole('button', { name: /Перейти к Release Gate/i }).click();

    await page.getByRole('button', { name: 'Управляющий', exact: true }).click();
    await page.getByRole('button', { name: 'Точка №2', exact: true }).click();
    await page.getByRole('button', { name: /Оформить штатную продажу/i }).click();
    await expect(
      page.getByRole('region', { name: /Интерактивная песочница/i }).getByText(/Штатная продажа оформлена на Точке №2/i),
    ).toBeVisible();
  });

  test('E2E-17..20: Zero horizontal overflow at 320px, reduced-motion, keyboard Reset modal & mobile Graph modal', async ({
    page,
  }, testInfo) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });

    if (testInfo.project.name.includes('mobile')) {
      for (const width of [320, 375, 390, 768]) {
        await page.setViewportSize({ width, height: 844 });
        await page.goto('/');
        const hasOverflowEntry = await page.evaluate(
          () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
        );
        expect(hasOverflowEntry, `Overflow on / at width=${width}`).toBe(false);

        await page.goto('/mission/operations');
        const hasOverflowMission = await page.evaluate(
          () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
        );
        expect(hasOverflowMission, `Overflow on /mission/operations at width=${width}`).toBe(false);
      }

      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto('/mission/operations');
      // Mobile graph inspector modal
      await page.getByRole('button', { name: /Раскрыть схему/i }).click();
      await expect(page.getByRole('dialog')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.getByRole('dialog')).toBeHidden();
    } else {
      for (const width of [1280, 1440, 1920]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto('/mission/operations');
        const hasOverflowDesktop = await page.evaluate(
          () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
        );
        expect(hasOverflowDesktop, `Overflow on /mission/operations at width=${width}`).toBe(false);
      }

      // Keyboard Tab focusability & Reset modal via keyboard Escape
      await page.keyboard.press('Tab');
      const activeTag = await page.evaluate(() => document.activeElement?.tagName ?? '');
      expect(['A', 'BUTTON', 'INPUT']).toContain(activeTag);

      await page.getByTestId('option-ops_d1_a').click();
      await page.getByRole('button', { name: /Сбросить миссию/i }).click();
      await expect(page.getByRole('dialog')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.getByRole('dialog')).toBeHidden();
    }
  });
});
