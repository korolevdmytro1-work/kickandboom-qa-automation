import { test, expect } from '@playwright/test';
import { LandingPage } from '../pages/landing-page.page';

test('landing page displays its primary content and cookies pop-up', async ({
  page,
}) => {
  const landingPage = new LandingPage(page);
  await landingPage.open();

  // Verify the site title.
  await expect(page).toHaveTitle(/KickAndBoom/i);

  // Verify the main heading.
  await expect(landingPage.mainHeading).toBeVisible();

  // Verify that at least one primary CTA exists and is visible.
  // The page contains multiple CTA buttons, so the first one is used.
  await expect(landingPage.mainCtaButtons.first()).toBeVisible();
  expect(await landingPage.mainCtaButtons.count()).toBeGreaterThanOrEqual(1);

  // This position-based locator is fragile because unrelated DOM changes can change the order of div elements.
  // A stable data-testid on the cookie modal would be preferable if the application code could be changed.
  await expect(landingPage.cookieHeading).toBeVisible();
  await expect(landingPage.cookieDescription).toBeVisible();

  // Verify that English is selected by default.
  // The DOM contains "en", while CSS displays it visually as uppercase "EN".
  await expect(landingPage.languageButton).toContainText(/en/i);

  // The cookie overlay blocks page controls, so dismiss it before opening the language menu.
  await landingPage.openCookiePreferences();
  await landingPage.rejectOptionalCookies();
  await landingPage.openLanguageMenu();

  await expect(landingPage.englishLanguageButton).toBeVisible();
});

test('user start game with accepting all cookies', async ({ page }) => {
  const landingPage = new LandingPage(page);
  await landingPage.open();

  // Accept all cookies.
  await landingPage.acceptAllCookies();
  await expect(landingPage.cookieHeading).not.toBeVisible();

  // The page contains a couple of "Play for free" CTA buttons.
  // The first CTA represents the primary action at the top of the page.
  await landingPage.startGame();

  // Unity may need more than Playwright's default assertion timeout to download it's assets and init WebGL.
  await expect(landingPage.gameCanvas).toBeVisible({ timeout: 30_000 });
});

test('user start game with accepting only required cookies', async ({
  page,
}) => {
  const landingPage = new LandingPage(page);
  await landingPage.open();

  // Open cookie preferences.
  await landingPage.openCookiePreferences();

  // Verify that all optional cookie categories are disabled by default.
  await expect(landingPage.functionalCookiesCheckbox).not.toBeChecked();
  await expect(landingPage.analyticsCookiesCheckbox).not.toBeChecked();
  await expect(landingPage.performanceCookiesCheckbox).not.toBeChecked();

  // Reject optional cookies.
  await landingPage.rejectOptionalCookies();
  await expect(landingPage.cookieHeading).not.toBeVisible();

  // The page contains a few "Play for free" CTA buttons.
  // The first CTA represents the primary action at the top of the page.
  await landingPage.startGame();

  // Unity may need more than Playwright's default assertion timeout to download it's assets and init WebGL.
  await expect(landingPage.gameCanvas).toBeVisible({ timeout: 30_000 });
});
