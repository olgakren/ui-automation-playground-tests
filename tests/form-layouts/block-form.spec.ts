// spec: specs/form-layouts.md

import { expect, test } from '../../src/fixtures';

test.describe('Block form', () => {
  test('Successful submit shows the submitted values', async ({ page, formLayoutsPage }) => {
    const form = formLayoutsPage.blockForm;
    const initialUrl = page.url();

    await form.firstName.fill('Test');
    await form.lastName.fill('User');
    await form.email.fill('block.user@example.com');
    await form.website.fill('https://example.com');
    await form.submit();

    await expect(form.resultTitle).toBeVisible();
    await expect(form.resultLines).toHaveText([
      'First name: Test',
      'Last name: User',
      'Email: block.user@example.com',
      'Website: https://example.com',
    ]);
    await expect(form.firstName).toHaveValue('Test');
    await expect(form.lastName).toHaveValue('User');
    await expect(form.email).toHaveValue('block.user@example.com');
    await expect(form.website).toHaveValue('https://example.com');
    await expect(page).toHaveURL(initialUrl);
  });

  test('An empty form is submitted and only this form shows a result', async ({
    formLayoutsPage,
  }) => {
    const form = formLayoutsPage.blockForm;

    await form.submit();

    await expect(form.resultLines).toHaveText([
      'First name: (empty)',
      'Last name: (empty)',
      'Email: (empty)',
      'Website: (empty)',
    ]);
    // The page has one result and it is the one checked above, so the other five forms have none.
    await expect(formLayoutsPage.results).toHaveCount(1);
    await expect(form.submitButton).toBeFocused();
    await expect(form.firstName).not.toHaveAttribute('aria-invalid', 'true');
    await expect(form.lastName).not.toHaveAttribute('aria-invalid', 'true');
    await expect(form.email).not.toHaveAttribute('aria-invalid', 'true');
    await expect(form.website).not.toHaveAttribute('aria-invalid', 'true');
  });

  const malformedValues = [
    {
      name: 'Email',
      field: 'email',
      value: 'not-an-email',
      lines: [
        'First name: (empty)',
        'Last name: (empty)',
        'Email: not-an-email',
        'Website: (empty)',
      ],
    },
    {
      name: 'Website',
      field: 'website',
      value: 'not a url',
      lines: ['First name: (empty)', 'Last name: (empty)', 'Email: (empty)', 'Website: not a url'],
    },
    {
      name: 'Website',
      field: 'website',
      value: 'example.com',
      lines: [
        'First name: (empty)',
        'Last name: (empty)',
        'Email: (empty)',
        'Website: example.com',
      ],
    },
  ] as const;

  for (const { name, field, value, lines } of malformedValues) {
    test(`Malformed values are accepted: ${name} "${value}"`, async ({ formLayoutsPage }) => {
      const form = formLayoutsPage.blockForm;

      await form[field].fill(value);
      await form.submit();

      await expect(form.resultLines).toHaveText(lines);
      await expect(form[field]).not.toBeFocused();
      await expect(form[field]).not.toHaveAttribute('aria-invalid', 'true');
    });
  }

  test('Enter in Website submits only this form', async ({ page, formLayoutsPage }) => {
    const form = formLayoutsPage.blockForm;
    const initialUrl = page.url();

    await form.website.fill('https://example.com');
    // page.keyboard sends input to whatever has focus; locator methods would focus the field first.
    await page.keyboard.press('Enter');

    await expect(form.resultLines).toHaveText([
      'First name: (empty)',
      'Last name: (empty)',
      'Email: (empty)',
      'Website: https://example.com',
    ]);
    await expect(formLayoutsPage.results).toHaveCount(1);
    await expect(form.website).toBeFocused();
    await expect(page).toHaveURL(initialUrl);
  });

  test('A shown result changes only after the next submit', async ({ formLayoutsPage }) => {
    const form = formLayoutsPage.blockForm;
    const firstLines = [
      'First name: (empty)',
      'Last name: (empty)',
      'Email: (empty)',
      'Website: https://first.example.com',
    ];
    const secondLines = [
      'First name: (empty)',
      'Last name: (empty)',
      'Email: (empty)',
      'Website: https://second.example.com',
    ];

    await form.website.fill('https://first.example.com');
    await form.submit();

    await expect(form.resultLines).toHaveText(firstLines);

    await form.website.fill('https://second.example.com');

    await expect(form.resultLines).toHaveText(firstLines);

    await form.submit();

    await expect(form.resultLines).toHaveText(secondLines);

    await form.submit();

    await expect(form.resultLines).toHaveText(secondLines);
    await expect(form.result).toHaveCount(1);
  });

  test('Tab and Shift+Tab follow the visual order', async ({ page, formLayoutsPage }) => {
    const form = formLayoutsPage.blockForm;

    await form.firstName.click();
    await expect(form.firstName).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(form.lastName).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(form.email).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(form.website).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(form.submitButton).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(formLayoutsPage.horizontalForm.email).toBeFocused();

    await formLayoutsPage.open();
    await form.submitButton.focus();
    await expect(form.submitButton).toBeFocused();

    await page.keyboard.press('Shift+Tab');
    await expect(form.website).toBeFocused();

    await page.keyboard.press('Shift+Tab');
    await expect(form.email).toBeFocused();

    await page.keyboard.press('Shift+Tab');
    await expect(form.lastName).toBeFocused();

    await page.keyboard.press('Shift+Tab');
    await expect(form.firstName).toBeFocused();
  });

  test('The form can be filled and submitted with the keyboard only', async ({
    page,
    formLayoutsPage,
  }) => {
    const form = formLayoutsPage.blockForm;

    await form.firstName.click();
    await page.keyboard.type('Test');
    await page.keyboard.press('Tab');
    await page.keyboard.type('User');
    await page.keyboard.press('Tab');
    await page.keyboard.type('test.user@example.com');
    await page.keyboard.press('Tab');
    await page.keyboard.type('https://example.com');
    await page.keyboard.press('Tab');

    await expect(form.submitButton).toBeFocused();
    await expect(formLayoutsPage.results).toHaveCount(0);

    await page.keyboard.press('Space');

    await expect(form.resultLines).toHaveText([
      'First name: Test',
      'Last name: User',
      'Email: test.user@example.com',
      'Website: https://example.com',
    ]);
    await expect(form.submitButton).toBeFocused();
  });

  test('Clicking a visible label focuses its field', async ({ formLayoutsPage }) => {
    const form = formLayoutsPage.blockForm;

    await form.label('First name').click();
    await expect(form.firstName).toBeFocused();

    await form.label('Last name').click();
    await expect(form.lastName).toBeFocused();

    await form.label('Email').click();
    await expect(form.email).toBeFocused();

    await form.label('Website').click();
    await expect(form.website).toBeFocused();
  });
});
