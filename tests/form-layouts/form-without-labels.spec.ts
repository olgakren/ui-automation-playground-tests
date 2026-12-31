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
    const messageLine = form.resultLines.nth(2);
    await expect(messageLine).toContainText('Line one');
    await expect(messageLine).toContainText('Line two');
  });

  test('Spaces, markup and padding', async ({ formLayoutsPage }) => {
    const form = formLayoutsPage.noLabelsForm;

    await form.recipient.fill('   ');
    await form.subject.fill('<b>Bold</b>');
    await form.message.fill('  padded text  ');
    await form.submit();

    await expect(form.resultLines.nth(0)).toHaveText('Recipient: (empty)');
    await expect(form.resultLines.nth(1)).toHaveText('Subject: <b>Bold</b>');
    // toHaveText with a string would normalize the spaces.
    await expect(form.resultLines.nth(2)).toHaveJSProperty(
      'textContent',
      'Message:   padded text  ',
    );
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
      await expect(form.resultLines.nth(2)).toHaveText(/^Message: Line one\n+Line two$/, {
        useInnerText: true,
      });
    },
  );
});
