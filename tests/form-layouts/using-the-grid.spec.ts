// spec: specs/form-layouts.md

import { expect, test } from '../../src/fixtures';

test.describe('Using the Grid', () => {
  test('Successful submit shows the submitted values', async ({ page, formLayoutsPage }) => {
    const form = formLayoutsPage.gridForm;
    const initialUrl = page.url();

    await form.email.fill('grid.user@example.com');
    await form.password.input.fill('Secret123!');
    await form.express.click();
    await form.submit();

    await expect(form.resultTitle).toBeVisible();
    await expect(form.resultLines).toHaveText([
      'Email: grid.user@example.com',
      'Password: (hidden, 10 characters)',
      'Delivery speed: Express',
    ]);
    await expect(form.email).toHaveValue('grid.user@example.com');
    await expect(form.password.input).toHaveValue('Secret123!');
    await expect(form.express).toBeChecked();
    await expect(page).toHaveURL(initialUrl);
  });

  test('Standard is selected at the start and Overnight cannot be chosen', async ({
    formLayoutsPage,
  }) => {
    const form = formLayoutsPage.gridForm;

    await expect(form.standard).toBeChecked();
    await expect(form.express).not.toBeChecked();
    await expect(form.overnight).not.toBeChecked();
    await expect(form.overnight).toBeDisabled();
    await expect(form.deliverySpeed).toHaveAccessibleDescription(
      'Overnight delivery is currently unavailable.',
    );

    // eslint-disable-next-line playwright/no-force-option -- disabled control: a normal click would wait for it to become enabled
    await form.label('Overnight').click({ force: true });
    // eslint-disable-next-line playwright/no-force-option -- disabled control: a normal click would wait for it to become enabled
    await form.overnight.click({ force: true });

    await expect(form.standard).toBeChecked();
    await expect(form.overnight).not.toBeChecked();

    await form.submit();

    await expect(form.resultLine('Delivery speed')).toHaveText('Delivery speed: Standard');
  });

  test('Arrow keys move the selection and skip Overnight', async ({ page, formLayoutsPage }) => {
    const form = formLayoutsPage.gridForm;

    await form.email.click();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');

    await expect(form.standard).toBeFocused();
    await expect(form.standard).toBeChecked();

    await page.keyboard.press('ArrowRight');
    await expect(form.express).toBeFocused();
    await expect(form.express).toBeChecked();
    await expect(form.overnight).not.toBeChecked();

    await page.keyboard.press('ArrowRight');
    await expect(form.standard).toBeFocused();
    await expect(form.standard).toBeChecked();
    await expect(form.overnight).not.toBeChecked();

    await page.keyboard.press('ArrowLeft');
    await expect(form.express).toBeFocused();
    await expect(form.express).toBeChecked();
    await expect(form.overnight).not.toBeChecked();

    await page.keyboard.press('ArrowLeft');
    await expect(form.standard).toBeFocused();
    await expect(form.standard).toBeChecked();
    await expect(form.overnight).not.toBeChecked();

    await page.keyboard.press('ArrowDown');
    await expect(form.express).toBeFocused();
    await expect(form.express).toBeChecked();
    await expect(form.overnight).not.toBeChecked();

    await page.keyboard.press('ArrowDown');
    await expect(form.standard).toBeFocused();
    await expect(form.standard).toBeChecked();
    await expect(form.overnight).not.toBeChecked();

    await page.keyboard.press('ArrowUp');
    await expect(form.express).toBeFocused();
    await expect(form.express).toBeChecked();
    await expect(form.overnight).not.toBeChecked();

    await page.keyboard.press('ArrowUp');
    await expect(form.standard).toBeFocused();
    await expect(form.standard).toBeChecked();
    await expect(form.overnight).not.toBeChecked();

    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Tab');

    await expect(form.express).toBeChecked();
    await expect(form.submitButton).toBeFocused();

    await page.keyboard.press('Shift+Tab');

    await expect(form.express).toBeFocused();
    await expect(form.express).toBeChecked();
  });

  test('Clicking a radio label selects the radio', async ({ formLayoutsPage }) => {
    const form = formLayoutsPage.gridForm;

    await form.label('Express').click();

    await expect(form.express).toBeChecked();
    await expect(form.standard).not.toBeChecked();
  });

  test('An empty form is submitted and only this form shows a result', async ({
    formLayoutsPage,
  }) => {
    const form = formLayoutsPage.gridForm;

    await form.submit();

    await expect(form.resultLines).toHaveText([
      'Email: (empty)',
      'Password: (empty)',
      'Delivery speed: Standard',
    ]);
    // The page has one result and it is the one checked above, so the other five forms have none.
    await expect(formLayoutsPage.results).toHaveCount(1);
    await expect(form.submitButton).toBeFocused();
    await expect(form.email).not.toHaveAttribute('aria-invalid', 'true');
    await expect(form.password.input).not.toHaveAttribute('aria-invalid', 'true');
    await expect(form.deliverySpeed).not.toHaveAttribute('aria-invalid', 'true');
    await expect(form.standard).not.toHaveAttribute('aria-invalid', 'true');
    await expect(form.express).not.toHaveAttribute('aria-invalid', 'true');
    await expect(form.overnight).not.toHaveAttribute('aria-invalid', 'true');
  });

  test('A malformed email is accepted', async ({ formLayoutsPage }) => {
    const form = formLayoutsPage.gridForm;

    await form.email.fill('not-an-email');
    await form.submit();

    await expect(form.resultLines).toHaveText([
      'Email: not-an-email',
      'Password: (empty)',
      'Delivery speed: Standard',
    ]);
    await expect(form.email).not.toBeFocused();
    await expect(form.email).not.toHaveAttribute('aria-invalid', 'true');
  });

  test('Enter submits only this form: Password', async ({ page, formLayoutsPage }) => {
    const form = formLayoutsPage.gridForm;
    const initialUrl = page.url();

    await form.password.input.fill('Secret123!');
    // page.keyboard sends input to whatever has focus; locator methods would focus the field first.
    await page.keyboard.press('Enter');

    await expect(form.resultLines).toHaveText([
      'Email: (empty)',
      'Password: (hidden, 10 characters)',
      'Delivery speed: Standard',
    ]);
    await expect(formLayoutsPage.results).toHaveCount(1);
    await expect(form.password.input).toBeFocused();
    await expect(page).toHaveURL(initialUrl);
  });

  test('Enter submits only this form: radio "Express"', async ({ page, formLayoutsPage }) => {
    const form = formLayoutsPage.gridForm;
    const initialUrl = page.url();

    await form.express.click();
    await page.keyboard.press('Enter');

    await expect(form.resultLines).toHaveText([
      'Email: (empty)',
      'Password: (empty)',
      'Delivery speed: Express',
    ]);
    await expect(formLayoutsPage.results).toHaveCount(1);
    await expect(form.express).toBeFocused();
    await expect(form.express).toBeChecked();
    await expect(page).toHaveURL(initialUrl);
  });

  test('A shown result changes only after the next submit', async ({ formLayoutsPage }) => {
    const form = formLayoutsPage.gridForm;
    const firstLines = [
      'Email: first@example.com',
      'Password: (empty)',
      'Delivery speed: Standard',
    ];
    const secondLines = [
      'Email: second@example.com',
      'Password: (empty)',
      'Delivery speed: Express',
    ];

    await form.email.fill('first@example.com');
    await form.submit();

    await expect(form.resultLines).toHaveText(firstLines);

    await form.email.fill('second@example.com');
    await form.express.click();

    await expect(form.resultLines).toHaveText(firstLines);

    await form.submit();

    await expect(form.resultLines).toHaveText(secondLines);

    await form.submit();

    await expect(form.resultLines).toHaveText(secondLines);
    await expect(form.result).toHaveCount(1);
  });

  test('Tab and Shift+Tab follow the visual order', async ({ page, formLayoutsPage }) => {
    const form = formLayoutsPage.gridForm;

    await form.email.click();
    await expect(form.email).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(form.password.input).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(form.password.toggle).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(form.standard).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(form.submitButton).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(formLayoutsPage.noLabelsForm.recipient).toBeFocused();

    await formLayoutsPage.open();
    await form.submitButton.focus();
    await expect(form.submitButton).toBeFocused();

    await page.keyboard.press('Shift+Tab');
    await expect(form.standard).toBeFocused();

    await page.keyboard.press('Shift+Tab');
    await expect(form.password.toggle).toBeFocused();

    await page.keyboard.press('Shift+Tab');
    await expect(form.password.input).toBeFocused();

    await page.keyboard.press('Shift+Tab');
    await expect(form.email).toBeFocused();
  });

  test('The form can be filled and submitted with the keyboard only', async ({
    page,
    formLayoutsPage,
  }) => {
    const form = formLayoutsPage.gridForm;

    await form.email.click();
    await page.keyboard.type('test.user@example.com');
    await page.keyboard.press('Tab');
    await page.keyboard.type('Secret123!');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Tab');

    await expect(form.submitButton).toBeFocused();
    await expect(formLayoutsPage.results).toHaveCount(0);

    await page.keyboard.press('Space');

    await expect(form.resultLines).toHaveText([
      'Email: test.user@example.com',
      'Password: (hidden, 10 characters)',
      'Delivery speed: Express',
    ]);
    await expect(form.submitButton).toBeFocused();
  });

  test('Clicking a visible label focuses its field', async ({ formLayoutsPage }) => {
    const form = formLayoutsPage.gridForm;

    await form.label('Email').click();
    await expect(form.email).toBeFocused();

    await form.label('Password').click();
    await expect(form.password.input).toBeFocused();
  });

  test('A password is hidden at first and can be shown and hidden again', async ({
    formLayoutsPage,
  }) => {
    const { password } = formLayoutsPage.gridForm;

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

  test('The password toggle works from the keyboard and does not submit the form', async ({
    page,
    formLayoutsPage,
  }) => {
    const { password } = formLayoutsPage.gridForm;

    await password.input.click();
    await page.keyboard.type('Secret123!');
    await page.keyboard.press('Tab');

    await expect(password.toggle).toBeFocused();

    await page.keyboard.press('Space');
    await expect(password.input).toHaveAttribute('type', 'text');
    await expect(password.toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(password.input).toHaveValue('Secret123!');
    await expect(password.toggle).toBeFocused();
    await expect(formLayoutsPage.results).toHaveCount(0);

    await page.keyboard.press('Space');
    await expect(password.input).toHaveAttribute('type', 'password');
    await expect(password.toggle).toHaveAttribute('aria-pressed', 'false');
    await expect(password.input).toHaveValue('Secret123!');
    await expect(password.toggle).toBeFocused();
    await expect(formLayoutsPage.results).toHaveCount(0);

    await page.keyboard.press('Enter');
    await expect(password.input).toHaveAttribute('type', 'text');
    await expect(password.toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(password.input).toHaveValue('Secret123!');
    await expect(password.toggle).toBeFocused();
    await expect(formLayoutsPage.results).toHaveCount(0);

    await page.keyboard.press('Enter');
    await expect(password.input).toHaveAttribute('type', 'password');
    await expect(password.toggle).toHaveAttribute('aria-pressed', 'false');
    await expect(password.input).toHaveValue('Secret123!');
    await expect(password.toggle).toBeFocused();
    await expect(formLayoutsPage.results).toHaveCount(0);
  });

  test('The result never contains the password itself: hidden', async ({ formLayoutsPage }) => {
    const form = formLayoutsPage.gridForm;

    await form.password.input.fill('Secret123!');
    await form.submit();

    await expect(form.resultLines).toHaveText([
      'Email: (empty)',
      'Password: (hidden, 10 characters)',
      'Delivery speed: Standard',
    ]);
    await expect(form.result).not.toContainText('Secret123!');
    await expect(form.password.input).toHaveAttribute('type', 'password');
  });

  test('The result never contains the password itself: shown with the toggle', async ({
    formLayoutsPage,
  }) => {
    const form = formLayoutsPage.gridForm;
    const lines = [
      'Email: (empty)',
      'Password: (hidden, 10 characters)',
      'Delivery speed: Standard',
    ];

    await form.password.input.fill('Secret123!');
    await form.password.toggleVisibility();
    await form.submit();

    await expect(form.resultLines).toHaveText(lines);
    await expect(form.result).not.toContainText('Secret123!');
    await expect(form.password.input).toHaveAttribute('type', 'text');

    await form.password.toggleVisibility();

    await expect(form.password.input).toHaveAttribute('type', 'password');
    await expect(form.resultLines).toHaveText(lines);
  });

  test.fail(
    'A one-character password is described in the singular',
    { annotation: { type: 'issue', description: 'BUG-01' } },
    async ({ formLayoutsPage }) => {
      const form = formLayoutsPage.gridForm;

      await form.password.input.fill('a');
      await form.submit();

      await expect(form.resultLine('Password')).toHaveText('Password: (hidden, 1 character)');
    },
  );

  test.fail(
    'A password of spaces only is shown as empty',
    { annotation: { type: 'issue', description: 'BUG-02' } },
    async ({ formLayoutsPage }) => {
      const form = formLayoutsPage.gridForm;

      await form.password.input.fill('   ');
      await form.submit();

      await expect(form.resultLine('Password')).toHaveText('Password: (empty)');
    },
  );
});
