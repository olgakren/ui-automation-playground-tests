# UI Automation Playground Tests

[![Tests](https://github.com/olgakren/ui-automation-playground-tests/actions/workflows/tests.yml/badge.svg)](https://github.com/olgakren/ui-automation-playground-tests/actions/workflows/tests.yml)

UI tests for the [UI Automation Playground](https://olgakren.github.io/ui-automation-playground/), written in TypeScript with [Playwright](https://playwright.dev), Page Objects and fixtures. The tests are built page by page with Claude Code and [Playwright Test Agents](https://playwright.dev/docs/test-agents); a person approves every plan and reviews all code.

## Run

Requires Node.js 22.13 or newer.

```bash
npm ci
npx playwright install chromium
npm test
```

| Command           | What it does               |
| ----------------- | -------------------------- |
| `npm run test:ui` | Run tests in UI Mode       |
| `npm run report`  | Open the last HTML report  |
| `npm run check`   | Lint, types and formatting |

## Structure

- `specs/`: test plans
- `src/pages/`: Page Objects
- `src/fixtures/`: Playwright fixtures
- `tests/`: tests, one file per form or component, plus `page.spec.ts` for the whole page
