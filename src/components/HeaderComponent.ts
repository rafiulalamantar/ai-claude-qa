import type { Locator } from '@playwright/test';
import { BaseComponent } from './BaseComponent';

/** Top navigation bar shown to logged-in users. */
export class HeaderComponent extends BaseComponent {
  readonly homeButton: Locator;
  readonly ordersButton: Locator;
  readonly cartButton: Locator;
  readonly signOutButton: Locator;

  constructor(root: Locator) {
    super(root);
    this.homeButton = root.getByRole('button', { name: 'HOME' });
    this.ordersButton = root.getByRole('button', { name: 'ORDERS' });
    this.cartButton = root.getByRole('button', { name: /^Cart/ });
    this.signOutButton = root.getByRole('button', { name: 'Sign Out' });
  }

  async signOut(): Promise<void> {
    await this.signOutButton.click();
  }
}
