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
- **Data-driven scenario:** a scenario with a table of values for one form. Each table row is a separate test that starts from a fresh page.
- **Result:** the element with role `status` inside the submitted form. It has the title "Form submitted" and one list item per field. It does not exist before the first submit.
- **Result lines:** quoted as the text of the list items, in order.
- **Toggle:** the button "Toggle password visibility".

## Validation

The forms do not validate input, and the page says so in its intro. Every form has `novalidate` and no field is required. Empty and malformed values are submitted and shown in the result, so this is expected behavior, not a bug.

## Known bugs

Confirmed by the owner. Each bug has one scenario in every form where it occurs. The scenario expects the correct result, so it fails until the site is fixed.

### BUG-01: wrong plural for a one-character password

- **Where:** "Using the Grid", "Basic form", "Horizontal form".
- **Steps:** type `a` in Password and press the form's submit button.
- **Actual:** "Password: (hidden, 1 characters)"
- **Correct:** "Password: (hidden, 1 character)"
- **Scenarios:** 2.15, 4.14, 6.13

### BUG-02: a password of spaces only is counted

- **Where:** "Using the Grid", "Basic form", "Horizontal form".
- **Steps:** type three spaces in Password and press the form's submit button.
- **Actual:** "Password: (hidden, 3 characters)"
- **Correct:** "Password: (empty)", as in the other fields
- **Scenarios:** 2.16, 4.15, 6.14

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

#### 1.3. An empty form is submitted and only this form shows a result

**File:** `tests/form-layouts/inline-form.spec.ts`

**Steps:**
  1. Open a fresh page. Click "Submit" without filling anything.
    - expect: Result lines: "Full name: (empty)", "Email: (empty)", "Remember me: No"
    - expect: The other five forms show no result
    - expect: Focus stays on "Submit"
    - expect: No field of the form has `aria-invalid="true"`

#### 1.4. A malformed email is accepted

**File:** `tests/form-layouts/inline-form.spec.ts`

**Steps:**
  1. Open a fresh page. Fill Email with `not-an-email` and click "Submit".
    - expect: Result lines: "Full name: (empty)", "Email: not-an-email", "Remember me: No"
    - expect: Email is not focused and does not have `aria-invalid="true"`

#### 1.5. Enter submits only this form (data-driven)

**File:** `tests/form-layouts/inline-form.spec.ts`

| Control | Action before Enter | Result lines |
| --- | --- | --- |
| Full name | fill `Test User` | "Full name: Test User", "Email: (empty)", "Remember me: No" |
| checkbox "Remember me" | click | "Full name: (empty)", "Email: (empty)", "Remember me: Yes" |

**Steps:**
  1. Open a fresh page. Do the action from the table on the control, then press Enter.
    - expect: The result has the lines from the table
    - expect: It is the only result on the page
    - expect: Focus stays on the control; the clicked checkbox stays checked
    - expect: The URL is unchanged

#### 1.6. A shown result changes only after the next submit

**File:** `tests/form-layouts/inline-form.spec.ts`

**Steps:**
  1. Open a fresh page. Fill Full name with `First User` and click "Submit".
    - expect: Result lines: "Full name: First User", "Email: (empty)", "Remember me: No"
  2. Fill Full name with `Second User` and click the checkbox "Remember me". Do not submit.
    - expect: The result is the same as after step 1
  3. Click "Submit".
    - expect: Result lines: "Full name: Second User", "Email: (empty)", "Remember me: Yes"
  4. Click "Submit" again.
    - expect: The lines are the same and the form still has exactly one result

#### 1.7. Tab and Shift+Tab follow the visual order

**File:** `tests/form-layouts/inline-form.spec.ts`

**Steps:**
  1. Open a fresh page. Click Full name, then press Tab until "Submit" is focused.
    - expect: Focus moves in this order, one control per press: Full name, Email, checkbox "Remember me", "Submit"
  2. Press Tab once more.
    - expect: Focus goes to Email of "Using the Grid"
  3. Open a fresh page. Focus "Submit" without clicking it (`locator.focus()`), then press Shift+Tab until Full name is focused.
    - expect: Focus moves in the reverse order, one control per press

#### 1.8. The form can be filled and submitted with the keyboard only

**File:** `tests/form-layouts/inline-form.spec.ts`

