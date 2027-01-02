# UI Automation Playground Tests

Playwright + TypeScript UI tests for https://olgakren.github.io/ui-automation-playground/, built page by page with Playwright Test Agents. The owner approves every test plan, every Page Object and all test code.

## Commands

| Command                         | What it does                           |
| ------------------------------- | -------------------------------------- |
| `npm test`                      | All tests, against the live site       |
| `npm run test:ui`               | Playwright UI Mode                     |
| `npm run check`                 | ESLint, TypeScript and Prettier check  |
| `npm run format`                | Prettier, writes changes               |
| `PLAYGROUND_URL=<url> npm test` | Tests against another copy of the site |

## Structure

- `specs/<page>.md`: test plan of a page
- `src/pages/<Page>Page.ts`: Page Object
- `src/components/`: parts shared by pages (header, sidebar)
- `src/fixtures/index.ts`: `test` with all fixtures, and `expect`
- `tests/seed.spec.ts`: starting point for the agents
- `tests/<page>/<form>.spec.ts`: tests of one form or component
- `tests/<page>/page.spec.ts`: tests of the whole page
- `tests/drafts/<page>/`: generator output, deleted before the commit

## Code rules

1. A Page Object has `readonly` locators, an `open()` method and user actions. It has no `expect`: assertions belong in tests.
2. Each page has a fixture that creates its Page Object and opens the page. A test that must prepare something before the page opens (clock, localStorage, URL) uses a fixture without navigation and calls `open()` itself.
3. Tests import `test` and `expect` only from `src/fixtures`.
4. Locate by role, label, placeholder or visible text. CSS or XPath only when nothing else works, with a comment that says why. Never pick an element by position (nth, first, last): identify it by its name or text.
5. No `waitForTimeout` and no `networkidle`. Wait for something that happens on the page, or control time with `page.clock`.
6. Tests are independent: they pass in any order and in parallel.
7. Paths have no leading slash: `page.goto('forms/layouts')`. A leading slash drops `/ui-automation-playground/`.
8. One test file per form or component (`tests/<page>/<form>.spec.ts`), plus `page.spec.ts` for the whole page. Never split a form between files, whatever the length, and never mix forms in one file.
9. Everything in the repository is in English.

## Test conventions

- A test file starts with `// spec: specs/<page>.md` and has one `test.describe` named after the plan's group. Test titles are the scenario titles without numbers.
- Each form or component is tested separately, in its own file. Never loop over different forms. A table is allowed only for several values within one form, and creates one test per row. Only scenarios about the whole page, or about how forms affect each other, go to a separate page file.
- `toHaveText` with a string normalizes whitespace. When spaces or line breaks matter, use a regular expression; for text as the user sees it, add `{ useInnerText: true }`.
- To check where keyboard focus is, send keys with `page.keyboard`. Locator methods focus the control first and can hide a focus bug.
- Comments only where the code does not explain itself. Do not repeat the plan's steps as comments.
- Every new test is proved able to fail: change an expected value, see it fail on that assertion, restore it.

## Agent rules

1. Learn the site only through the browser. Never open its GitHub repository (code, tests, `docs/exercises.md`), and never follow the "Exercises" link in the site's header: it leads to solutions.
2. Never edit `.claude/agents/`: `init-agents` overwrites it. Project rules live in this file.
3. The generator uses the existing Page Objects and fixtures. If a locator or an action is missing, it reports that instead of writing a raw locator in the test.
4. The healer runs only when the owner asks for it. It never changes an expected result, removes an assertion or adds `test.fixme()` without listing it, with the reason, in its report.
5. When the site does not behave as the approved plan says, that may be a bug in the site. Report it, do not adjust the test to it.
6. A site bug confirmed by the owner gets a BUG-NN number in the page's plan. Its test expects the correct behavior, uses `test.fail()` and has the annotation `{ type: 'issue', description: 'BUG-NN' }`. When the site is fixed, the test reports 'Expected to fail, but passed': then remove `test.fail()`.

## Workflow

One page = one branch (`feat/<page>`) = one pull request, in a new session.

1. Planner writes `specs/<page>.md`. **Stop: the owner approves the plan.**
2. The main session opens the page with the `playwright-test` MCP server (`planner_setup_page` first) and writes the Page Object and the fixture. **Stop: the owner approves them.**
3. Generator writes one draft per scenario into `tests/drafts/<page>/`. It is called once per scenario, one at a time. Notes about each draft (raw locators, broken rules, missing checks) go to `tests/drafts/<page>/NOTES.md` right after the draft is written. If an approved test of another form already checks the same behavior, the main session writes the test from that example, without the generator. It is still written out in full, follows this form's scenario in the plan, and is proved able to fail.
4. The main session merges the drafts into the page's test files (code rule 8) and deletes them.
5. `npm run check` passes, and the page's tests pass three times in a row: `npx playwright test <page> --repeat-each=3`.
6. **Stop: the owner reviews the code.** Commit, push and open a pull request only after that.
