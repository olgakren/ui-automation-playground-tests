import type { Locator, Page } from '@playwright/test';

/** Parts that every form on the Form Layouts page has. */
export abstract class LayoutForm {
  readonly root: Locator;
  readonly submitButton: Locator;
  /** Does not exist before the first submit. */
  readonly result: Locator;
  readonly resultTitle: Locator;
  readonly resultLines: Locator;

  constructor(page: Page, name: string, submitButtonName: string) {
    this.root = page.getByRole('form', { name, exact: true });
    this.submitButton = this.root.getByRole('button', { name: submitButtonName, exact: true });
    this.result = this.root.getByRole('status');
    this.resultTitle = this.result.getByText('Form submitted', { exact: true });
    this.resultLines = this.result.getByRole('listitem');
  }

  /** The visible label text, not the control it belongs to. */
  label(text: string): Locator {
    return this.root.getByText(text, { exact: true });
  }

  /** The result line of one field, found by the field name at its start. */
  resultLine(fieldName: string): Locator {
    return this.resultLines.filter({ hasText: new RegExp(`^${fieldName}: `) });
  }

  async submit(): Promise<void> {
    await this.submitButton.click();
  }
}

export class PasswordField {
  readonly input: Locator;
  readonly toggle: Locator;

  constructor(form: Locator) {
    this.input = form.getByRole('textbox', { name: 'Password', exact: true });
    this.toggle = form.getByRole('button', { name: 'Toggle password visibility', exact: true });
  }

  async toggleVisibility(): Promise<void> {
    await this.toggle.click();
  }
}

export class InlineForm extends LayoutForm {
  readonly fullName: Locator;
  readonly email: Locator;
  readonly rememberMe: Locator;

  constructor(page: Page) {
    super(page, 'Inline form', 'Submit');
    this.fullName = this.root.getByRole('textbox', { name: 'Full name', exact: true });
    this.email = this.root.getByRole('textbox', { name: 'Email', exact: true });
    this.rememberMe = this.root.getByRole('checkbox', { name: 'Remember me', exact: true });
  }
}

export class GridForm extends LayoutForm {
  readonly email: Locator;
  readonly password: PasswordField;
  readonly deliverySpeed: Locator;
  readonly standard: Locator;
  readonly express: Locator;
  readonly overnight: Locator;

  constructor(page: Page) {
    super(page, 'Using the Grid', 'Sign in');
    this.email = this.root.getByRole('textbox', { name: 'Email', exact: true });
    this.password = new PasswordField(this.root);
    this.deliverySpeed = this.root.getByRole('radiogroup', { name: 'Delivery speed', exact: true });
    this.standard = this.deliverySpeed.getByRole('radio', { name: 'Standard', exact: true });
    this.express = this.deliverySpeed.getByRole('radio', { name: 'Express', exact: true });
    this.overnight = this.deliverySpeed.getByRole('radio', { name: 'Overnight', exact: true });
  }
}

export class NoLabelsForm extends LayoutForm {
  readonly recipient: Locator;
  readonly subject: Locator;
  readonly message: Locator;

  constructor(page: Page) {
    super(page, 'Form without labels', 'Send');
    this.recipient = this.root.getByRole('textbox', { name: 'Recipient', exact: true });
    this.subject = this.root.getByRole('textbox', { name: 'Subject', exact: true });
    this.message = this.root.getByRole('textbox', { name: 'Message', exact: true });
  }
}

export class BasicForm extends LayoutForm {
  readonly email: Locator;
  readonly password: PasswordField;
  readonly subscribe: Locator;

  constructor(page: Page) {
    super(page, 'Basic form', 'Submit');
    this.email = this.root.getByRole('textbox', { name: 'Email', exact: true });
    this.password = new PasswordField(this.root);
    this.subscribe = this.root.getByRole('checkbox', {
      name: 'Subscribe to newsletter',
      exact: true,
    });
  }
}

export class BlockForm extends LayoutForm {
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly email: Locator;
  readonly website: Locator;

  constructor(page: Page) {
    super(page, 'Block form', 'Submit');
    this.firstName = this.root.getByRole('textbox', { name: 'First name', exact: true });
    this.lastName = this.root.getByRole('textbox', { name: 'Last name', exact: true });
    this.email = this.root.getByRole('textbox', { name: 'Email', exact: true });
    this.website = this.root.getByRole('textbox', { name: 'Website', exact: true });
  }
}

export class HorizontalForm extends LayoutForm {
  readonly email: Locator;
  readonly password: PasswordField;
  readonly rememberMe: Locator;

  constructor(page: Page) {
    super(page, 'Horizontal form', 'Sign in');
    this.email = this.root.getByRole('textbox', { name: 'Email', exact: true });
    this.password = new PasswordField(this.root);
    this.rememberMe = this.root.getByRole('checkbox', { name: 'Remember me', exact: true });
  }
}
