import { type Locator, type Page } from '@playwright/test';

export class LandingPage {
  readonly page: Page;
  readonly mainHeading: Locator;
  readonly mainCtaButtons: Locator;
  readonly cookiePopup: Locator;
  readonly cookieHeading: Locator;
  readonly cookieDescription: Locator;
  readonly languageButton: Locator;
  readonly englishLanguageButton: Locator;
  readonly acceptAllButton: Locator;
  readonly customiseButton: Locator;
  readonly rejectAllButton: Locator;
  readonly functionalCookiesCheckbox: Locator;
  readonly analyticsCookiesCheckbox: Locator;
  readonly performanceCookiesCheckbox: Locator;
  readonly gameCanvas: Locator;

  constructor(page: Page) {
    this.page = page;
    this.mainHeading = page.getByRole('heading', {
      name: /KickAndBoom.*1v1 Penalty Duels/i,
    });
    this.mainCtaButtons = page.getByRole('button', {
      name: /Play for free/i,
    });
    this.cookiePopup = page.locator('div').nth(2);
    this.cookieHeading = this.cookiePopup.getByRole('heading', {
      name: 'We value your privacy',
    });
    this.cookieDescription = this.cookiePopup.getByText(
      'We use cookies to enhance',
    );
    this.languageButton = page.getByRole('button', {
      name: 'Select language',
    });
    this.englishLanguageButton = page.getByRole('button', {
      name: 'English',
      exact: true,
    });
    this.acceptAllButton = page.getByRole('button', { name: 'Accept All' });
    this.customiseButton = page.getByRole('button', { name: 'Customise' });
    this.rejectAllButton = page.getByRole('button', { name: 'Reject All' });
    this.functionalCookiesCheckbox = page.getByRole('checkbox', {
      name: 'Enable Functional',
    });
    this.analyticsCookiesCheckbox = page.getByRole('checkbox', {
      name: 'Enable Analytics',
    });
    this.performanceCookiesCheckbox = page.getByRole('checkbox', {
      name: 'Enable Performance',
    });
    this.gameCanvas = page.locator('#react-unity-webgl-canvas-1');
  }

  async open(): Promise<void> {
    await this.page.goto('https://kickandboom.com/');
  }

  async acceptAllCookies(): Promise<void> {
    await this.acceptAllButton.click();
  }

  async openCookiePreferences(): Promise<void> {
    await this.customiseButton.click();
  }

  async rejectOptionalCookies(): Promise<void> {
    await this.rejectAllButton.click();
  }

  async openLanguageMenu(): Promise<void> {
    await this.languageButton.click();
  }

  async startGame(): Promise<void> {
    await this.mainCtaButtons.first().click();
  }
}
