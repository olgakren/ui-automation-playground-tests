// spec: specs/form-layouts.md

import { expect, test } from '../../src/fixtures';

const forms = [
  { name: 'Using the Grid', key: 'gridForm' },
  { name: 'Basic form', key: 'basicForm' },
  { name: 'Horizontal form', key: 'horizontalForm' },
] as const;

test.describe('Passwords', () => {
  for (const { name, key } of forms) {
    test(`A password is hidden at first and can be shown and hidden again: ${name}`, async ({
      formLayoutsPage,
    }) => {
      const { password } = formLayoutsPage[key];

      await password.input.fill('Secret123!');
      await expect(password.input).toHaveAttribute('type', 'password');
      await expect(password.toggle).toHaveAttribute('aria-pressed', 'false');

      await password.toggleVisibility();
      await expect(password.input).toHaveAttribute('type', 'text');
      await expect(password.toggle).toHaveAttribute('aria-pressed', 'true');
      await expect(password.input).toHaveValue('Secret123!');

      await password.toggleVisibility();
      await expect(password.input).toHaveAttribute('type', 'password');
      await expect(password.toggle).toHaveAttribute('aria-pressed', 'false');
      await expect(password.input).toHaveValue('Secret123!');
    });
  }
});
