# Form Layouts Test Plan

## Application Overview

Page under test: `forms/layouts` (relative path, no leading slash) on https://olgakren.github.io/ui-automation-playground/. Heading "Form Layouts", intro text "These forms do not validate input: each one shows what was submitted."

The site header, sidebar and theme toggle are out of scope.

## Forms on the page (6)

| Form (accessible name) | Fields: accessible name / placeholder | Submit button |
| --- | --- | --- |
| Inline form | "Full name" / "Jane Doe"; "Email" / "jane@example.test"; checkbox "Remember me". The text fields have no visible label | "Submit" |
| Using the Grid | "Email" / "alex@example.test"; "Password" / "Your password" + button "Toggle password visibility"; radio group "Delivery speed": "Standard", "Express", "Overnight", with the description "Overnight delivery is currently unavailable." | "Sign in" |
| Form without labels | "Recipient", "Subject", "Message" (textarea); the placeholder is the accessible name | "Send" |
| Basic form | "Email" / "sam@example.test", with the description "We will never share your email."; "Password" / "Your password" + toggle; checkbox "Subscribe to newsletter" | "Submit" |
| Block form | "First name" / "Robin"; "Last name" / "Fairweather"; "Email" / "robin@example.test"; "Website" / "https://robin.example.test" | "Submit" |
| Horizontal form | "Email" / "casey@example.test"; "Password" / "Your password" + toggle; checkbox "Remember me" | "Sign in" |

Field and button names repeat between forms, so scope every locator to its form (role `form` with the name above). There are no select elements on the page.

## Conventions used in the scenarios

- **Fresh page:** a new load of `forms/layouts`. Every scenario starts from one.
- **Data-driven scenario:** a scenario with a table. Each table row is a separate test that starts from a fresh page.
- **Result:** the element with role `status` inside the submitted form. It has the title "Form submitted" and one list item per field. It does not exist before the first submit.
- **Result lines:** quoted as the text of the list items, in order.
- **Default lines:** the lines a form shows when it is submitted untouched, listed in scenario 7.2. "Other lines: default" means that every line not named has its value from there.
- **Toggle:** the button "Toggle password visibility".

## Validation

The forms do not validate input, and the page says so in its intro. Every form has `novalidate` and no field is required. Empty and malformed values are submitted and shown in the result, so this is expected behavior, not a bug.

## Known bugs

Confirmed by the owner. Each bug has one scenario that expects the correct result, so it fails until the site is fixed.

### BUG-01: wrong plural for a one-character password

- **Where:** "Using the Grid", "Basic form", "Horizontal form".
- **Steps:** type `a` in Password and press the form's submit button.
- **Actual:** "Password: (hidden, 1 characters)"
- **Correct:** "Password: (hidden, 1 character)"
- **Scenario:** 7.17

### BUG-02: a password of spaces only is counted

- **Where:** "Using the Grid", "Basic form", "Horizontal form".
- **Steps:** type three spaces in Password and press the form's submit button.
- **Actual:** "Password: (hidden, 3 characters)"
- **Correct:** "Password: (empty)", as in the other fields
- **Scenario:** 7.18

### BUG-03: line breaks in Message are not visible in the result

- **Where:** "Form without labels".
- **Steps:** in Message type `Line one`, press Enter, type `Line two`, then click "Send".
- **Actual:** the result shows "Message: Line one Line two" on one line
- **Correct:** "Line one" and "Line two" are shown on separate lines
- **Scenario:** 3.4
- **Note for the test:** the line break is in the DOM, only not visible, so `toHaveText` with a string cannot catch this bug. The test must check the rendered text (`innerText`) without whitespace normalization.

## Test Scenarios

### 1. Inline form

**Seed:** `tests/seed.spec.ts`

#### 1.1. Successful submit shows the submitted values

**File:** `tests/form-layouts/inline-form.spec.ts`

**Steps:**
  1. Open a fresh page. Fill Full name with `Test User` and Email with `test.user@example.com`, click the checkbox "Remember me", click "Submit".
    - expect: The result has the title "Form submitted" and the lines "Full name: Test User", "Email: test.user@example.com", "Remember me: Yes"
    - expect: Both text fields keep their values and the checkbox stays checked
    - expect: The URL is unchanged

#### 1.2. Spaces-only name is shown as empty, spaces around the email are removed

**File:** `tests/form-layouts/inline-form.spec.ts`