**Steps:**
  1. Open a fresh page. Click Full name, then type the values and press the keys: `Test User`, Tab, `test.user@example.com`, Tab, Space, Tab.
    - expect: Focus is on "Submit" and no result is shown
  2. Press Space.
    - expect: Result lines: "Full name: Test User", "Email: test.user@example.com", "Remember me: Yes"
    - expect: Focus stays on "Submit"

#### 1.9. The checkbox is unchecked at the start and is switched by its label and by Space

**File:** `tests/form-layouts/inline-form.spec.ts`

**Steps:**
  1. Open a fresh page.
    - expect: The checkbox "Remember me" is unchecked
  2. Click the label text "Remember me" twice.
    - expect: The checkbox is checked after the first click and unchecked after the second
  3. Focus the checkbox and press Space twice.
    - expect: The checkbox is checked after the first press and unchecked after the second
    - expect: No result is shown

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

#### 2.5. An empty form is submitted and only this form shows a result

**File:** `tests/form-layouts/using-the-grid.spec.ts`

**Steps:**
  1. Open a fresh page. Click "Sign in" without filling anything.
    - expect: Result lines: "Email: (empty)", "Password: (empty)", "Delivery speed: Standard"
    - expect: The other five forms show no result
    - expect: Focus stays on "Sign in"
    - expect: No field of the form has `aria-invalid="true"`

#### 2.6. A malformed email is accepted

**File:** `tests/form-layouts/using-the-grid.spec.ts`

**Steps:**
  1. Open a fresh page. Fill Email with `not-an-email` and click "Sign in".
    - expect: Result lines: "Email: not-an-email", "Password: (empty)", "Delivery speed: Standard"
    - expect: Email is not focused and does not have `aria-invalid="true"`

#### 2.7. Enter submits only this form (data-driven)

**File:** `tests/form-layouts/using-the-grid.spec.ts`

| Control | Action before Enter | Result lines |
| --- | --- | --- |
| Password | fill `Secret123!` | "Email: (empty)", "Password: (hidden, 10 characters)", "Delivery speed: Standard" |
| radio "Express" | click | "Email: (empty)", "Password: (empty)", "Delivery speed: Express" |

**Steps:**
  1. Open a fresh page. Do the action from the table on the control, then press Enter.
    - expect: The result has the lines from the table
    - expect: It is the only result on the page
    - expect: Focus stays on the control; the clicked radio stays selected
    - expect: The URL is unchanged

#### 2.8. A shown result changes only after the next submit

**File:** `tests/form-layouts/using-the-grid.spec.ts`

**Steps:**
  1. Open a fresh page. Fill Email with `first@example.com` and click "Sign in".
    - expect: Result lines: "Email: first@example.com", "Password: (empty)", "Delivery speed: Standard"
  2. Fill Email with `second@example.com` and click the radio "Express". Do not submit.
    - expect: The result is the same as after step 1
  3. Click "Sign in".
    - expect: Result lines: "Email: second@example.com", "Password: (empty)", "Delivery speed: Express"
  4. Click "Sign in" again.
    - expect: The lines are the same and the form still has exactly one result

#### 2.9. Tab and Shift+Tab follow the visual order

**File:** `tests/form-layouts/using-the-grid.spec.ts`

**Steps:**
  1. Open a fresh page. Click Email, then press Tab until "Sign in" is focused.
    - expect: Focus moves in this order, one control per press: Email, Password, toggle, radio "Standard", "Sign in" (the radio group is one tab stop)
  2. Press Tab once more.
    - expect: Focus goes to Recipient of "Form without labels"
  3. Open a fresh page. Focus "Sign in" without clicking it (`locator.focus()`), then press Shift+Tab until Email is focused.
    - expect: Focus moves in the reverse order, one control per press

#### 2.10. The form can be filled and submitted with the keyboard only

**File:** `tests/form-layouts/using-the-grid.spec.ts`

**Steps:**
  1. Open a fresh page. Click Email, then type the values and press the keys: `test.user@example.com`, Tab, `Secret123!`, Tab, Tab, ArrowRight, Tab.
    - expect: Focus is on "Sign in" and no result is shown
  2. Press Space.
    - expect: Result lines: "Email: test.user@example.com", "Password: (hidden, 10 characters)", "Delivery speed: Express"
    - expect: Focus stays on "Sign in"

