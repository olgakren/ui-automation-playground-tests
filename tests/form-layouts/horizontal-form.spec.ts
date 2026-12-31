// spec: specs/form-layouts.md

import { expect, test } from '../../src/fixtures';

test.describe('Horizontal form', () => {
  test('A password is hidden at first and can be shown and hidden again', async ({
    formLayoutsPage,
  }) => {
    const { password } = formLayoutsPage.horizontalForm;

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
});
