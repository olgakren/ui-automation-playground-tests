import type { Locator, Page } from '@playwright/test';
import {
  BasicForm,
  BlockForm,
  GridForm,
  HorizontalForm,
  InlineForm,
  NoLabelsForm,
} from './form-layouts/forms';

export class FormLayoutsPage {
  readonly heading: Locator;
  /** All forms on the page. */
  readonly forms: Locator;
  /** All results on the page, one per submitted form. */
  readonly results: Locator;

  readonly inlineForm: InlineForm;
  readonly gridForm: GridForm;
  readonly noLabelsForm: NoLabelsForm;
  readonly basicForm: BasicForm;
  readonly blockForm: BlockForm;
  readonly horizontalForm: HorizontalForm;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { level: 1, name: 'Form Layouts', exact: true });
    this.forms = page.getByRole('form');
    this.results = this.forms.getByRole('status');

    this.inlineForm = new InlineForm(page);
    this.gridForm = new GridForm(page);
    this.noLabelsForm = new NoLabelsForm(page);
    this.basicForm = new BasicForm(page);
    this.blockForm = new BlockForm(page);
    this.horizontalForm = new HorizontalForm(page);
  }

  async open(): Promise<void> {
    await this.page.goto('forms/layouts');
  }
}
