# ACC-virtual-screen-reader: The items of issue #30 with a virtual screen reader in the browser tests

- **Status:** 🟡 proposed
- **Date:** 2027-01-01
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `test/virtual-screen-reader.browser.test.ts`, `test/browser/virtual-screen-reader.ts`, `test/screen-reader/items.ts`, `test/screen-reader/serve.ts`, `test/screen-reader/README.md`, `package.json`

## Context

ACC-checked-by-machines has NVDA and VoiceOver go through the items of issue #30. A real screen
reader needs a desktop, runners of macOS and Windows, and half an hour. So it runs in a workflow of
its own, every two months and by hand, not in a pull request. A change that breaks an item is
found within two months, unless someone starts the workflow.

Nobody on the project can check with a screen reader by hand: there is no Windows machine and no
Mac at hand. Between two runs of the workflow, nothing listens to the items.

Guidepup also has a virtual screen reader, `@guidepup/virtual-screen-reader` (MIT). It runs in the
page, reads the DOM, and says what it finds as a screen reader would, with the same commands as
Guidepup's NVDA and VoiceOver. It needs no desktop: it runs in the headless Chromium of the browser
tests, in seconds.

It is not NVDA or VoiceOver. A first run of the seven items found two gaps of its own:

- It computes names and descriptions from the attributes alone, with `dom-accessibility-api`. A
  control in a shadow root gets the name of its host by ARIA element reflection
  (ACC-names-from-page), which it does not read. The accessibility tree of Chromium has the name
  (`test/aria.browser.test.ts`).
- It follows the focus by `focusin` on the page. A move of the focus inside one shadow root does
  not reach the page: the event stops at the shadow root, as it would be retargeted to the same
  host. So it says nothing of an arrow key in a segmented button, or of Tab to the clear button
  of a field and back.

The same run showed that the pattern of item 4 matched "not invalid".

## Decision

We will check the items of issue #30 with Guidepup's virtual screen reader in the browser tests.

It runs in Chromium, in every design and headless. The browser tests run with `bun test`, and
for a pull request that is ready for review (OPS-tests-in-two-gate-jobs).

1. **A development dependency.** `@guidepup/virtual-screen-reader`, MIT, is not in the packages.
   `test/browser/virtual-screen-reader.ts` is the entry of its bundle. The test builds it and puts
   it into the page.
2. **The same items.** The test reads `test/screen-reader/items.ts`, as the Guidepup test does.
   It starts on the button "Start" and does the steps with the keys of Playwright, and the
   reading key with the virtual screen reader's `next`. Both tests match the phrases with the same
   `meets`.
3. **Its gaps are listed.** Where the virtual screen reader does not say what facet gives,
   `except.virtual` names it, with the reason. A reason is a gap of the library, with the proof
   of clause 15 of ACC-checked-by-machines.
4. **A gap that closes fails.** An expectation under `except.virtual` that the virtual screen
   reader meets fails the test, so that the exception goes. Every other expectation has to be met.
5. **Patterns that say what they mean.** A pattern matches the name and the role in either order,
   as screen readers differ in it. The patterns of item 4 and item 5 do not match "not invalid" or
   "not checked". Item 6 accepts "disabled" beside "dimmed" and "unavailable".
6. **A guide for the real check.** `test/screen-reader/README.md` says how to start the workflow
   of ACC-checked-by-machines by hand. It says how to run Guidepup on a Mac or a Windows machine,
   and how a person checks by hand. The first page of `test/screen-reader/serve.ts` lists the
   items, their steps, and what has to be said, from `items.ts`.

**Out of scope:** the real screen readers, their workflow, and their schedule, which
ACC-checked-by-machines decides and this keeps. The virtual screen reader does not replace them,
and the workflow does not become part of a pull request.

## Latitude

None.

## Alternatives considered

- **Nothing between two runs of the workflow** — a broken item is found within two months.
- **The workflow in every pull request** — half an hour on runners of macOS and Windows, which
  often wait for hours; ACC-checked-by-machines rejected it.
- **Only the accessibility tree of Chromium** — `test/aria.browser.test.ts` already reads names
  and roles there. It checks no sequence of keys and nothing that a live region says, as the
  message of a pattern.
- **Separate expectations for the virtual screen reader** — a second list to keep in step with
  the first. One list, with its gaps marked, keeps the items the same for all.
- **The virtual screen reader in Firefox and WebKit too** — it reads the DOM, which the engines
  share; their accessibility trees, where they differ, it does not read.
- **Fake focus events for moves inside a shadow root** — the test would then check what it feeds
  the library, not what a page does.

## Sources / Prior art

- [Guidepup Virtual Screen Reader](https://github.com/guidepup/virtual-screen-reader),
  0.38.0, and its source: the name by `dom-accessibility-api`, the focus by `focusin` on the
  container.
- [DOM Standard, dispatching events](https://dom.spec.whatwg.org/#concept-event-dispatch): an
  event whose target and related target retarget to the same node does not go beyond it.
- The run of 2027-01-01 of `screen-readers.yml`: NVDA met each expectation that the virtual
  screen reader misses for the two gaps, in Chromium or in Firefox, in every design.

## Consequences

- Positive: a change that takes a role, a state, a value, or a message from an item fails its pull
  request. A pattern that matched too much was found. A person with a screen reader has a list to
  follow.
- Negative / trade-offs: a development dependency more, and about half a minute in the browser
  tests. What the virtual screen reader says is not what a person hears. Names and descriptions
  by element reflection and moves inside a shadow root stay for the real screen readers: of item
  1 it checks nothing.
- Follow-ups: drop an exception when the library reads element reflection or follows the focus
  inside a shadow root; a new item of `items.ts` is checked by both.

## Enforcement

`test/virtual-screen-reader.browser.test.ts` goes through every item of `items.ts` in every design
and headless, and fails on an expectation not met, or on one met that `except.virtual` lists.
