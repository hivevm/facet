# ADR 008: Texts and languages
Status: accepted (2026-12-25)

- Behaviors report problems as codes with their details, not as text: `{ code: 'required' }`, `{ code: 'after', limit }`, see
  `components/shared/problem.ts`. An own error of the application, `error`, is the code `custom` with its text as it is.
- Every text of the components is in one table, `components/shared/messages.ts`: errors, buttons, headlines and names for screen readers.
  English is built in. Projects add languages with `defineMessages(lang, …)` from `@hivevm/facet/messages`.
  A missing text comes from the base language, then from English.
- The binding writes the texts, with the controller `components/shared/texts.ts` in `protected texts`. It takes the language from the
  `lang` of the component or of the closest element around it, also outside of a shadow root, otherwise from the browser.
  Components update when the table changes. A change of `lang` alone shows on their next update.
- Dates, times and numbers are written by `Intl` with the locale of the component. Only the placeholders of a date pattern
  (`DD/MM/YYYY`) are texts, `dateFields`.
- Designs take texts from the binding as well, for example `cancel` and `ok` of the Material dialogs.
- `test/architecture.test.ts` looks for texts outside of the table: names for screen readers, text in templates and returned messages.
  It recognizes the usual forms, not every one.