**Steps:**
  1. Open a fresh page. Fill Full name with three spaces and Email with `  test.user@example.com  ` (two spaces on each side). Click "Submit".
    - expect: Result lines: "Full name: (empty)", "Email: test.user@example.com", "Remember me: No"
    - expect: Full name still holds three spaces
    - expect: Email holds `test.user@example.com`

### 2. Using the Grid

**Seed:** `tests/seed.spec.ts`

#### 2.1. Successful submit shows the submitted values

**File:** `tests/form-layouts/using-the-grid.spec.ts`

**Steps:**
  1. Open a fresh page. Fill Email with `grid.user@example.com` and Password with `Secret123!`, click the radio "Express", click "Sign in".
    - expect: The result has the title "Form submitted" and the lines "Email: grid.user@example.com", "Password: (hidden, 10 characters)", "Delivery speed: Express"
    - expect: Both text fields keep their values and "Express" stays selected
    - expect: The URL is unchanged

#### 2.2. Standard is selected at the start and Overnight cannot be chosen

**File:** `tests/form-layouts/using-the-grid.spec.ts`

**Steps:**
  1. Open a fresh page and check the radio group "Delivery speed".
    - expect: "Standard" is selected, "Express" and "Overnight" are not
    - expect: "Overnight" is disabled
    - expect: The group has the description "Overnight delivery is currently unavailable."
  2. Force-click (`{ force: true }`, because the control is disabled) the text "Overnight", then force-click the radio "Overnight".
    - expect: "Standard" is still selected and "Overnight" is not
  3. Click "Sign in".
    - expect: The result has the line "Delivery speed: Standard"

#### 2.3. Arrow keys move the selection and skip Overnight

**File:** `tests/form-layouts/using-the-grid.spec.ts`

**Steps:**
  1. Open a fresh page. Click Email and press Tab three times.
    - expect: "Standard" is focused and selected
  2. Press these keys one by one: ArrowRight, ArrowRight, ArrowLeft, ArrowLeft, ArrowDown, ArrowDown, ArrowUp, ArrowUp.
    - expect: Focus and selection move together: Express, Standard, Express, Standard, Express, Standard, Express, Standard
    - expect: "Overnight" is never selected
  3. Press ArrowRight, then Tab.
    - expect: "Express" is selected and focus is on "Sign in"
  4. Press Shift+Tab.
    - expect: Focus returns to "Express", the selected radio

#### 2.4. Clicking a radio label selects the radio

**File:** `tests/form-layouts/using-the-grid.spec.ts`

**Steps:**
  1. Open a fresh page. Click the text "Express".
    - expect: "Express" is selected and "Standard" is not

### 3. Form without labels

**Seed:** `tests/seed.spec.ts`

#### 3.1. Successful submit shows the submitted values

**File:** `tests/form-layouts/form-without-labels.spec.ts`

**Steps:**
  1. Open a fresh page. Fill Recipient with `Test Recipient`, Subject with `Test Subject` and Message with `Hello from a test.`. Click "Send".
    - expect: The result has the title "Form submitted" and the lines "Recipient: Test Recipient", "Subject: Test Subject", "Message: Hello from a test."
    - expect: The three fields keep their values
    - expect: The URL is unchanged

#### 3.2. Enter in Message adds a line and does not submit

**File:** `tests/form-layouts/form-without-labels.spec.ts`

**Steps:**
  1. Open a fresh page. Click Message, type `Line one`, press Enter, type `Line two`.
    - expect: Message holds "Line one" and "Line two" separated by a line break
    - expect: No result is shown

#### 3.3. Spaces, markup and padding

**File:** `tests/form-layouts/form-without-labels.spec.ts`

**Steps:**
  1. Open a fresh page. Fill Recipient with three spaces, Subject with `<b>Bold</b>` and Message with `  padded text  ` (two spaces on each side). Click "Send".
    - expect: The first two lines are "Recipient: (empty)" and "Subject: <b>Bold</b>"
    - expect: The markup is shown as text: there is no `b` element in the form
    - expect: The `textContent` of the third line is `Message:   padded text  `, with all spaces kept (compare without whitespace normalization)
    - expect: The three fields keep their values

#### 3.4. Both lines of a message are visible in the result

**Known bug: BUG-03**

**File:** `tests/form-layouts/form-without-labels.spec.ts`

**Steps:**
  1. Open a fresh page. Click Message, type `Line one`, press Enter, type `Line two`. Click "Send".
    - expect: The `innerText` of the Message line has a line break between "Line one" and "Line two" (compare without whitespace normalization)

