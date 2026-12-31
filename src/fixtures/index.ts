import { test as base } from '@playwright/test';
import { FormLayoutsPage } from '../pages/FormLayoutsPage';

interface Fixtures {
  /** Form Layouts page, already open. */
  formLayoutsPage: FormLayoutsPage;
}

export const test = base.extend<Fixtures>({
  formLayoutsPage: async ({ page }, use) => {
    const formLayoutsPage = new FormLayoutsPage(page);
    await formLayoutsPage.open();
    await use(formLayoutsPage);
  },
});

export { expect } from '@playwright/test';
