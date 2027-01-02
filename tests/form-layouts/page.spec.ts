// spec: specs/form-layouts.md

import { expect, test } from '../../src/fixtures';
import type { FormLayoutsPage } from '../../src/pages/FormLayoutsPage';

async function enterPreparedValues(formLayoutsPage: FormLayoutsPage): Promise<void> {
  const { inlineForm, gridForm, noLabelsForm, basicForm, blockForm, horizontalForm } =
    formLayoutsPage;

  await inlineForm.fullName.fill('Inline User');
  await gridForm.email.fill('grid.user@example.com');
  await gridForm.express.click();
  await noLabelsForm.recipient.fill('Test Recipient');
  await basicForm.subscribe.click();
  await blockForm.firstName.fill('Test');
  await horizontalForm.email.fill('horizontal.user@example.com');
}

/** Checks every field of every form, including those left empty or unchecked. */
async function expectPreparedValues(formLayoutsPage: FormLayoutsPage): Promise<void> {
  const { inlineForm, gridForm, noLabelsForm, basicForm, blockForm, horizontalForm } =
    formLayoutsPage;

  await expect(inlineForm.fullName).toHaveValue('Inline User');
  await expect(inlineForm.email).toHaveValue('');
  await expect(inlineForm.rememberMe).not.toBeChecked();

  await expect(gridForm.email).toHaveValue('grid.user@example.com');
  await expect(gridForm.password.input).toHaveValue('');
  await expect(gridForm.standard).not.toBeChecked();
  await expect(gridForm.express).toBeChecked();
  await expect(gridForm.overnight).not.toBeChecked();

  await expect(noLabelsForm.recipient).toHaveValue('Test Recipient');
  await expect(noLabelsForm.subject).toHaveValue('');
  await expect(noLabelsForm.message).toHaveValue('');

  await expect(basicForm.email).toHaveValue('');
  await expect(basicForm.password.input).toHaveValue('');
  await expect(basicForm.subscribe).toBeChecked();

  await expect(blockForm.firstName).toHaveValue('Test');
  await expect(blockForm.lastName).toHaveValue('');
  await expect(blockForm.email).toHaveValue('');
  await expect(blockForm.website).toHaveValue('');

  await expect(horizontalForm.email).toHaveValue('horizontal.user@example.com');
  await expect(horizontalForm.password.input).toHaveValue('');
  await expect(horizontalForm.rememberMe).not.toBeChecked();
}

test.describe('Whole page', () => {
  test('The page shows six named forms and no result', async ({ formLayoutsPage }) => {
    await expect(formLayoutsPage.heading).toBeVisible();
    await expect(formLayoutsPage.forms).toHaveCount(6);
    await expect(formLayoutsPage.inlineForm.root).toBeVisible();
    await expect(formLayoutsPage.gridForm.root).toBeVisible();
    await expect(formLayoutsPage.noLabelsForm.root).toBeVisible();
    await expect(formLayoutsPage.basicForm.root).toBeVisible();
    await expect(formLayoutsPage.blockForm.root).toBeVisible();
    await expect(formLayoutsPage.horizontalForm.root).toBeVisible();
    await expect(formLayoutsPage.results).toHaveCount(0);
  });

  test('Submitting a form does not change the other forms', async ({ formLayoutsPage }) => {
    const { inlineForm, blockForm } = formLayoutsPage;
    const inlineLines = ['Full name: Inline User', 'Email: (empty)', 'Remember me: No'];

    await enterPreparedValues(formLayoutsPage);

    await expect(formLayoutsPage.results).toHaveCount(0);

    await inlineForm.submit();

    await expect(inlineForm.resultLines).toHaveText(inlineLines);
    // The page has one result and it is the one checked above.
    await expect(formLayoutsPage.results).toHaveCount(1);
    await expectPreparedValues(formLayoutsPage);

    await blockForm.submit();

    await expect(blockForm.resultLines).toHaveText([
      'First name: Test',
      'Last name: (empty)',
      'Email: (empty)',
      'Website: (empty)',
    ]);
    await expect(inlineForm.resultLines).toHaveText(inlineLines);
    await expect(formLayoutsPage.results).toHaveCount(2);
    await expectPreparedValues(formLayoutsPage);
  });

  test('Password visibility is separate for each form', async ({ formLayoutsPage }) => {
    const { gridForm, basicForm, horizontalForm } = formLayoutsPage;

    await gridForm.password.input.fill('Secret123!');
    await basicForm.password.input.fill('Secret123!');
    await horizontalForm.password.input.fill('Secret123!');
    await basicForm.password.toggleVisibility();

    await expect(basicForm.password.input).toHaveAttribute('type', 'text');
    await expect(gridForm.password.input).toHaveAttribute('type', 'password');
    await expect(horizontalForm.password.input).toHaveAttribute('type', 'password');
  });

  test('Reload restores the starting state', async ({ page, formLayoutsPage }) => {
    const { inlineForm, gridForm, noLabelsForm, basicForm, blockForm, horizontalForm } =
      formLayoutsPage;

    await enterPreparedValues(formLayoutsPage);
    await basicForm.password.input.fill('Secret123!');
    await basicForm.password.toggleVisibility();
    await inlineForm.submit();
    await blockForm.submit();

    await expect(formLayoutsPage.results).toHaveCount(2);
    await expect(basicForm.password.input).toHaveAttribute('type', 'text');

    await page.reload();

    await expect(inlineForm.fullName).toHaveValue('');
    await expect(inlineForm.email).toHaveValue('');
    await expect(inlineForm.rememberMe).not.toBeChecked();

    await expect(gridForm.email).toHaveValue('');
    await expect(gridForm.password.input).toHaveValue('');
    await expect(gridForm.standard).toBeChecked();
    await expect(gridForm.express).not.toBeChecked();

    await expect(noLabelsForm.recipient).toHaveValue('');
    await expect(noLabelsForm.subject).toHaveValue('');
    await expect(noLabelsForm.message).toHaveValue('');

    await expect(basicForm.email).toHaveValue('');
    await expect(basicForm.password.input).toHaveValue('');
    await expect(basicForm.subscribe).not.toBeChecked();
    await expect(basicForm.password.input).toHaveAttribute('type', 'password');

    await expect(blockForm.firstName).toHaveValue('');
    await expect(blockForm.lastName).toHaveValue('');
    await expect(blockForm.email).toHaveValue('');
    await expect(blockForm.website).toHaveValue('');

    await expect(horizontalForm.email).toHaveValue('');
    await expect(horizontalForm.password.input).toHaveValue('');
    await expect(horizontalForm.rememberMe).not.toBeChecked();

    // Checked after the fields: a count of 0 would also pass before the forms are rendered.
    await expect(formLayoutsPage.results).toHaveCount(0);
  });
});
