// spec: specs/form-layouts.md

import { expect, test } from '../../src/fixtures';

test.describe('Horizontal form', () => {
  test('Successful submit shows the submitted values', async ({ page, formLayoutsPage }) => {
    const form = formLayoutsPage.horizontalForm;
    const initialUrl = page.url();

    await form.email.fill('horizontal.user@example.com');
    await form.password.input.fill('Secret123!');
    await form.rememberMe.click();
    await form.submit();

    await expect(form.resultTitle).toBeVisible();
    await expect(form.resultLines).toHaveText([
      'Email: horizontal.user@example.com',
      'Password: (hidden, 10 characters)',
      'Remember me: Yes',
    ]);
    await expect(form.email).toHaveValue('horizontal.user@example.com');
    await expect(form.password.input).toHaveValue('Secret123!');
    await expect(form.rememberMe).toBeChecked();
    await expect(page).toHaveURL(initialUrl);
  });

  test('An empty form is submitted and only this form shows a result', async ({
    formLayoutsPage,
  }) => {
    const form = formLayoutsPage.horizontalForm;

    await form.submit();

    await expect(form.resultLines).toHaveText([
      'Email: (empty)',
      'Password: (empty)',
      'Remember me: No',
    ]);
    // The page has one result and it is the one checked above, so the other five forms have none.
    await expect(formLayoutsPage.results).toHaveCount(1);
    await expect(form.submitButton).toBeFocused();
    await expect(form.email).not.toHaveAttribute('aria-invalid', 'true');
    await expect(form.password.input).not.toHaveAttribute('aria-invalid', 'true');
    await expect(form.rememberMe).not.toHaveAttribute('aria-invalid', 'true');
  });

  test('A malformed email is accepted', async ({ formLayoutsPage }) => {
    const form = formLayoutsPage.horizontalForm;

    await form.email.fill('not-an-email');
    await form.submit();

    await expect(form.resultLines).toHaveText([
      'Email: not-an-email',
      'Password: (empty)',
      'Remember me: No',
    ]);
    await expect(form.email).not.toBeFocused();
    await expect(form.email).not.toHaveAttribute('aria-invalid', 'true');
  });

  test('Enter in Email submits only this form', async ({ page, formLayoutsPage }) => {
    const form = formLayoutsPage.horizontalForm;
    const initialUrl = page.url();

    await form.email.fill('test.user@example.com');
    // page.keyboard sends input to whatever has focus; locator methods would focus the field first.
    await page.keyboard.press('Enter');

    await expect(form.resultLines).toHaveText([
      'Email: test.user@example.com',
      'Password: (empty)',
      'Remember me: No',
    ]);
    await expect(formLayoutsPage.results).toHaveCount(1);
    await expect(form.email).toBeFocused();
    await expect(page).toHaveURL(initialUrl);
  });

  test('A shown result changes only after the next submit', async ({ formLayoutsPage }) => {
    const form = formLayoutsPage.horizontalForm;
    const firstLines = ['Email: first@example.com', 'Password: (empty)', 'Remember me: No'];
    const secondLines = ['Email: second@example.com', 'Password: (empty)', 'Remember me: Yes'];

    await form.email.fill('first@example.com');
    await form.submit();

    await expect(form.resultLines).toHaveText(firstLines);

    await form.email.fill('second@example.com');
    await form.rememberMe.click();

    await expect(form.resultLines).toHaveText(firstLines);

    await form.submit();

    await expect(form.resultLines).toHaveText(secondLines);

    await form.submit();

    await expect(form.resultLines).toHaveText(secondLines);
    await expect(form.result).toHaveCount(1);
  });

  test('Tab and Shift+Tab follow the visual order', async ({ page, formLayoutsPage }) => {
    const form = formLayoutsPage.horizontalForm;

    await form.email.click();
    await expect(form.email).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(form.password.input).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(form.password.toggle).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(form.rememberMe).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(form.submitButton).toBeFocused();

    // This is the last form on the page, so focus only has to leave it.
    await page.keyboard.press('Tab');
    await expect(form.email).not.toBeFocused();
    await expect(form.password.input).not.toBeFocused();
    await expect(form.password.toggle).not.toBeFocused();
    await expect(form.rememberMe).not.toBeFocused();
    await expect(form.submitButton).not.toBeFocused();

    await formLayoutsPage.open();
    await form.submitButton.focus();
    await expect(form.submitButton).toBeFocused();

    await page.keyboard.press('Shift+Tab');
    await expect(form.rememberMe).toBeFocused();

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
    const form = formLayoutsPage.horizontalForm;

    await form.email.click();
    await page.keyboard.type('test.user@example.com');
    await page.keyboard.press('Tab');
    await page.keyboard.type('Secret123!');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Space');
    await page.keyboard.press('Tab');

    await expect(form.submitButton).toBeFocused();
    await expect(formLayoutsPage.results).toHaveCount(0);

    await page.keyboard.press('Enter');

    await expect(form.resultLines).toHaveText([
      'Email: test.user@example.com',
      'Password: (hidden, 10 characters)',
      'Remember me: Yes',
    ]);
    await expect(form.submitButton).toBeFocused();
  });

  test('Clicking a visible label focuses its field', async ({ formLayoutsPage }) => {
    const form = formLayoutsPage.horizontalForm;

    await form.label('Email').click();
    await expect(form.email).toBeFocused();

    await form.label('Password').click();
    await expect(form.password.input).toBeFocused();
  });

  test('The checkbox is unchecked at the start and is switched by its label and by Space', async ({
    page,
    formLayoutsPage,
  }) => {
    const form = formLayoutsPage.horizontalForm;
    const label = form.label('Remember me');

    await expect(form.rememberMe).not.toBeChecked();

    await label.click();
    await expect(form.rememberMe).toBeChecked();
    await label.click();
    await expect(form.rememberMe).not.toBeChecked();

    await form.rememberMe.focus();
    await page.keyboard.press('Space');
    await expect(form.rememberMe).toBeChecked();
    await page.keyboard.press('Space');
    await expect(form.rememberMe).not.toBeChecked();
    await expect(formLayoutsPage.results).toHaveCount(0);
  });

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

  test('The password toggle works from the keyboard and does not submit the form', async ({
    page,
    formLayoutsPage,
  }) => {
    const { password } = formLayoutsPage.horizontalForm;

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
    const form = formLayoutsPage.horizontalForm;

    await form.password.input.fill('Secret123!');
    await form.submit();

    await expect(form.resultLines).toHaveText([
      'Email: (empty)',
      'Password: (hidden, 10 characters)',
      'Remember me: No',
    ]);
    await expect(form.result).not.toContainText('Secret123!');
    await expect(form.password.input).toHaveAttribute('type', 'password');
  });

  test('The result never contains the password itself: shown with the toggle', async ({
    formLayoutsPage,
  }) => {
    const form = formLayoutsPage.horizontalForm;
    const lines = ['Email: (empty)', 'Password: (hidden, 10 characters)', 'Remember me: No'];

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
      const form = formLayoutsPage.horizontalForm;

      await form.password.input.fill('a');
      await form.submit();

      await expect(form.resultLine('Password')).toHaveText('Password: (hidden, 1 character)');
    },
  );

  test.fail(
    'A password of spaces only is shown as empty',
    { annotation: { type: 'issue', description: 'BUG-02' } },
    async ({ formLayoutsPage }) => {
      const form = formLayoutsPage.horizontalForm;

      await form.password.input.fill('   ');
      await form.submit();

      await expect(form.resultLine('Password')).toHaveText('Password: (empty)');
    },
  );
});