#### 2.11. Clicking a visible label focuses its field

**File:** `tests/form-layouts/using-the-grid.spec.ts`

**Steps:**
  1. Open a fresh page. Click each label text (exact match) in turn: "Email", "Password".
    - expect: After each click, the field with that label is focused

#### 2.12. A password is hidden at first and can be shown and hidden again

**File:** `tests/form-layouts/using-the-grid.spec.ts`

**Steps:**
  1. Open a fresh page. Fill Password with `Secret123!`.
    - expect: The field has `type="password"` and the toggle has `aria-pressed="false"`
  2. Click the toggle.
    - expect: The field has `type="text"`, the toggle has `aria-pressed="true"`, the value is still `Secret123!`
  3. Click the toggle again.
    - expect: The field has `type="password"`, the toggle has `aria-pressed="false"`, the value is still `Secret123!`

#### 2.13. The password toggle works from the keyboard and does not submit the form

**File:** `tests/form-layouts/using-the-grid.spec.ts`

**Steps:**
  1. Open a fresh page. Click Password, type `Secret123!`, press Tab.
    - expect: The toggle is focused
  2. Press Space twice, then Enter twice.
    - expect: Each press switches the field: `type` is "text", "password", "text", "password", and `aria-pressed` is "true", "false", "true", "false"
    - expect: After each press the value is still `Secret123!`, focus is on the toggle and no result is shown

#### 2.14. The result never contains the password itself (data-driven)

**File:** `tests/form-layouts/using-the-grid.spec.ts`

| Password when submitted | `type` after the submit |
| --- | --- |
| hidden | `password` |
| shown with the toggle | `text` |

**Steps:**
  1. Open a fresh page. Fill Password with `Secret123!`. In the "shown" row click the toggle. Click "Sign in".
    - expect: Result lines: "Email: (empty)", "Password: (hidden, 10 characters)", "Delivery speed: Standard"
    - expect: The result does not contain `Secret123!`
    - expect: Password has the `type` from the table
  2. Only in the "shown" row: click the toggle again.
    - expect: Password has `type="password"` and the result is unchanged

#### 2.15. A one-character password is described in the singular

**Known bug: BUG-01**

**File:** `tests/form-layouts/using-the-grid.spec.ts`

**Steps:**
  1. Open a fresh page. Fill Password with `a` and click "Sign in".
    - expect: The password line is "Password: (hidden, 1 character)"

#### 2.16. A password of spaces only is shown as empty

**Known bug: BUG-02**

**File:** `tests/form-layouts/using-the-grid.spec.ts`

**Steps:**
  1. Open a fresh page. Fill Password with three spaces and click "Sign in".
    - expect: The password line is "Password: (empty)"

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
  2. Click "Send".
    - expect: The `textContent` of the Message line contains "Line one" and "Line two". How they are separated is not checked here: that is BUG-03 in 3.4

#### 3.3. Spaces, markup and padding

**File:** `tests/form-layouts/form-without-labels.spec.ts`

**Steps:**
  1. Open a fresh page. Fill Recipient with three spaces, Subject with `<b>Bold</b>` and Message with `  padded text  ` (two spaces on each side). Click "Send".
    - expect: The first two lines are "Recipient: (empty)" and "Subject: <b>Bold</b>"
    - expect: The `textContent` of the third line is `Message:   padded text  `, with all spaces kept (compare without whitespace normalization)
    - expect: The three fields keep their values

#### 3.4. Both lines of a message are visible in the result

**Known bug: BUG-03**

**File:** `tests/form-layouts/form-without-labels.spec.ts`

**Steps:**
  1. Open a fresh page. Click Message, type `Line one`, press Enter, type `Line two`. Click "Send".
    - expect: The `innerText` of the Message line has a line break between "Line one" and "Line two" (compare without whitespace normalization)

#### 3.5. An empty form is submitted and only this form shows a result

**File:** `tests/form-layouts/form-without-labels.spec.ts`

**Steps:**
  1. Open a fresh page. Click "Send" without filling anything.
    - expect: Result lines: "Recipient: (empty)", "Subject: (empty)", "Message: (empty)"
    - expect: The other five forms show no result
    - expect: Focus stays on "Send"
    - expect: No field of the form has `aria-invalid="true"`

#### 3.6. Enter in Recipient submits only this form

