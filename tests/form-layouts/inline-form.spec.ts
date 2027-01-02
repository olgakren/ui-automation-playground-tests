// spec: specs/form-layouts.md

import { expect, test } from '../../src/fixtures';

test.describe('Inline form', () => {
  test('Successful submit shows the submitted values', async ({ page, formLayoutsPage }) => {
    const form = formLayoutsPage.inlineForm;
    const initialUrl = page.url();

    await form.fullName.fill('Test User');
    await form.email.fill('test.user@example.com');
    await form.rememberMe.click();
    await form.submit();

    await expect(form.resultTitle).toBeVisible();
    await expect(form.resultLines).toHaveText([
      'Full name: Test User',
      'Email: test.user@example.com',
      'Remember me: Yes',
    ]);
    await expect(form.fullName).toHaveValue('Test User');
    await expect(form.email).toHaveValue('test.user@example.com');
    await expect(form.rememberMe).toBeChecked();
    await expect(page).toHaveURL(initialUrl);
  });

  test('Spaces-only name is shown as empty, spaces around the email are removed', async ({
    formLayoutsPage,
  }) => {
    const form = formLayoutsPage.inlineForm;

    await form.fullName.fill('   ');
    await form.email.fill('  test.user@example.com  ');
    await form.submit();

    // A string would normalize the spaces around the email, a regular expression does not.
    await expect(form.resultLines).toHaveText([
      'Full name: (empty)',
      /^Email: test\.user@example\.com$/,
      'Remember me: No',
    ]);
    await expect(form.fullName).toHaveValue('   ');
    await expect(form.email).toHaveValue('test.user@example.com');
  });

  test('An empty form is submitted and only this form shows a result', async ({
    formLayoutsPage,
  }) => {
    const form = formLayoutsPage.inlineForm;

    await form.submit();

    await expect(form.resultLines).toHaveText([
      'Full name: (empty)',
      'Email: (empty)',
      'Remember me: No',
    ]);
    // The page has one result and it is the one checked above, so the other five forms have none.
    await expect(formLayoutsPage.results).toHaveCount(1);
    await expect(form.submitButton).toBeFocused();
    await expect(form.fullName).not.toHaveAttribute('aria-invalid', 'true');
    await expect(form.email).not.toHaveAttribute('aria-invalid', 'true');
    await expect(form.rememberMe).not.toHaveAttribute('aria-invalid', 'true');
  });

  test('A malformed email is accepted', async ({ formLayoutsPage }) => {
    const form = formLayoutsPage.inlineForm;

    await form.email.fill('not-an-email');
    await form.submit();

    await expect(form.resultLines).toHaveText([
      'Full name: (empty)',
      'Email: not-an-email',
      'Remember me: No',
    ]);
    await expect(form.email).not.toBeFocused();
    await expect(form.email).not.toHaveAttribute('aria-invalid', 'true');
  });

  test('Enter submits only this form: Full name', async ({ page, formLayoutsPage }) => {
    const form = formLayoutsPage.inlineForm;
    const initialUrl = page.url();

    await form.fullName.fill('Test User');
    // page.keyboard sends input to whatever has focus; locator methods would focus the field first.
    await page.keyboard.press('Enter');

    await expect(form.resultLines).toHaveText([
      'Full name: Test User',
      'Email: (empty)',
      'Remember me: No',
    ]);
    await expect(formLayoutsPage.results).toHaveCount(1);
    await expect(form.fullName).toBeFocused();
    await expect(page).toHaveURL(initialUrl);
  });

  test('Enter submits only this form: checkbox "Remember me"', async ({
    page,
    formLayoutsPage,
  }) => {
    const form = formLayoutsPage.inlineForm;
    const initialUrl = page.url();

    await form.rememberMe.click();
    await page.keyboard.press('Enter');

    await expect(form.resultLines).toHaveText([
      'Full name: (empty)',
      'Email: (empty)',
      'Remember me: Yes',
    ]);
    await expect(formLayoutsPage.results).toHaveCount(1);
    await expect(form.rememberMe).toBeFocused();
    await expect(form.rememberMe).toBeChecked();
    await expect(page).toHaveURL(initialUrl);
  });

  test('A shown result changes only after the next submit', async ({ formLayoutsPage }) => {
    const form = formLayoutsPage.inlineForm;
    const firstLines = ['Full name: First User', 'Email: (empty)', 'Remember me: No'];
    const secondLines = ['Full name: Second User', 'Email: (empty)', 'Remember me: Yes'];

    await form.fullName.fill('First User');
    await form.submit();

    await expect(form.resultLines).toHaveText(firstLines);

    await form.fullName.fill('Second User');
    await form.rememberMe.click();

    await expect(form.resultLines).toHaveText(firstLines);

    await form.submit();

    await expect(form.resultLines).toHaveText(secondLines);

    await form.submit();

    await expect(form.resultLines).toHaveText(secondLines);
    await expect(form.result).toHaveCount(1);
  });

  test('Tab and Shift+Tab follow the visual order', async ({ page, formLayoutsPage }) => {
    const form = formLayoutsPage.inlineForm;

    await form.fullName.click();
    await expect(form.fullName).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(form.email).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(form.rememberMe).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(form.submitButton).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(formLayoutsPage.gridForm.email).toBeFocused();

    await formLayoutsPage.open();
    await form.submitButton.focus();
    await expect(form.submitButton).toBeFocused();

    await page.keyboard.press('Shift+Tab');
    await expect(form.rememberMe).toBeFocused();

    await page.keyboard.press('Shift+Tab');
    await expect(form.email).toBeFocused();

    await page.keyboard.press('Shift+Tab');
    await expect(form.fullName).toBeFocused();
  });

  test('The form can be filled and submitted with the keyboard only', async ({
    page,
    formLayoutsPage,
  }) => {
    const form = formLayoutsPage.inlineForm;

    await form.fullName.click();
    await page.keyboard.type('Test User');
    await page.keyboard.press('Tab');
    await page.keyboard.type('test.user@example.com');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Space');
    await page.keyboard.press('Tab');

    await expect(form.submitButton).toBeFocused();
    await expect(formLayoutsPage.results).toHaveCount(0);

    await page.keyboard.press('Space');

    await expect(form.resultLines).toHaveText([
      'Full name: Test User',
      'Email: test.user@example.com',
      'Remember me: Yes',
    ]);
    await expect(form.submitButton).toBeFocused();
  });

  test('The checkbox is unchecked at the start and is switched by its label and by Space', async ({
    page,
    formLayoutsPage,
  }) => {
    const form = formLayoutsPage.inlineForm;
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
});