### 4. Basic form

**Seed:** `tests/seed.spec.ts`

#### 4.1. Successful submit shows the submitted values

**File:** `tests/form-layouts/basic-form.spec.ts`

**Steps:**
  1. Open a fresh page. Fill Email with `basic.user@example.com` and Password with `Secret123!`, click the checkbox "Subscribe to newsletter", click "Submit".
    - expect: The result has the title "Form submitted" and the lines "Email: basic.user@example.com", "Password: (hidden, 10 characters)", "Subscribe to newsletter: Yes"
    - expect: Both text fields keep their values and the checkbox stays checked
    - expect: The URL is unchanged

#### 4.2. Email has a description

**File:** `tests/form-layouts/basic-form.spec.ts`

**Steps:**
  1. Open a fresh page and check Email.
    - expect: Its accessible description is "We will never share your email."

### 5. Block form

**Seed:** `tests/seed.spec.ts`

#### 5.1. Successful submit shows the submitted values

**File:** `tests/form-layouts/block-form.spec.ts`

**Steps:**
  1. Open a fresh page. Fill First name with `Test`, Last name with `User`, Email with `block.user@example.com` and Website with `https://example.com`. Click "Submit".
    - expect: The result has the title "Form submitted" and the lines "First name: Test", "Last name: User", "Email: block.user@example.com", "Website: https://example.com"
    - expect: The four fields keep their values
    - expect: The URL is unchanged

### 6. Horizontal form

**Seed:** `tests/seed.spec.ts`

#### 6.1. Successful submit shows the submitted values

**File:** `tests/form-layouts/horizontal-form.spec.ts`

**Steps:**
  1. Open a fresh page. Fill Email with `horizontal.user@example.com` and Password with `Secret123!`, click the checkbox "Remember me", click "Sign in".
    - expect: The result has the title "Form submitted" and the lines "Email: horizontal.user@example.com", "Password: (hidden, 10 characters)", "Remember me: Yes"
    - expect: Both text fields keep their values and the checkbox stays checked
    - expect: The URL is unchanged

### 7. Behavior across forms

**Seed:** `tests/seed.spec.ts`

#### 7.1. The page shows six named forms and no result

**File:** `tests/form-layouts/behavior-across-forms.spec.ts`

**Steps:**
  1. Open a fresh page.
    - expect: There are exactly six forms, in this order: "Inline form", "Using the Grid", "Form without labels", "Basic form", "Block form", "Horizontal form"
    - expect: No form shows a result

#### 7.2. An empty form is submitted and only this form shows a result (data-driven)

**File:** `tests/form-layouts/behavior-across-forms.spec.ts`