**File:** `tests/form-layouts/form-without-labels.spec.ts`

**Steps:**
  1. Open a fresh page. Fill Recipient with `Test Recipient`, then press Enter.
    - expect: Result lines: "Recipient: Test Recipient", "Subject: (empty)", "Message: (empty)"
    - expect: It is the only result on the page
    - expect: Focus stays on Recipient
    - expect: The URL is unchanged

#### 3.7. A shown result changes only after the next submit

**File:** `tests/form-layouts/form-without-labels.spec.ts`

**Steps:**
  1. Open a fresh page. Fill Message with `First message` and click "Send".
    - expect: Result lines: "Recipient: (empty)", "Subject: (empty)", "Message: First message"
  2. Fill Message with `Second message`. Do not submit.
    - expect: The result is the same as after step 1
  3. Click "Send".
    - expect: Result lines: "Recipient: (empty)", "Subject: (empty)", "Message: Second message"
  4. Click "Send" again.
    - expect: The lines are the same and the form still has exactly one result

#### 3.8. Tab and Shift+Tab follow the visual order

**File:** `tests/form-layouts/form-without-labels.spec.ts`

**Steps:**
  1. Open a fresh page. Click Recipient, then press Tab until "Send" is focused.
    - expect: Focus moves in this order, one control per press: Recipient, Subject, Message, "Send"
  2. Press Tab once more.
    - expect: Focus goes to Email of "Basic form"
  3. Open a fresh page. Focus "Send" without clicking it (`locator.focus()`), then press Shift+Tab until Recipient is focused.
    - expect: Focus moves in the reverse order, one control per press

#### 3.9. The form can be filled and submitted with the keyboard only

**File:** `tests/form-layouts/form-without-labels.spec.ts`

**Steps:**
  1. Open a fresh page. Click Recipient, then type the values and press the keys: `Test Recipient`, Tab, `Test Subject`, Tab, `Hello from a test.`, Tab.
    - expect: Focus is on "Send" and no result is shown
  2. Press Enter.
    - expect: Result lines: "Recipient: Test Recipient", "Subject: Test Subject", "Message: Hello from a test."
    - expect: Focus stays on "Send"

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

#### 4.3. An empty form is submitted and only this form shows a result

**File:** `tests/form-layouts/basic-form.spec.ts`

**Steps:**
  1. Open a fresh page. Click "Submit" without filling anything.
    - expect: Result lines: "Email: (empty)", "Password: (empty)", "Subscribe to newsletter: No"
    - expect: The other five forms show no result
    - expect: Focus stays on "Submit"
    - expect: No field of the form has `aria-invalid="true"`

#### 4.4. A malformed email is accepted

**File:** `tests/form-layouts/basic-form.spec.ts`

**Steps:**
  1. Open a fresh page. Fill Email with `not-an-email` and click "Submit".
    - expect: Result lines: "Email: not-an-email", "Password: (empty)", "Subscribe to newsletter: No"
    - expect: Email is not focused and does not have `aria-invalid="true"`

#### 4.5. Enter in Email submits only this form

**File:** `tests/form-layouts/basic-form.spec.ts`

**Steps:**
  1. Open a fresh page. Fill Email with `test.user@example.com`, then press Enter.
    - expect: Result lines: "Email: test.user@example.com", "Password: (empty)", "Subscribe to newsletter: No"
    - expect: It is the only result on the page
    - expect: Focus stays on Email
    - expect: The URL is unchanged

#### 4.6. A shown result changes only after the next submit

**File:** `tests/form-layouts/basic-form.spec.ts`

**Steps:**
  1. Open a fresh page. Fill Email with `first@example.com` and click "Submit".
    - expect: Result lines: "Email: first@example.com", "Password: (empty)", "Subscribe to newsletter: No"
  2. Fill Email with `second@example.com` and click the checkbox "Subscribe to newsletter". Do not submit.
    - expect: The result is the same as after step 1
  3. Click "Submit".
    - expect: Result lines: "Email: second@example.com", "Password: (empty)", "Subscribe to newsletter: Yes"
  4. Click "Submit" again.
    - expect: The lines are the same and the form still has exactly one result

#### 4.7. Tab and Shift+Tab follow the visual order

**File:** `tests/form-layouts/basic-form.spec.ts`

