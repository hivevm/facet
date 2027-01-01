# ARCH-form-value-at-once: A component gives the form its value as soon as a property is set

- **Status:** 🟢 accepted
- **Date:** 2026-12-28
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/shared/facet-element.ts`, `test/browser/`, `test/*.browser.test.ts`, `package.json`, every form-associated component

## Context

A component in a form must behave there as a native control (G-2). A native `<input>` updates its
validity as soon as a script sets `value`. Lit updates a component asynchronously, after the task
that set a property. A component that tells the form in `updated()` therefore tells it too late
for a script that sets `value` and then calls `form.requestSubmit()` or `checkValidity()` in the
same task (issue #25).

`FacetElement`, in `components/shared/facet-element.ts`, is the base of every component. Lit
calls its `requestUpdate` from the setter of every property. happy-dom, which runs the other
tests, does not send forms of form-associated elements.

## Decision

We will give the form the value and validity of a component in the setter of its property, as a
native control does, and test it in real browsers.

1. **At once, as a native control.** Setting any property of a connected, form-associated
   component must pass the properties to its behavior (`willUpdate`) in the setter itself. The
   setter must also give the form its value and validity (`formState`).
   - `FacetElement` does it in `requestUpdate`, which Lit calls from the setter of every property.
   - After every update, `formState` runs again, now with the parts of the rendered component,
     where the browser shows a message.
2. **`formState()`** is the hook of each component. It must do `submit` and `validate`, nothing
   else. What `updated()` does besides, such as opening a popover or moving the focus, stays
   there.
3. **Only when ready.** An element that the browser upgrades in the page is connected while its
   constructor still runs, before its behavior exists.
   - `FacetElement` must tell the form only after `connectedCallback`.
   - `connectedCallback` also tells the form once. An element made by a script, with its value
     set before it is added, is then valid as soon as it is in the form.
4. **Not for internal state.** Properties declared with `state: true` must not reach the form. A
   change made while telling the form must not tell it again.
5. **Tests in a browser.** `test/browser/page.ts` builds the browser bundles, serves them on
   localhost, and opens them in Chromium, Firefox, and WebKit with Playwright.
   - `playwright-core` must be a development dependency.
   - Tests named `*.browser.test.ts` use the page.
   - `test/forms.browser.test.ts` sets the values of components in every design, headless, and
     every browser, and sends the form in the same task.

**Out of scope:** when the tests in a browser run and whether a missing browser fails them, which
[OPS-tests-in-two-gate-jobs](OPS-tests-in-two-gate-jobs.md) decides.

## Latitude

None.

## Alternatives considered

- **The form state in `updated()`,** the first form, after Lit's update. A script had to await
  `updateComplete` before it checked or sent a form, which no native control asks (issue #25).
- **Only happy-dom.** No browsers to install. It does not send forms of form-associated elements,
  so the fault could not be tested.

## Sources / Prior art

- HTML, form-associated custom elements and `ElementInternals`:
  [the standard](https://html.spec.whatwg.org/multipage/custom-elements.html#form-associated-custom-elements).
- Lit, the reactive update cycle:
  [lifecycle](https://lit.dev/docs/components/lifecycle/#reactive-update-cycle).
- [Playwright](https://playwright.dev).

## Consequences

- Positive: a page need not await `updateComplete` before it checks or sends a form (G-2).
- Negative / trade-offs: a property set while the component is connected costs one more call of
  `willUpdate` and of `formState`. The browser tests need Playwright's browsers.
- Follow-ups: none.

## Enforcement

`test/forms.browser.test.ts` keeps clauses 1, 3, and 5:

- `a value set by a script is valid and sent in the same task, in every design, headless and
  browser` (clauses 1 and 5);
- `an element made by a script, with its value set before it is added, is valid at once, in every
  browser` (clause 3).

**Not mechanically decidable:** that `formState()` does only `submit` and `validate` (clause 2),
and that `state: true` properties do not reach the form (clause 4). The review reads each
`formState()`.
