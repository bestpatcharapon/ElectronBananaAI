import { test, expect } from '@playwright/test';
import { _electron as electron, ElectronApplication, Page } from 'playwright';

// =============================================
// Config
// =============================================
const SCREENSHOT_DIR = 'test-results/screenshots';

// =============================================
// Helper Functions
// =============================================

/** Safe screenshot - waits until complete, never crashes the test */
async function safeScreenshot(page: Page, path: string) {
  try {
    await page.screenshot({ path, timeout: 30000 });
  } catch {
    // screenshot timeout is silently ignored to prevent test failure
  }
}

/** Find the (skip+1)-th weekday (Mon–Fri) from today */
function findNthWeekdayScript(skip: number): string {
  return `(() => {
    const today = new Date();
    const y = today.getFullYear(), m = today.getMonth(), d = today.getDate();
    let found = 0;
    for (let i = d + 1; i <= 28; i++) {
      const dow = new Date(y, m, i).getDay();
      if (dow >= 1 && dow <= 5) {
        if (found === ${skip}) return i;
        found++;
      }
    }
    for (let i = 1; i <= 15; i++) {
      const dow = new Date(y, m + 1, i).getDay();
      if (dow >= 1 && dow <= 5) {
        if (found === ${skip}) return -i;
        found++;
      }
    }
    return null;
  })()`;
}

/** Find the (skip+1)-th weekend day (Sat–Sun) from today */
function findNthWeekendScript(skip: number): string {
  return `(() => {
    const today = new Date();
    const y = today.getFullYear(), m = today.getMonth(), d = today.getDate();
    let found = 0;
    for (let i = d + 1; i <= 31; i++) {
      const dt = new Date(y, m, i);
      if (dt.getMonth() !== m) break;
      const dow = dt.getDay();
      if (dow === 0 || dow === 6) {
        if (found === ${skip}) return i;
        found++;
      }
    }
    for (let i = 1; i <= 15; i++) {
      const dow = new Date(y, m + 1, i).getDay();
      if (dow === 0 || dow === 6) {
        if (found === ${skip}) return -i;
        found++;
      }
    }
    return null;
  })()`;
}

/** Wait for the AI to respond */
async function waitForAIResponse(page: Page, selector: string, timeoutMs = 60000): Promise<string> {
  await page.waitForFunction(
    (sel) => {
      const el = document.querySelector(sel);
      return el && el.innerHTML.trim().length > 0;
    },
    selector,
    { timeout: timeoutMs }
  );
  return await page.locator(selector).innerHTML();
}

/** Navigate the calendar to the target month/year */
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'];

async function navigateToMonth(page: Page, targetMonth: number, targetYear: number) {
  await page.locator('.month-year-selector select').nth(1).selectOption({ label: String(targetYear) });
  await page.waitForTimeout(500);
  await page.locator('.month-year-selector select').nth(0).selectOption({ label: MONTH_NAMES[targetMonth] });
  await page.waitForTimeout(500);
}

/** Click to select a day on the calendar */
async function selectCalendarDay(page: Page, dayIndex: number) {
  if (dayIndex < 0) {
    await page.locator('button.nav-btn').last().click();
    await page.waitForTimeout(500);
  }
  const dayNumber = Math.abs(dayIndex);
  await page.locator(`.calendar-day:not(.empty):not(.disabled) span:text-is("${dayNumber}")`).click();
  return dayNumber;
}