**Steps:**
  1. Open a fresh page. Click Email, then press Tab until "Submit" is focused.
    - expect: Focus moves in this order, one control per press: Email, Password, toggle, checkbox "Subscribe to newsletter", "Submit"
  2. Press Tab once more.
    - expect: Focus goes to First name of "Block form"
  3. Open a fresh page. Focus "Submit" without clicking it (`locator.focus()`), then press Shift+Tab until Email is focused.
    - expect: Focus moves in the reverse order, one control per press

#### 4.8. The form can be filled and submitted with the keyboard only

**File:** `tests/form-layouts/basic-form.spec.ts`

**Steps:**
  1. Open a fresh page. Click Email, then type the values and press the keys: `test.user@example.com`, Tab, `Secret123!`, Tab, Tab, Space, Tab.
    - expect: Focus is on "Submit" and no result is shown
  2. Press Enter.
    - expect: Result lines: "Email: test.user@example.com", "Password: (hidden, 10 characters)", "Subscribe to newsletter: Yes"
    - expect: Focus stays on "Submit"

#### 4.9. Clicking a visible label focuses its field

**File:** `tests/form-layouts/basic-form.spec.ts`

**Steps:**
  1. Open a fresh page. Click each label text (exact match) in turn: "Email", "Password".
    - expect: After each click, the field with that label is focused

#### 4.10. The checkbox is unchecked at the start and is switched by its label and by Space

**File:** `tests/form-layouts/basic-form.spec.ts`

**Steps:**
  1. Open a fresh page.
    - expect: The checkbox "Subscribe to newsletter" is unchecked
  2. Click the label text "Subscribe to newsletter" twice.
    - expect: The checkbox is checked after the first click and unchecked after the second
  3. Focus the checkbox and press Space twice.
    - expect: The checkbox is checked after the first press and unchecked after the second
    - expect: No result is shown

#### 4.11. A password is hidden at first and can be shown and hidden again

**File:** `tests/form-layouts/basic-form.spec.ts`

**Steps:**
  1. Open a fresh page. Fill Password with `Secret123!`.
    - expect: The field has `type="password"` and the toggle has `aria-pressed="false"`
  2. Click the toggle.
    - expect: The field has `type="text"`, the toggle has `aria-pressed="true"`, the value is still `Secret123!`
  3. Click the toggle again.
    - expect: The field has `type="password"`, the toggle has `aria-pressed="false"`, the value is still `Secret123!`

#### 4.12. The password toggle works from the keyboard and does not submit the form

**File:** `tests/form-layouts/basic-form.spec.ts`

**Steps:**
  1. Open a fresh page. Click Password, type `Secret123!`, press Tab.
    - expect: The toggle is focused
  2. Press Space twice, then Enter twice.
    - expect: Each press switches the field: `type` is "text", "password", "text", "password", and `aria-pressed` is "true", "false", "true", "false"
    - expect: After each press the value is still `Secret123!`, focus is on the toggle and no result is shown

#### 4.13. The result never contains the password itself (data-driven)

**File:** `tests/form-layouts/basic-form.spec.ts`

| Password when submitted | `type` after the submit |
| --- | --- |
| hidden | `password` |
| shown with the toggle | `text` |

**Steps:**
  1. Open a fresh page. Fill Password with `Secret123!`. In the "shown" row click the toggle. Click "Submit".
    - expect: Result lines: "Email: (empty)", "Password: (hidden, 10 characters)", "Subscribe to newsletter: No"
    - expect: The result does not contain `Secret123!`
    - expect: Password has the `type` from the table
  2. Only in the "shown" row: click the toggle again.
    - expect: Password has `type="password"` and the result is unchanged

#### 4.14. A one-character password is described in the singular

**Known bug: BUG-01**

**File:** `tests/form-layouts/basic-form.spec.ts`

**Steps:**
  1. Open a fresh page. Fill Password with `a` and click "Submit".
    - expect: The password line is "Password: (hidden, 1 character)"

#### 4.15. A password of spaces only is shown as empty

**Known bug: BUG-02**

**File:** `tests/form-layouts/basic-form.spec.ts`

**Steps:**
  1. Open a fresh page. Fill Password with three spaces and click "Submit".
    - expect: The password line is "Password: (empty)"

### 5. Block form

**Seed:** `tests/seed.spec.ts`

