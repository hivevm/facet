# ARCH-texts-and-languages: Every text is in one table, and the binding writes it in the page's language

- **Status:** 🟢 accepted
- **Date:** 2026-12-25
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/shared/messages.ts`, `components/shared/texts.ts`, `components/shared/problem.ts`, `components/*/*/behavior.ts`, `components/*/*/element.ts`, `components/shared/<design>/`, every text a component shows or announces

## Context

When a page sets `lang`, the texts a component writes must be in that language where the project
has defined it, and in English otherwise (G-4). These texts are errors, buttons, headlines, and
names for screen readers (Q-1). A behavior knows neither Lit nor the DOM
([ARCH-behavior-apart-from-looks](ARCH-behavior-apart-from-looks.md)), and so neither the page nor
its language. Facet cannot ship every language, so a project must add its own.

## Decision

We will keep every text of the components in one table that projects extend by language, and let
the binding write the texts in the language of the component.

1. **Problems as codes.** Behaviors report problems as codes with their details, not as text:
   `{ code: 'required' }`, `{ code: 'after', limit }`, see `components/shared/problem.ts`. An own
   error of the application, `error`, is the code `custom` with its text as it is.
2. **One table.** Every text of the components is in one table, `components/shared/messages.ts`:
   errors, buttons, headlines, and names for screen readers. English is built in. Projects add
   languages with `defineMessages(lang, …)` from `@hivevm/facet/messages`. A missing text comes
   from the base language, then from English.
3. **The binding writes the texts**, with the controller `components/shared/texts.ts` in
   `protected texts`. It takes the language from the `lang` of the component or of the closest
   element around it, also outside of a shadow root, otherwise from the browser. Components update
   when the table changes. A change of `lang` alone shows on their next update.
4. **Dates, times, and numbers by `Intl`**, with the locale of the component. Only the
   placeholders of a date pattern (`DD/MM/YYYY`) are texts, `dateFields`.
5. **Designs too.** Designs take their texts from the binding as well, for example `cancel` and
   `ok` of the Material dialogs.
6. **Checked.** `test/architecture.test.ts` looks for texts outside of the table: names for screen
   readers, text in templates, and returned messages. It recognizes the usual forms, not every
   one.

**Out of scope:** which languages Facet ships besides English; the texts of the catalog.

## Latitude

None.

## Alternatives considered

- **Texts in each component, or as properties** — each component would carry its own texts and a
  project would translate them one by one, and names for screen readers would be missed.
- **Messages as text from the behaviors** — the behavior would need the language, which it cannot
  know without the DOM.
- **An i18n library** — such as `@lit/localize`; it needs a build step or loads per locale, more
  than a table of a few dozen texts asks.

## Sources / Prior art

- `Intl`, the ECMAScript Internationalization API:
  [MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl).
- HTML, the `lang` attribute:
  [the standard](https://html.spec.whatwg.org/multipage/dom.html#the-lang-and-xml:lang-attributes).
- [Lit, localization](https://lit.dev/docs/localization/overview/).

## Consequences

- Positive: a project translates Facet in one place (G-4); behaviors stay without the DOM and
  their problems are tested by code.
- Negative / trade-offs: a change of `lang` alone shows only on the next update of a component;
  the check of texts outside the table misses unusual forms.
- Follow-ups: none.

## Enforcement

`test/architecture.test.ts`, the test that texts are only in `shared/messages.ts`.
`test/messages.test.ts`: the English texts of the problems, the fallback of a language to its base
language and then to English, changes added to a language and reported, and the format of a date.