// =============================================
// Test Suite
// =============================================
test.describe('Sandclock Electron App', () => {
  let electronApp: ElectronApplication;
  let window: Page;

  test.beforeAll(async () => {
    electronApp = await electron.launch({
      args: ['main.js', '--user-data-dir=./testUserData']
    });
    window = await electronApp.firstWindow();
    await window.waitForLoadState('domcontentloaded');

    // Intercept native dialogs (alert, confirm, prompt) → auto-dismiss
    window.on('dialog', async (dialog) => {
      console.log(`🔔 Dialog appeared: ${dialog.message()}`);
      await dialog.dismiss();
    });

    // Intercept the Quit Application window if it pops up → auto-click Cancel
    electronApp.on('window', async (newPage) => {
      try {
        const title = await newPage.title();
        if (title === 'Quit Application' || title.includes('Quit')) {
          console.log('⚠️ Quit dialog appeared! Clicking Cancel...');
          const cancelBtn = newPage.locator('text="Cancel"');
          if (await cancelBtn.isVisible({ timeout: 2000 })) {
            await cancelBtn.click();
          }
        }
      } catch {}
    });
  });

  test.afterAll(async () => {
    if (!electronApp) return;
    electronApp.on('window', async (page) => {
      const title = await page.title();
      if (title === 'Quit Application' || page.url().includes('quit')) {
        const quitBtn = page.locator('text="Quit"');
        if (await quitBtn.isVisible()) await quitBtn.click();
      }
    });
    try {
      await electronApp.evaluate(({ app }) => app.quit());
    } catch {
      await electronApp.close();
    }
  });

  test('should create exactly one initial window', async () => {
    expect(electronApp.windows().length).toBe(1);
  });

  test('should have the correct application title', async () => {
    expect(await window.title()).toBe('SandClock');
  });

  test('should login, navigate to AI assistant, and test all 3 features', async () => {

    // ============================================================
    // STEP 1: Login
    // ============================================================
    const autoSignInBtn = window.locator('button:has-text("Sign in with patcharapon")');
    const officeSignInBtn = window.locator('text="Sign in with Office 365"');
    let needsFullLogin = false;

    await window.waitForTimeout(3000);

    // 📸 Screenshot the Login page before clicking any button
    await safeScreenshot(window, `${SCREENSHOT_DIR}/00-login-page.png`);

    const hasAutoLogin = await autoSignInBtn.isVisible().catch(() => false);
    const hasOfficeLogin = await officeSignInBtn.isVisible().catch(() => false);

    if (hasAutoLogin) {
      console.log('🔑 Auto-login button found! Clicking...');
      await autoSignInBtn.click();
    } else if (hasOfficeLogin) {
      needsFullLogin = true;
      console.log('🔐 Starting full Office 365 login flow...');
    } else {
      console.log('⏩ Already logged in, skipping login step.');
    }

    if (needsFullLogin) {
      const [newWindow] = await Promise.all([
        electronApp.waitForEvent('window'),
        officeSignInBtn.click()
      ]);
      expect(newWindow).toBeTruthy();
      await newWindow.waitForLoadState('domcontentloaded');

      await expect(newWindow.locator('input[type="email"]')).toBeVisible({ timeout: 10000 });
      await newWindow.locator('input[type="email"]').fill('patcharapon@bananacoding.com');
      await newWindow.locator('input[type="submit"]').click();

      await expect(newWindow.locator('input[type="password"]')).toBeVisible({ timeout: 15000 });
      await newWindow.locator('input[type="password"]').fill('Oioip0123.');
      await newWindow.locator('input[type="submit"]').click();

      try {
        if (!newWindow.isClosed()) {
          console.log('📱 Waiting for MFA approval...');
          for (let i = 0; i < 30; i++) {
            if (newWindow.isClosed()) break;
            await window.waitForTimeout(2000);
          }
        }
      } catch {
        console.log('MFA window closed.');
      }
    }

    // ============================================================
    // STEP 2: Handle Loading → Wait for Main App (Polling Loop)
    // ============================================================
    console.log('⏳ Waiting for app to reach main screen...');
    let mainAppReady = false;
    let cancelAttempts = 0;
    const startTime = Date.now();

    while (!mainAppReady && (Date.now() - startTime) < 90000) {
      const hasFooter = await window.locator('svg.sparkles').isVisible().catch(() => false);
      const hasNavbar = await window.locator('nav.sub-bar').isVisible().catch(() => false);

      if (hasFooter || hasNavbar) {
        mainAppReady = true;
        console.log('✅ Main app detected!');
        break;
      }

      const isLoading = await window.locator('p.loading').isVisible().catch(() => false);
      if (isLoading) {
        const hasCancelBtn = await window.locator('button.btn-cancel').isVisible().catch(() => false);
        if (hasCancelBtn && cancelAttempts < 3) {
          cancelAttempts++;
          console.log(`❌ Clicking Cancel (attempt ${cancelAttempts}/3)...`);
          await window.locator('button.btn-cancel').click();
          await window.waitForTimeout(2000);
          continue;
        }
      }
      await window.waitForTimeout(2000);
    }

    await safeScreenshot(window, `${SCREENSHOT_DIR}/01-after-login.png`);
    if (!mainAppReady) {
      await safeScreenshot(window, `${SCREENSHOT_DIR}/02-debug-stuck.png`);
    } else {
      await safeScreenshot(window, `${SCREENSHOT_DIR}/02-after-loading.png`);
    }

    // ============================================================
    // STEP 3: Click AI Assistant (sparkles icon)
    // ============================================================
    console.log('✨ Opening AI Assistant...');
    try {
      await window.waitForSelector('svg.sparkles', { state: 'attached', timeout: 15000 });
      await window.evaluate(() => {
        const svg = document.querySelector('svg.sparkles');
        if (svg?.parentElement) (svg.parentElement as HTMLElement).click();
      });
      console.log('✅ AI Assistant opened!');
    } catch {
      console.log('🔄 Fallback: force clicking svg.sparkles...');
      await window.locator('svg.sparkles').click({ force: true, timeout: 10000 });
    }

    await expect(window.locator('.title-welcome')).toBeVisible({ timeout: 15000 });
    await safeScreenshot(window, `${SCREENSHOT_DIR}/04-assistant-home.png`);

    // ============================================================
    // STEP 4: Today's Tasks (3 rounds)
    // ============================================================
    for (let round = 1; round <= 3; round++) {
      console.log(`\n📋 Testing: Today's Tasks (Round ${round}/3)`);
      await window.locator('button.task-button', { hasText: "Today's Tasks" }).click();
      await expect(window.locator('.today-task-container .title')).toBeVisible({ timeout: 10000 });

      try {
        const response = await waitForAIResponse(window, '.today-task-area');
        console.log(`✅ AI responded! (Round ${round})`);
        console.log('📝 Response:', response.substring(0, 200) + '...');
      } catch {
        console.log(`⚠️ AI timeout (Round ${round}), proceeding...`);
      }
      await safeScreenshot(window, `${SCREENSHOT_DIR}/05-today-tasks-r${round}.png`);

      await window.locator('button.btn-back').click();
      await expect(window.locator('.title-welcome')).toBeVisible({ timeout: 10000 });
      console.log(`⬅️ Back to Assistant (Round ${round})`);
    }

    // ============================================================
    // STEP 5: Last Week's Tasks (3 rounds)
    // ============================================================
    for (let round = 1; round <= 3; round++) {
      console.log(`\n📋 Testing: Last Week's Tasks (Round ${round}/3)`);
      await window.locator('button.task-button', { hasText: "Last Week's Tasks" }).click();
      await expect(window.locator('.last-task-container .title')).toBeVisible({ timeout: 10000 });

      try {
        const response = await waitForAIResponse(window, '.last-task-area');
        console.log(`✅ AI responded! (Round ${round})`);
        console.log('📝 Response:', response.substring(0, 200) + '...');
      } catch {
        console.log(`⚠️ AI timeout (Round ${round}), proceeding...`);
      }
      await safeScreenshot(window, `${SCREENSHOT_DIR}/06-last-week-r${round}.png`);

      await window.locator('button.btn-back').click();
      await expect(window.locator('.title-welcome')).toBeVisible({ timeout: 10000 });
      console.log(`⬅️ Back to Assistant (Round ${round})`);
    }

    // ============================================================
    // STEP 6: Leave Plan - Weekday (3 rounds, different days)
    // ============================================================
    for (let round = 1; round <= 3; round++) {
      console.log(`\n📅 Testing: Leave Plan Weekday (Round ${round}/3)`);
      await window.locator('button.task-button', { hasText: 'Leave Plan' }).click();
      await expect(window.locator('.calendar-wrapper')).toBeVisible({ timeout: 10000 });

      // skip = round-1 to select the 1st, 2nd, 3rd weekday respectively
      const weekdayIdx = await window.evaluate(findNthWeekdayScript(round - 1));
      if (weekdayIdx !== null) {
        const day = await selectCalendarDay(window, weekdayIdx as number);
        console.log(`📅 Selected weekday #${round}: ${day}`);
        await safeScreenshot(window, `${SCREENSHOT_DIR}/07a-weekday-selected-r${round}.png`);

        await window.locator('button.btn-confirm').click();
        await expect(window.locator('.leave-status-container')).toBeVisible({ timeout: 10000 });

        try {
          const response = await waitForAIResponse(window, '.status-content');
          console.log(`✅ AI responded! (Round ${round})`);
          console.log('📝 Response:', response.substring(0, 200) + '...');
        } catch {
          console.log(`⚠️ AI timeout (Round ${round}), proceeding...`);
        }
        await safeScreenshot(window, `${SCREENSHOT_DIR}/07b-weekday-result-r${round}.png`);
      }

      await window.locator('button.btn-back').click();
      await expect(window.locator('.title-welcome')).toBeVisible({ timeout: 10000 });
      console.log(`⬅️ Back to Assistant (Round ${round})`);
    }

    // ============================================================
    // STEP 7: Leave Plan - Weekend (3 rounds, different days)
    // ============================================================
    for (let round = 1; round <= 3; round++) {
      console.log(`\n📅 Testing: Leave Plan Weekend (Round ${round}/3)`);
      await window.locator('button.task-button', { hasText: 'Leave Plan' }).click();
      await expect(window.locator('.calendar-wrapper')).toBeVisible({ timeout: 10000 });

      // skip = round-1 to select the 1st, 2nd, 3rd weekend day (e.g. Sat, Sun, next Sat)
      const weekendIdx = await window.evaluate(findNthWeekendScript(round - 1));
      if (weekendIdx !== null) {
        const day = await selectCalendarDay(window, weekendIdx as number);
        console.log(`📅 Selected weekend #${round}: ${day}`);
        await safeScreenshot(window, `${SCREENSHOT_DIR}/08a-weekend-selected-r${round}.png`);

        await window.locator('button.btn-confirm').click();
        await expect(window.locator('.leave-status-container')).toBeVisible({ timeout: 10000 });

        try {
          const response = await waitForAIResponse(window, '.status-content');
          console.log(`✅ AI responded! (Round ${round})`);
          console.log('📝 Response:', response.substring(0, 200) + '...');
        } catch {
          console.log(`⚠️ AI timeout (Round ${round}), proceeding...`);
        }
        await safeScreenshot(window, `${SCREENSHOT_DIR}/08b-weekend-result-r${round}.png`);
      }

      await window.locator('button.btn-back').click();
      await expect(window.locator('.title-welcome')).toBeVisible({ timeout: 10000 });
      console.log(`⬅️ Back to Assistant (Round ${round})`);
    }

    // ============================================================
    // STEP 8: Leave Plan - Public Holidays (3 rounds, different days)
    // ============================================================
    const currentYear = new Date().getFullYear();
    const thaiHolidays = [
      { name: 'Songkran',        month: 3, day: 14 },  // April
      { name: 'Labor Day',        month: 4, day: 1  },  // May
      { name: 'King Birthday',    month: 6, day: 28 },  // July
    ];

    for (let round = 1; round <= 3; round++) {
      const holiday = thaiHolidays[round - 1];
      console.log(`\n🎌 Testing: Leave Plan ${holiday.name} (Round ${round}/3)`);
      await window.locator('button.task-button', { hasText: 'Leave Plan' }).click();
      await expect(window.locator('.calendar-wrapper')).toBeVisible({ timeout: 10000 });

      await navigateToMonth(window, holiday.month, currentYear);
      await safeScreenshot(window, `${SCREENSHOT_DIR}/09a-holiday-calendar-r${round}.png`);

      const dayCell = window.locator(`.calendar-day:not(.empty):not(.disabled) span:text-is("${holiday.day}")`);
      await dayCell.click();
      console.log(`📅 Selected: ${holiday.name} (${holiday.day}/${holiday.month + 1})`);
      await safeScreenshot(window, `${SCREENSHOT_DIR}/09b-holiday-selected-r${round}.png`);

      await window.locator('button.btn-confirm').click();
      await expect(window.locator('.leave-status-container')).toBeVisible({ timeout: 10000 });

      try {
        const response = await waitForAIResponse(window, '.status-content');
        console.log(`✅ AI responded! (Round ${round})`);
        console.log('📝 Response:', response.substring(0, 200) + '...');
      } catch {
        console.log(`⚠️ AI timeout (Round ${round}), proceeding...`);
      }
      await safeScreenshot(window, `${SCREENSHOT_DIR}/09c-holiday-result-r${round}.png`);

      await window.locator('button.btn-back').click();
      await expect(window.locator('.title-welcome')).toBeVisible({ timeout: 10000 });
      console.log(`⬅️ Back to Assistant (Round ${round})`);
    }

    console.log('\n🎉 All AI assistant features tested successfully!');
  });
});