#### 5.1. Successful submit shows the submitted values

**File:** `tests/form-layouts/block-form.spec.ts`

**Steps:**
  1. Open a fresh page. Fill First name with `Test`, Last name with `User`, Email with `block.user@example.com` and Website with `https://example.com`. Click "Submit".
    - expect: The result has the title "Form submitted" and the lines "First name: Test", "Last name: User", "Email: block.user@example.com", "Website: https://example.com"
    - expect: The four fields keep their values
    - expect: The URL is unchanged

#### 5.2. An empty form is submitted and only this form shows a result

**File:** `tests/form-layouts/block-form.spec.ts`

**Steps:**
  1. Open a fresh page. Click "Submit" without filling anything.
    - expect: Result lines: "First name: (empty)", "Last name: (empty)", "Email: (empty)", "Website: (empty)"
    - expect: The other five forms show no result
    - expect: Focus stays on "Submit"
    - expect: No field of the form has `aria-invalid="true"`

#### 5.3. Malformed values are accepted (data-driven)

**File:** `tests/form-layouts/block-form.spec.ts`

| Field | Value | Result lines |
| --- | --- | --- |
| Email | `not-an-email` | "First name: (empty)", "Last name: (empty)", "Email: not-an-email", "Website: (empty)" |
| Website | `not a url` | "First name: (empty)", "Last name: (empty)", "Email: (empty)", "Website: not a url" |
| Website | `example.com` | "First name: (empty)", "Last name: (empty)", "Email: (empty)", "Website: example.com" |

**Steps:**
  1. Open a fresh page. Fill the field with the value and click "Submit".
    - expect: The result has the lines from the table
    - expect: The field is not focused and does not have `aria-invalid="true"`

#### 5.4. Enter in Website submits only this form

**File:** `tests/form-layouts/block-form.spec.ts`

**Steps:**
  1. Open a fresh page. Fill Website with `https://example.com`, then press Enter.
    - expect: Result lines: "First name: (empty)", "Last name: (empty)", "Email: (empty)", "Website: https://example.com"
    - expect: It is the only result on the page
    - expect: Focus stays on Website
    - expect: The URL is unchanged

#### 5.5. A shown result changes only after the next submit

**File:** `tests/form-layouts/block-form.spec.ts`

**Steps:**
  1. Open a fresh page. Fill Website with `https://first.example.com` and click "Submit".
    - expect: Result lines: "First name: (empty)", "Last name: (empty)", "Email: (empty)", "Website: https://first.example.com"
  2. Fill Website with `https://second.example.com`. Do not submit.
    - expect: The result is the same as after step 1
  3. Click "Submit".
    - expect: Result lines: "First name: (empty)", "Last name: (empty)", "Email: (empty)", "Website: https://second.example.com"
  4. Click "Submit" again.
    - expect: The lines are the same and the form still has exactly one result

#### 5.6. Tab and Shift+Tab follow the visual order

**File:** `tests/form-layouts/block-form.spec.ts`

**Steps:**
  1. Open a fresh page. Click First name, then press Tab until "Submit" is focused.
    - expect: Focus moves in this order, one control per press: First name, Last name, Email, Website, "Submit"
  2. Press Tab once more.
    - expect: Focus goes to Email of "Horizontal form"
  3. Open a fresh page. Focus "Submit" without clicking it (`locator.focus()`), then press Shift+Tab until First name is focused.
    - expect: Focus moves in the reverse order, one control per press

#### 5.7. The form can be filled and submitted with the keyboard only

**File:** `tests/form-layouts/block-form.spec.ts`

**Steps:**
  1. Open a fresh page. Click First name, then type the values and press the keys: `Test`, Tab, `User`, Tab, `test.user@example.com`, Tab, `https://example.com`, Tab.
    - expect: Focus is on "Submit" and no result is shown
  2. Press Space.
    - expect: Result lines: "First name: Test", "Last name: User", "Email: test.user@example.com", "Website: https://example.com"
    - expect: Focus stays on "Submit"

#### 5.8. Clicking a visible label focuses its field

**File:** `tests/form-layouts/block-form.spec.ts`

**Steps:**
  1. Open a fresh page. Click each label text (exact match) in turn: "First name", "Last name", "Email", "Website".
    - expect: After each click, the field with that label is focused

### 6. Horizontal form

