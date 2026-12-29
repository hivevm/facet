# ARCH-form-value-at-once: A component gives the form its value as soon as a property is set

- **Status:** 🟢 accepted
- **Date:** 2026-12-28
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/shared/facet-element.ts`, `test/browser/`, `test/*.browser.test.ts`, `package.json`, every form-associated component

## Context

A component in a form must behave there as a native control (G-2). The components gave the form
their value and validity in `updated()`, after the asynchronous update of Lit. A script that set
`value` and then called `form.requestSubmit()` or `checkValidity()` in the same task got the state
before: a required field that had been empty was still empty for the form, and the form was not
sent (issue #25). A native `<input>` updates its validity as soon as `value` is set. happy-dom,
which runs the other tests, does not send forms of form-associated elements.

## Decision

We will give the form the value and validity of a component in the setter of its property, as a
native control does, and test it in real browsers.

1. **At once, as a native control.** Setting any property of a connected, form-associated
   component passes the properties to its behavior (`willUpdate`) and gives the form its value and
   validity (`formState`), in the setter itself. `FacetElement` does it in `requestUpdate`, which
   Lit calls from the setter of every property. After every update, `formState` runs again, now
   with the parts of the rendered component, where the browser shows a message.
2. **`formState()`** is the hook of each component: `submit` and `validate`, nothing else. What
   `updated()` did besides, such as opening a popover or moving the focus, stays there.
3. **Only when ready.** An element that the browser upgrades in the page is connected while its
   constructor still runs, before its behavior exists. So the form is told only after
   `connectedCallback`, which also tells it once: an element made by a script, with its value set
   before it is added, is valid as soon as it is in the form.
4. **Not for internal state.** Properties declared with `state: true` do not reach the form, and a
   change made while telling the form does not tell it again.
5. **Tests in a browser.** `test/browser/page.ts` builds the browser bundles, serves them on
   localhost, and opens them in Chromium, Firefox, and WebKit with Playwright (`playwright-core`, a
   development dependency). Tests named `*.browser.test.ts` use it. `test/forms.browser.test.ts`
   sets the values of components in every design and browser and sends the form in the same task.

**Out of scope:** when the tests in a browser run and whether a missing browser fails them, which
[OPS-tests-in-two-gate-jobs](OPS-tests-in-two-gate-jobs.md) decides.

## Latitude

None.

## Alternatives considered

- **The form state in `updated()`** — the first form, after Lit's update. A script had to await
  `updateComplete` before it checked or sent a form, which no native control asks (issue #25).
- **Only happy-dom** — no browsers to install. It does not send forms of form-associated
  elements, so the fault could not be tested.

## Sources / Prior art

- HTML, form-associated custom elements and `ElementInternals`:
  [the standard](https://html.spec.whatwg.org/multipage/custom-elements.html#form-associated-custom-elements).
- Lit, the reactive update cycle:
  [lifecycle](https://lit.dev/docs/components/lifecycle/#reactive-update-cycle).
- [Playwright](https://playwright.dev).

## Consequences

- Positive: the documentation no longer tells a page to await `updateComplete` before it checks
  or sends a form (G-2).
- Negative / trade-offs: a property set while the component is connected costs one more call of
  `willUpdate` and of `formState`. The browser tests need Playwright's browsers.
- Follow-ups: none.

## Enforcement

`test/forms.browser.test.ts`: the test that a value set by a script is valid and sent in the same
task, in every design and browser, and the test that an element made by a script, with its value
set before it is added, is valid at once, in every browser.

**Not mechanically decidable:** that `formState()` does only `submit` and `validate`, and that
`state: true` properties do not reach the form; the review reads each `formState()`.
