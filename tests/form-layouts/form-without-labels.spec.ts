// spec: specs/form-layouts.md

import { expect, test } from '../../src/fixtures';

test.describe('Form without labels', () => {
  test('Successful submit shows the submitted values', async ({ page, formLayoutsPage }) => {
    const form = formLayoutsPage.noLabelsForm;
    const initialUrl = page.url();

    await form.recipient.fill('Test Recipient');
    await form.subject.fill('Test Subject');
    await form.message.fill('Hello from a test.');
    await form.submit();

    await expect(form.resultTitle).toBeVisible();
    await expect(form.resultLines).toHaveText([
      'Recipient: Test Recipient',
      'Subject: Test Subject',
      'Message: Hello from a test.',
    ]);
    await expect(form.recipient).toHaveValue('Test Recipient');
    await expect(form.subject).toHaveValue('Test Subject');
    await expect(form.message).toHaveValue('Hello from a test.');
    await expect(page).toHaveURL(initialUrl);
  });

  test('Enter in Message adds a line and does not submit', async ({ formLayoutsPage }) => {
    const form = formLayoutsPage.noLabelsForm;

    await form.message.click();
    await form.message.pressSequentially('Line one');
    await form.message.press('Enter');
    await form.message.pressSequentially('Line two');

    await expect(form.message).toHaveValue('Line one\nLine two');
    await expect(formLayoutsPage.results).toHaveCount(0);

    await form.submit();

    // How the two lines are separated is BUG-03, checked in a separate test below.
    const messageLine = form.resultLine('Message');
    await expect(messageLine).toContainText('Line one');
    await expect(messageLine).toContainText('Line two');
  });

  test('Spaces, markup and padding', async ({ formLayoutsPage }) => {
    const form = formLayoutsPage.noLabelsForm;

    await form.recipient.fill('   ');
    await form.subject.fill('<b>Bold</b>');
    await form.message.fill('  padded text  ');
    await form.submit();

    await expect(form.resultLine('Recipient')).toHaveText('Recipient: (empty)');
    await expect(form.resultLine('Subject')).toHaveText('Subject: <b>Bold</b>');
    // A string would normalize the spaces, a regular expression does not.
    await expect(form.resultLine('Message')).toHaveText(/^Message: {3}padded text {2}$/);
    await expect(form.recipient).toHaveValue('   ');
    await expect(form.subject).toHaveValue('<b>Bold</b>');
    await expect(form.message).toHaveValue('  padded text  ');
  });

  test.fail(
    'Both lines of a message are visible in the result',
    { annotation: { type: 'issue', description: 'BUG-03' } },
    async ({ formLayoutsPage }) => {
      const form = formLayoutsPage.noLabelsForm;

      await form.message.click();
      await form.message.pressSequentially('Line one');
      await form.message.press('Enter');
      await form.message.pressSequentially('Line two');
      await form.submit();

      // The line break is in the DOM but not rendered, so a string or textContent would miss the bug.
      await expect(form.resultLine('Message')).toHaveText(/^Message: Line one\n+Line two$/, {
        useInnerText: true,
      });
    },
  );

  test('An empty form is submitted and only this form shows a result', async ({
    formLayoutsPage,
  }) => {
    const form = formLayoutsPage.noLabelsForm;

    await form.submit();

    await expect(form.resultLines).toHaveText([
      'Recipient: (empty)',
      'Subject: (empty)',
      'Message: (empty)',
    ]);
    // The page has one result and it is the one checked above, so the other five forms have none.
    await expect(formLayoutsPage.results).toHaveCount(1);
    await expect(form.submitButton).toBeFocused();
    await expect(form.recipient).not.toHaveAttribute('aria-invalid', 'true');
    await expect(form.subject).not.toHaveAttribute('aria-invalid', 'true');
    await expect(form.message).not.toHaveAttribute('aria-invalid', 'true');
  });

  test('Enter in Recipient submits only this form', async ({ page, formLayoutsPage }) => {
    const form = formLayoutsPage.noLabelsForm;
    const initialUrl = page.url();

    await form.recipient.fill('Test Recipient');
    // page.keyboard sends input to whatever has focus; locator methods would focus the field first.
    await page.keyboard.press('Enter');

    await expect(form.resultLines).toHaveText([
      'Recipient: Test Recipient',
      'Subject: (empty)',
      'Message: (empty)',
    ]);
    await expect(formLayoutsPage.results).toHaveCount(1);
    await expect(form.recipient).toBeFocused();
    await expect(page).toHaveURL(initialUrl);
  });

  test('A shown result changes only after the next submit', async ({ formLayoutsPage }) => {
    const form = formLayoutsPage.noLabelsForm;
    const firstLines = ['Recipient: (empty)', 'Subject: (empty)', 'Message: First message'];
    const secondLines = ['Recipient: (empty)', 'Subject: (empty)', 'Message: Second message'];

    await form.message.fill('First message');
    await form.submit();

    await expect(form.resultLines).toHaveText(firstLines);

    await form.message.fill('Second message');

    await expect(form.resultLines).toHaveText(firstLines);

    await form.submit();

    await expect(form.resultLines).toHaveText(secondLines);

    await form.submit();

    await expect(form.resultLines).toHaveText(secondLines);
    await expect(form.result).toHaveCount(1);
  });

  test('Tab and Shift+Tab follow the visual order', async ({ page, formLayoutsPage }) => {
    const form = formLayoutsPage.noLabelsForm;

    await form.recipient.click();
    await expect(form.recipient).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(form.subject).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(form.message).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(form.submitButton).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(formLayoutsPage.basicForm.email).toBeFocused();

    await formLayoutsPage.open();
    await form.submitButton.focus();
    await expect(form.submitButton).toBeFocused();

    await page.keyboard.press('Shift+Tab');
    await expect(form.message).toBeFocused();

    await page.keyboard.press('Shift+Tab');
    await expect(form.subject).toBeFocused();

    await page.keyboard.press('Shift+Tab');
    await expect(form.recipient).toBeFocused();
  });

  test('The form can be filled and submitted with the keyboard only', async ({
    page,
    formLayoutsPage,
  }) => {
    const form = formLayoutsPage.noLabelsForm;

    await form.recipient.click();
    await page.keyboard.type('Test Recipient');
    await page.keyboard.press('Tab');
    await page.keyboard.type('Test Subject');
    await page.keyboard.press('Tab');
    await page.keyboard.type('Hello from a test.');
    await page.keyboard.press('Tab');

    await expect(form.submitButton).toBeFocused();
    await expect(formLayoutsPage.results).toHaveCount(0);

    await page.keyboard.press('Enter');

    await expect(form.resultLines).toHaveText([
      'Recipient: Test Recipient',
      'Subject: Test Subject',
      'Message: Hello from a test.',
    ]);
    await expect(form.submitButton).toBeFocused();
  });
});