**Seed:** `tests/seed.spec.ts`

#### 6.1. Successful submit shows the submitted values

**File:** `tests/form-layouts/horizontal-form.spec.ts`

**Steps:**
  1. Open a fresh page. Fill Email with `horizontal.user@example.com` and Password with `Secret123!`, click the checkbox "Remember me", click "Sign in".
    - expect: The result has the title "Form submitted" and the lines "Email: horizontal.user@example.com", "Password: (hidden, 10 characters)", "Remember me: Yes"
    - expect: Both text fields keep their values and the checkbox stays checked
    - expect: The URL is unchanged

#### 6.2. An empty form is submitted and only this form shows a result

**File:** `tests/form-layouts/horizontal-form.spec.ts`

**Steps:**
  1. Open a fresh page. Click "Sign in" without filling anything.
    - expect: Result lines: "Email: (empty)", "Password: (empty)", "Remember me: No"
    - expect: The other five forms show no result
    - expect: Focus stays on "Sign in"
    - expect: No field of the form has `aria-invalid="true"`

#### 6.3. A malformed email is accepted

**File:** `tests/form-layouts/horizontal-form.spec.ts`

**Steps:**
  1. Open a fresh page. Fill Email with `not-an-email` and click "Sign in".
    - expect: Result lines: "Email: not-an-email", "Password: (empty)", "Remember me: No"
    - expect: Email is not focused and does not have `aria-invalid="true"`

#### 6.4. Enter in Email submits only this form

**File:** `tests/form-layouts/horizontal-form.spec.ts`

**Steps:**
  1. Open a fresh page. Fill Email with `test.user@example.com`, then press Enter.
    - expect: Result lines: "Email: test.user@example.com", "Password: (empty)", "Remember me: No"
    - expect: It is the only result on the page
    - expect: Focus stays on Email
    - expect: The URL is unchanged

#### 6.5. A shown result changes only after the next submit

**File:** `tests/form-layouts/horizontal-form.spec.ts`

**Steps:**
  1. Open a fresh page. Fill Email with `first@example.com` and click "Sign in".
    - expect: Result lines: "Email: first@example.com", "Password: (empty)", "Remember me: No"
  2. Fill Email with `second@example.com` and click the checkbox "Remember me". Do not submit.
    - expect: The result is the same as after step 1
  3. Click "Sign in".
    - expect: Result lines: "Email: second@example.com", "Password: (empty)", "Remember me: Yes"
  4. Click "Sign in" again.
    - expect: The lines are the same and the form still has exactly one result

#### 6.6. Tab and Shift+Tab follow the visual order

**File:** `tests/form-layouts/horizontal-form.spec.ts`

**Steps:**
  1. Open a fresh page. Click Email, then press Tab until "Sign in" is focused.
    - expect: Focus moves in this order, one control per press: Email, Password, toggle, checkbox "Remember me", "Sign in"
  2. Press Tab once more.
    - expect: Focus moves out of the form
  3. Open a fresh page. Focus "Sign in" without clicking it (`locator.focus()`), then press Shift+Tab until Email is focused.
    - expect: Focus moves in the reverse order, one control per press

#### 6.7. The form can be filled and submitted with the keyboard only

**File:** `tests/form-layouts/horizontal-form.spec.ts`

**Steps:**
  1. Open a fresh page. Click Email, then type the values and press the keys: `test.user@example.com`, Tab, `Secret123!`, Tab, Tab, Space, Tab.
    - expect: Focus is on "Sign in" and no result is shown
  2. Press Enter.
    - expect: Result lines: "Email: test.user@example.com", "Password: (hidden, 10 characters)", "Remember me: Yes"
    - expect: Focus stays on "Sign in"

#### 6.8. Clicking a visible label focuses its field

**File:** `tests/form-layouts/horizontal-form.spec.ts`

**Steps:**
  1. Open a fresh page. Click each label text (exact match) in turn: "Email", "Password".
    - expect: After each click, the field with that label is focused

#### 6.9. The checkbox is unchecked at the start and is switched by its label and by Space

**File:** `tests/form-layouts/horizontal-form.spec.ts`

**Steps:**
  1. Open a fresh page.
    - expect: The checkbox "Remember me" is unchecked
  2. Click the label text "Remember me" twice.
    - expect: The checkbox is checked after the first click and unchecked after the second
  3. Focus the checkbox and press Space twice.
    - expect: The checkbox is checked after the first press and unchecked after the second
    - expect: No result is shown

