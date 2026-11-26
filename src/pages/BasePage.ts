import { expect, type Locator, type Page } from '@playwright/test';

type LoadState = 'load' | 'domcontentloaded' | 'networkidle';

export abstract class BasePage {
  /** Path relative to baseURL, e.g. '/login'. Subclasses set this for open(). */
  protected abstract readonly path: string;

  constructor(protected readonly page: Page) {}

  /**
   * Toast/notification elements. ShopSphere renders each toast as role=alert;
   * role=status is not used because the loading spinner carries it.
   * Override in a subclass if an app renders toasts differently.
   */
  protected get toasts(): Locator {
    return this.page.getByRole('alert');
  }

  /** Inline form validation message, matched by its exact text (e.g. '*Email is required'). */
  fieldError(text: string): Locator {
    return this.page.getByText(text, { exact: true });
  }

  /** Navigate to a path relative to baseURL and wait for the page to load. */
  async goto(path: string, waitUntil: LoadState = 'load'): Promise<void> {
    await this.page.goto(path, { waitUntil });
  }

  /** Navigate to this page's own path. */
  async open(): Promise<void> {
    await this.goto(this.path);
  }

  async waitForPageLoad(state: LoadState = 'load'): Promise<void> {
    await this.page.waitForLoadState(state);
  }

  /** Wait for a toast to appear, optionally matching text. Returns it for further assertions. */
  async waitForToast(text?: string | RegExp, timeout?: number): Promise<Locator> {
    const toast = (text ? this.toasts.filter({ hasText: text }) : this.toasts).first();
    await expect(toast).toBeVisible({ timeout });
    return toast;
  }

  /** Wait until no toast (optionally matching text) is visible. */
  async waitForToastToDisappear(text?: string | RegExp, timeout?: number): Promise<void> {
    const toasts = text ? this.toasts.filter({ hasText: text }) : this.toasts;
    await expect(toasts).toHaveCount(0, { timeout });
  }
}
