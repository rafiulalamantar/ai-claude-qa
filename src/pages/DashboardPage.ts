import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { HeaderComponent } from '../components/HeaderComponent';

/** ShopSphere product dashboard (landing page after login). */
export class DashboardPage extends BasePage {
  protected readonly path = '/client/dashboard/dash';

  readonly header: HeaderComponent;
  readonly searchInput: Locator;

  constructor(page: Page) {
    super(page);
    this.header = new HeaderComponent(page.getByRole('navigation').first());
    this.searchInput = page.getByRole('textbox', { name: 'Search products' });
  }
}
