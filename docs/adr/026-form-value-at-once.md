# ADR 026: The form learns a value at once
Status: accepted (2026-12-28)

Components in a form gave the form their value and validity in `updated()`, after the asynchronous update of Lit. A script that set `value`
and then called `form.requestSubmit()` or `checkValidity()` in the same task got the state before: a required field that had been empty was
still empty for the form, and the form was not sent (issue #25). A native `<input>` updates its validity as soon as `value` is set.

## Decisions
- **At once, as a native control.** Setting any property of a connected, form-associated component passes the properties to its behavior
  (`willUpdate`) and gives the form its value and validity (`formState`), in the setter itself. `FacetElement` does it in `requestUpdate`,
  which Lit calls from the setter of every property. After every update, `formState` runs again, now with the parts of the rendered component,
  where the browser shows a message.
- **`formState()`** is the hook of each component: `submit` and `validate`, nothing else. What `updated()` did besides, such as opening a popover
  or moving the focus, stays there.
- **Only when ready.** An element that the browser upgrades in the page is connected while its constructor still runs, before its behavior exists.
  So the form is only told after `connectedCallback`, which also tells it once: an element made by a script, with its value set before it is added,
  is valid as soon as it is in the form.
- **Not for internal state.** Properties declared with `state: true` do not reach the form, and a change made while telling the form does not tell
  it again.

## Tests in a browser
happy-dom does not send forms of form-associated elements. `test/browser/page.ts` builds the browser bundles, serves them on localhost and
opens them in Chromium, Firefox and WebKit with Playwright (`playwright-core`, a development dependency). Tests named `*.browser.test.ts` use it;
a browser that Playwright does not find is skipped. `test/forms.browser.test.ts` sets the values of eight components in every design and browser
and sends the form in the same task.

## Consequences
- The documentation no longer needs to tell a page to await `updateComplete` before it checks or sends a form.
- A property set while the component is connected costs a call of `willUpdate` and of `formState` more.
