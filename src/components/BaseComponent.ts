import type { Locator, Page } from '@playwright/test';

/**
 * Base for reusable UI parts (header, modal, table…).
 * Child locators are scoped to `root` so a component works wherever it appears.
 */
export abstract class BaseComponent {
  protected readonly page: Page;

  constructor(protected readonly root: Locator) {
    this.page = root.page();
  }
}
