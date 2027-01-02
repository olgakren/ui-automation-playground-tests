// spec: specs/form-layouts.md

import { expect, test } from '../../src/fixtures';

test.describe('Basic form', () => {
  test('Successful submit shows the submitted values', async ({ page, formLayoutsPage }) => {
    const form = formLayoutsPage.basicForm;
    const initialUrl = page.url();

    await form.email.fill('basic.user@example.com');
    await form.password.input.fill('Secret123!');
    await form.subscribe.click();
    await form.submit();

    await expect(form.resultTitle).toBeVisible();
    await expect(form.resultLines).toHaveText([
      'Email: basic.user@example.com',
      'Password: (hidden, 10 characters)',
      'Subscribe to newsletter: Yes',
    ]);
    await expect(form.email).toHaveValue('basic.user@example.com');
    await expect(form.password.input).toHaveValue('Secret123!');
    await expect(form.subscribe).toBeChecked();
    await expect(page).toHaveURL(initialUrl);
  });

  test('Email has a description', async ({ formLayoutsPage }) => {
    const form = formLayoutsPage.basicForm;

    await expect(form.email).toHaveAccessibleDescription('We will never share your email.');
  });

  test('An empty form is submitted and only this form shows a result', async ({
    formLayoutsPage,
  }) => {
    const form = formLayoutsPage.basicForm;

    await form.submit();

    await expect(form.resultLines).toHaveText([
      'Email: (empty)',
      'Password: (empty)',
      'Subscribe to newsletter: No',
    ]);
    // The page has one result and it is the one checked above, so the other five forms have none.
    await expect(formLayoutsPage.results).toHaveCount(1);
    await expect(form.submitButton).toBeFocused();
    await expect(form.email).not.toHaveAttribute('aria-invalid', 'true');
    await expect(form.password.input).not.toHaveAttribute('aria-invalid', 'true');
    await expect(form.subscribe).not.toHaveAttribute('aria-invalid', 'true');
  });

  test('A malformed email is accepted', async ({ formLayoutsPage }) => {
    const form = formLayoutsPage.basicForm;

    await form.email.fill('not-an-email');
    await form.submit();

    await expect(form.resultLines).toHaveText([
      'Email: not-an-email',
      'Password: (empty)',
      'Subscribe to newsletter: No',
    ]);
    await expect(form.email).not.toBeFocused();
    await expect(form.email).not.toHaveAttribute('aria-invalid', 'true');
  });

  test('Enter in Email submits only this form', async ({ page, formLayoutsPage }) => {
    const form = formLayoutsPage.basicForm;
    const initialUrl = page.url();

    await form.email.fill('test.user@example.com');
    // page.keyboard sends input to whatever has focus; locator methods would focus the field first.
    await page.keyboard.press('Enter');

    await expect(form.resultLines).toHaveText([
      'Email: test.user@example.com',
      'Password: (empty)',
      'Subscribe to newsletter: No',
    ]);
    await expect(formLayoutsPage.results).toHaveCount(1);
    await expect(form.email).toBeFocused();
    await expect(page).toHaveURL(initialUrl);
  });

  test('A shown result changes only after the next submit', async ({ formLayoutsPage }) => {
    const form = formLayoutsPage.basicForm;
    const firstLines = [
      'Email: first@example.com',
      'Password: (empty)',
      'Subscribe to newsletter: No',
    ];
    const secondLines = [
      'Email: second@example.com',
      'Password: (empty)',
      'Subscribe to newsletter: Yes',
    ];

    await form.email.fill('first@example.com');
    await form.submit();

    await expect(form.resultLines).toHaveText(firstLines);

    await form.email.fill('second@example.com');
    await form.subscribe.click();

    await expect(form.resultLines).toHaveText(firstLines);

    await form.submit();

    await expect(form.resultLines).toHaveText(secondLines);

    await form.submit();

    await expect(form.resultLines).toHaveText(secondLines);
    await expect(form.result).toHaveCount(1);
  });

  test('Tab and Shift+Tab follow the visual order', async ({ page, formLayoutsPage }) => {
    const form = formLayoutsPage.basicForm;

    await form.email.click();
    await expect(form.email).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(form.password.input).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(form.password.toggle).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(form.subscribe).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(form.submitButton).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(formLayoutsPage.blockForm.firstName).toBeFocused();

    await formLayoutsPage.open();
    await form.submitButton.focus();
    await expect(form.submitButton).toBeFocused();

    await page.keyboard.press('Shift+Tab');
    await expect(form.subscribe).toBeFocused();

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
    const form = formLayoutsPage.basicForm;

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
      'Subscribe to newsletter: Yes',
    ]);
    await expect(form.submitButton).toBeFocused();
  });

  test('Clicking a visible label focuses its field', async ({ formLayoutsPage }) => {
    const form = formLayoutsPage.basicForm;

    await form.label('Email').click();
    await expect(form.email).toBeFocused();

    await form.label('Password').click();
    await expect(form.password.input).toBeFocused();
  });

  test('The checkbox is unchecked at the start and is switched by its label and by Space', async ({
    page,
    formLayoutsPage,
  }) => {
    const form = formLayoutsPage.basicForm;
    const label = form.label('Subscribe to newsletter');

    await expect(form.subscribe).not.toBeChecked();

    await label.click();
    await expect(form.subscribe).toBeChecked();
    await label.click();
    await expect(form.subscribe).not.toBeChecked();

    await form.subscribe.focus();
    await page.keyboard.press('Space');
    await expect(form.subscribe).toBeChecked();
    await page.keyboard.press('Space');
    await expect(form.subscribe).not.toBeChecked();
    await expect(formLayoutsPage.results).toHaveCount(0);
  });

  test('A password is hidden at first and can be shown and hidden again', async ({
    formLayoutsPage,
  }) => {
    const { password } = formLayoutsPage.basicForm;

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
    const { password } = formLayoutsPage.basicForm;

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
    const form = formLayoutsPage.basicForm;

    await form.password.input.fill('Secret123!');
    await form.submit();

    await expect(form.resultLines).toHaveText([
      'Email: (empty)',
      'Password: (hidden, 10 characters)',
      'Subscribe to newsletter: No',
    ]);
    await expect(form.result).not.toContainText('Secret123!');
    await expect(form.password.input).toHaveAttribute('type', 'password');
  });

  test('The result never contains the password itself: shown with the toggle', async ({
    formLayoutsPage,
  }) => {
    const form = formLayoutsPage.basicForm;
    const lines = [
      'Email: (empty)',
      'Password: (hidden, 10 characters)',
      'Subscribe to newsletter: No',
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
      const form = formLayoutsPage.basicForm;

      await form.password.input.fill('a');
      await form.submit();

      await expect(form.resultLine('Password')).toHaveText('Password: (hidden, 1 character)');
    },
  );

  test.fail(
    'A password of spaces only is shown as empty',
    { annotation: { type: 'issue', description: 'BUG-02' } },
    async ({ formLayoutsPage }) => {
      const form = formLayoutsPage.basicForm;

      await form.password.input.fill('   ');
      await form.submit();

      await expect(form.resultLine('Password')).toHaveText('Password: (empty)');
    },
  );
});