| Form | Button | Result lines (the form's default lines) |
| --- | --- | --- |
| Inline form | Submit | "Full name: (empty)", "Email: (empty)", "Remember me: No" |
| Using the Grid | Sign in | "Email: (empty)", "Password: (empty)", "Delivery speed: Standard" |
| Form without labels | Send | "Recipient: (empty)", "Subject: (empty)", "Message: (empty)" |
| Basic form | Submit | "Email: (empty)", "Password: (empty)", "Subscribe to newsletter: No" |
| Block form | Submit | "First name: (empty)", "Last name: (empty)", "Email: (empty)", "Website: (empty)" |
| Horizontal form | Sign in | "Email: (empty)", "Password: (empty)", "Remember me: No" |

**Steps:**
  1. Open a fresh page. Click the form's button without filling anything.
    - expect: The form shows the result lines from the table
    - expect: The other five forms show no result
    - expect: Focus stays on the button
    - expect: No field has `aria-invalid="true"`

#### 7.3. Malformed values are accepted (data-driven)

**File:** `tests/form-layouts/behavior-across-forms.spec.ts`

| Form | Field | Value | Result line |
| --- | --- | --- | --- |
| Inline form | Email | `not-an-email` | "Email: not-an-email" |
| Using the Grid | Email | `not-an-email` | "Email: not-an-email" |
| Basic form | Email | `not-an-email` | "Email: not-an-email" |
| Block form | Email | `not-an-email` | "Email: not-an-email" |
| Horizontal form | Email | `not-an-email` | "Email: not-an-email" |
| Block form | Website | `not a url` | "Website: not a url" |
| Block form | Website | `example.com` | "Website: example.com" |

**Steps:**
  1. Open a fresh page. Fill the field with the value and click the form's submit button.
    - expect: The result has the line from the table. Other lines: default
    - expect: The field is not focused and does not have `aria-invalid="true"`

#### 7.4. Enter submits only the form that has focus (data-driven)

**File:** `tests/form-layouts/behavior-across-forms.spec.ts`

| Form | Control | Action before Enter | Result line |
| --- | --- | --- | --- |
| Inline form | Full name | fill `Test User` | "Full name: Test User" |
| Inline form | Email | fill `test.user@example.com` | "Email: test.user@example.com" |
| Inline form | checkbox "Remember me" | click | "Remember me: Yes" |
| Using the Grid | Email | fill `test.user@example.com` | "Email: test.user@example.com" |
| Using the Grid | Password | fill `Secret123!` | "Password: (hidden, 10 characters)" |
| Using the Grid | radio "Express" | click | "Delivery speed: Express" |
| Form without labels | Recipient | fill `Test Recipient` | "Recipient: Test Recipient" |
| Form without labels | Subject | fill `Test Subject` | "Subject: Test Subject" |
| Basic form | Email | fill `test.user@example.com` | "Email: test.user@example.com" |
| Basic form | Password | fill `Secret123!` | "Password: (hidden, 10 characters)" |
| Basic form | checkbox "Subscribe to newsletter" | click | "Subscribe to newsletter: Yes" |
| Block form | First name | fill `Test` | "First name: Test" |
| Block form | Last name | fill `User` | "Last name: User" |
| Block form | Email | fill `test.user@example.com` | "Email: test.user@example.com" |
| Block form | Website | fill `https://example.com` | "Website: https://example.com" |
| Horizontal form | Email | fill `test.user@example.com` | "Email: test.user@example.com" |
| Horizontal form | Password | fill `Secret123!` | "Password: (hidden, 10 characters)" |
| Horizontal form | checkbox "Remember me" | click | "Remember me: Yes" |

Message is a textarea, where Enter adds a line: see 3.2.

**Steps:**
  1. Open a fresh page. Do the action from the table on the control, then press Enter.
    - expect: The form shows a result with the line from the table. Other lines: default
    - expect: It is the only result on the page
    - expect: Focus stays on the control; a clicked checkbox or radio stays checked
    - expect: The URL is unchanged

#### 7.5. Tab and Shift+Tab follow the visual order (data-driven)

**File:** `tests/form-layouts/behavior-across-forms.spec.ts`

| Form | Order inside the form | Next Tab goes to |
| --- | --- | --- |
| Inline form | Full name, Email, checkbox "Remember me", "Submit" | Email of "Using the Grid" |
| Using the Grid | Email, Password, toggle, radio "Standard", "Sign in" | Recipient of "Form without labels" |
| Form without labels | Recipient, Subject, Message, "Send" | Email of "Basic form" |
| Basic form | Email, Password, toggle, checkbox "Subscribe to newsletter", "Submit" | First name of "Block form" |
| Block form | First name, Last name, Email, Website, "Submit" | Email of "Horizontal form" |
| Horizontal form | Email, Password, toggle, checkbox "Remember me", "Sign in" | out of the form |

The radio group is one tab stop.

**Steps:**
  1. Open a fresh page. Click the first field of the form, then press Tab until the submit button is focused.
    - expect: Focus moves in the order from the table, one control per press
  2. Press Tab once more.
    - expect: Focus goes to the control in the last column
  3. Open a fresh page. Focus the submit button without clicking it (`locator.focus()`), then press Shift+Tab until the first field is focused.
    - expect: Focus moves in the reverse order, one control per press

#### 7.6. A form can be filled and submitted with the keyboard only (data-driven)

**File:** `tests/form-layouts/behavior-across-forms.spec.ts`

| Form | Keyboard input, starting in the first field | Submit key | Result lines |
| --- | --- | --- | --- |
| Inline form | `Test User`, Tab, `test.user@example.com`, Tab, Space, Tab | Space | "Full name: Test User", "Email: test.user@example.com", "Remember me: Yes" |
| Using the Grid | `test.user@example.com`, Tab, `Secret123!`, Tab, Tab, ArrowRight, Tab | Space | "Email: test.user@example.com", "Password: (hidden, 10 characters)", "Delivery speed: Express" |
| Form without labels | `Test Recipient`, Tab, `Test Subject`, Tab, `Hello from a test.`, Tab | Enter | "Recipient: Test Recipient", "Subject: Test Subject", "Message: Hello from a test." |
| Basic form | `test.user@example.com`, Tab, `Secret123!`, Tab, Tab, Space, Tab | Enter | "Email: test.user@example.com", "Password: (hidden, 10 characters)", "Subscribe to newsletter: Yes" |
| Block form | `Test`, Tab, `User`, Tab, `test.user@example.com`, Tab, `https://example.com`, Tab | Space | "First name: Test", "Last name: User", "Email: test.user@example.com", "Website: https://example.com" |
| Horizontal form | `test.user@example.com`, Tab, `Secret123!`, Tab, Tab, Space, Tab | Enter | "Email: test.user@example.com", "Password: (hidden, 10 characters)", "Remember me: Yes" |

**Steps:**
  1. Open a fresh page. Click the first field, then type the values and press the keys from the table.
    - expect: Focus is on the submit button and no result is shown
  2. Press the submit key.
    - expect: The form shows the result lines from the table
    - expect: Focus stays on the submit button

#### 7.7. Clicking a visible label focuses its field (data-driven)

**File:** `tests/form-layouts/behavior-across-forms.spec.ts`

| Form | Labels |
| --- | --- |
| Using the Grid | "Email", "Password" |
| Basic form | "Email", "Password" |
| Block form | "First name", "Last name", "Email", "Website" |
| Horizontal form | "Email", "Password" |

**Steps:**
  1. Open a fresh page. Click each label text (exact match) in turn.
    - expect: After each click, the field with that label is focused

#### 7.8. A checkbox is unchecked at the start and is switched by its label and by Space (data-driven)

**File:** `tests/form-layouts/behavior-across-forms.spec.ts`

| Form | Checkbox |
| --- | --- |
| Inline form | "Remember me" |
| Basic form | "Subscribe to newsletter" |
| Horizontal form | "Remember me" |

**Steps:**
  1. Open a fresh page.
    - expect: The checkbox is unchecked
  2. Click the label text twice.
    - expect: The checkbox is checked after the first click and unchecked after the second
  3. Focus the checkbox and press Space twice.
    - expect: The checkbox is checked after the first press and unchecked after the second
    - expect: No result is shown

#### 7.9. A password is hidden at first and can be shown and hidden again (data-driven)

**File:** `tests/form-layouts/behavior-across-forms.spec.ts`

Forms: "Using the Grid", "Basic form", "Horizontal form".

**Steps:**
  1. Open a fresh page. Fill Password with `Secret123!`.
    - expect: The field has `type="password"` and the toggle has `aria-pressed="false"`
  2. Click the toggle.
    - expect: The field has `type="text"`, the toggle has `aria-pressed="true"`, the value is still `Secret123!`
  3. Click the toggle again.
    - expect: The field has `type="password"`, the toggle has `aria-pressed="false"`, the value is still `Secret123!`

#### 7.10. The password toggle works from the keyboard and does not submit the form (data-driven)

**File:** `tests/form-layouts/behavior-across-forms.spec.ts`

Forms: "Using the Grid", "Basic form", "Horizontal form".

**Steps:**
  1. Open a fresh page. Click Password, type `Secret123!`, press Tab.
    - expect: The toggle is focused
  2. Press Space twice, then Enter twice.
    - expect: Each press switches the field: `type` is "text", "password", "text", "password", and `aria-pressed` is "true", "false", "true", "false"
    - expect: After each press the value is still `Secret123!`, focus is on the toggle and no result is shown

#### 7.11. Password visibility is separate for each form and resets on reload

**File:** `tests/form-layouts/behavior-across-forms.spec.ts`

**Steps:**
  1. Open a fresh page. Fill Password with `Secret123!` in "Using the Grid", "Basic form" and "Horizontal form". Click the toggle of "Basic form".
    - expect: Password of "Basic form" has `type="text"`; the other two have `type="password"`
  2. Reload the page.
    - expect: Password of "Basic form" is empty and has `type="password"`

#### 7.12. The result never contains the password itself (data-driven)

**File:** `tests/form-layouts/behavior-across-forms.spec.ts`

| Form | Password when submitted |
| --- | --- |
| Using the Grid | hidden |
| Using the Grid | shown with the toggle |
| Basic form | hidden |
| Basic form | shown with the toggle |
| Horizontal form | hidden |
| Horizontal form | shown with the toggle |

**Steps:**
  1. Open a fresh page. Fill Password with `Secret123!`. For "shown" rows click the toggle. Click the form's submit button.
    - expect: The result has the line "Password: (hidden, 10 characters)". Other lines: default
    - expect: The result does not contain `Secret123!`
    - expect: Password keeps its state: `type="password"` in "hidden" rows, `type="text"` in "shown" rows
  2. Only in "shown" rows: click the toggle again.
    - expect: Password has `type="password"` and the result is unchanged

#### 7.13. A shown result changes only after the next submit (data-driven)

**File:** `tests/form-layouts/behavior-across-forms.spec.ts`

| Form | Field | First value | Edit | Lines after the second submit |
| --- | --- | --- | --- | --- |
| Inline form | Full name | `First User` | `Second User`, click "Remember me" | "Full name: Second User", "Remember me: Yes" |
| Using the Grid | Email | `first@example.com` | `second@example.com`, click "Express" | "Email: second@example.com", "Delivery speed: Express" |
| Form without labels | Message | `First message` | `Second message` | "Message: Second message" |
| Basic form | Email | `first@example.com` | `second@example.com`, click "Subscribe to newsletter" | "Email: second@example.com", "Subscribe to newsletter: Yes" |
| Block form | Website | `https://first.example.com` | `https://second.example.com` | "Website: https://second.example.com" |
| Horizontal form | Email | `first@example.com` | `second@example.com`, click "Remember me" | "Email: second@example.com", "Remember me: Yes" |

**Steps:**
  1. Open a fresh page. Fill the field with the first value and click the form's submit button.
    - expect: The result shows the first value. Other lines: default
  2. Make the edit from the table. Do not submit.
    - expect: The result is the same as after step 1
  3. Click the submit button.
    - expect: The result has the lines from the last column. Other lines: default
  4. Click the submit button again.
    - expect: The lines are the same and the form still has exactly one result

#### 7.14. A result does not disappear by itself

**File:** `tests/form-layouts/behavior-across-forms.spec.ts`

**Steps:**
  1. Install the Playwright clock (`page.clock.install()`), then open a fresh page. Click "Submit" in "Inline form". Run `page.clock.fastForward('10:00')`.
    - expect: The result is still shown with the lines "Full name: (empty)", "Email: (empty)", "Remember me: No"

#### 7.15. Submitting a form does not change the other forms

**File:** `tests/form-layouts/behavior-across-forms.spec.ts`

Prepared values, also used in 7.16:

| Form | Value |
| --- | --- |
| Inline form | Full name `Inline User` |
| Using the Grid | Email `grid.user@example.com`, radio "Express" |
| Form without labels | Recipient `Test Recipient` |
| Basic form | checkbox "Subscribe to newsletter" checked |
| Block form | First name `Test` |
| Horizontal form | Email `horizontal.user@example.com` |

**Steps:**
  1. Open a fresh page. Enter the prepared values.
    - expect: No result is shown
  2. Click "Submit" in "Inline form".
    - expect: The only result is in "Inline form": "Full name: Inline User", "Email: (empty)", "Remember me: No"
    - expect: All fields in all six forms keep their values
  3. Click "Submit" in "Block form".
    - expect: "Block form" shows "First name: Test", "Last name: (empty)", "Email: (empty)", "Website: (empty)"
    - expect: The result of "Inline form" is unchanged and there are exactly two results on the page
    - expect: All fields in all six forms keep their values

#### 7.16. Reload restores the starting state

**File:** `tests/form-layouts/behavior-across-forms.spec.ts`

**Steps:**
  1. Open a fresh page. Enter the prepared values from 7.15. Click "Submit" in "Inline form" and "Submit" in "Block form".
    - expect: Two results are shown
  2. Reload the page.
    - expect: No result is shown
    - expect: All text fields are empty and all checkboxes are unchecked
    - expect: "Standard" is selected and "Express" is not

#### 7.17. A one-character password is described in the singular (data-driven)

**Known bug: BUG-01**

**File:** `tests/form-layouts/behavior-across-forms.spec.ts`

Forms: "Using the Grid", "Basic form", "Horizontal form".

**Steps:**
  1. Open a fresh page. Fill Password with `a` and click the form's submit button.
    - expect: The password line is "Password: (hidden, 1 character)"

#### 7.18. A password of spaces only is shown as empty (data-driven)

**Known bug: BUG-02**

**File:** `tests/form-layouts/behavior-across-forms.spec.ts`

Forms: "Using the Grid", "Basic form", "Horizontal form".

**Steps:**
  1. Open a fresh page. Fill Password with three spaces and click the form's submit button.
    - expect: The password line is "Password: (empty)"