#### 6.10. A password is hidden at first and can be shown and hidden again

**File:** `tests/form-layouts/horizontal-form.spec.ts`

**Steps:**
  1. Open a fresh page. Fill Password with `Secret123!`.
    - expect: The field has `type="password"` and the toggle has `aria-pressed="false"`
  2. Click the toggle.
    - expect: The field has `type="text"`, the toggle has `aria-pressed="true"`, the value is still `Secret123!`
  3. Click the toggle again.
    - expect: The field has `type="password"`, the toggle has `aria-pressed="false"`, the value is still `Secret123!`

#### 6.11. The password toggle works from the keyboard and does not submit the form

**File:** `tests/form-layouts/horizontal-form.spec.ts`

**Steps:**
  1. Open a fresh page. Click Password, type `Secret123!`, press Tab.
    - expect: The toggle is focused
  2. Press Space twice, then Enter twice.
    - expect: Each press switches the field: `type` is "text", "password", "text", "password", and `aria-pressed` is "true", "false", "true", "false"
    - expect: After each press the value is still `Secret123!`, focus is on the toggle and no result is shown

#### 6.12. The result never contains the password itself (data-driven)

**File:** `tests/form-layouts/horizontal-form.spec.ts`

| Password when submitted | `type` after the submit |
| --- | --- |
| hidden | `password` |
| shown with the toggle | `text` |

**Steps:**
  1. Open a fresh page. Fill Password with `Secret123!`. In the "shown" row click the toggle. Click "Sign in".
    - expect: Result lines: "Email: (empty)", "Password: (hidden, 10 characters)", "Remember me: No"
    - expect: The result does not contain `Secret123!`
    - expect: Password has the `type` from the table
  2. Only in the "shown" row: click the toggle again.
    - expect: Password has `type="password"` and the result is unchanged

#### 6.13. A one-character password is described in the singular

**Known bug: BUG-01**

**File:** `tests/form-layouts/horizontal-form.spec.ts`

**Steps:**
  1. Open a fresh page. Fill Password with `a` and click "Sign in".
    - expect: The password line is "Password: (hidden, 1 character)"

#### 6.14. A password of spaces only is shown as empty

**Known bug: BUG-02**

**File:** `tests/form-layouts/horizontal-form.spec.ts`

**Steps:**
  1. Open a fresh page. Fill Password with three spaces and click "Sign in".
    - expect: The password line is "Password: (empty)"

### 7. Whole page

**Seed:** `tests/seed.spec.ts`

#### 7.1. The page shows six named forms and no result

**File:** `tests/form-layouts/page.spec.ts`

**Steps:**
  1. Open a fresh page.
    - expect: The page heading "Form Layouts" is visible (`formLayoutsPage.heading`)
    - expect: There are exactly six forms: "Inline form", "Using the Grid", "Form without labels", "Basic form", "Block form", "Horizontal form". Their order is not checked here: the Tab scenarios of each form cover it (1.7, 2.9, 3.8, 4.7, 5.6)
    - expect: No form shows a result

#### 7.2. Submitting a form does not change the other forms

**File:** `tests/form-layouts/page.spec.ts`

Prepared values, also used in 7.4:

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

#### 7.3. Password visibility is separate for each form

**File:** `tests/form-layouts/page.spec.ts`

**Steps:**
  1. Open a fresh page. Fill Password with `Secret123!` in "Using the Grid", "Basic form" and "Horizontal form". Click the toggle of "Basic form".
    - expect: Password of "Basic form" has `type="text"`; the other two have `type="password"`

#### 7.4. Reload restores the starting state

**File:** `tests/form-layouts/page.spec.ts`

**Steps:**
  1. Open a fresh page. Enter the prepared values from 7.2. In "Basic form" fill Password with `Secret123!` and click the toggle. Click "Submit" in "Inline form" and "Submit" in "Block form".
    - expect: Two results are shown and Password of "Basic form" has `type="text"`
  2. Reload the page.
    - expect: No result is shown
    - expect: All text fields are empty and all checkboxes are unchecked
    - expect: "Standard" is selected and "Express" is not
    - expect: Password of "Basic form" has `type="password"`
