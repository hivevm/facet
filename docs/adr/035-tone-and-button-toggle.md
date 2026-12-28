# ADR 035: A tone for actions that destroy, a button that toggles, a filled icon button in every design
Status: accepted (2026-12-28)

Brood shows actions that remove what cannot be had back, Remove, End, Stop, in its danger color beside actions that do not destroy
(issue #43). facet's buttons had variants, but no tone: `h5-tag` takes one by meaning (ADR 023), an action could not. Brood's composer
also needs Send, an icon alone that is the one action of the view, and Remote, a word that is on or off (issue #42). Compact's icon
button had `standard` only, and `h5-button` no state.

## Decisions
- **`tone="error"`** on `h5-button`, `h5-icon-button`, and `data-tone="error"` on an `<option>` of `h5-menu`, for an action that destroys
  or cannot be undone. A meaning, never a color, as the tone of `h5-tag`; any other value is none. Other tones can join later.
- **The tone colors what the variant colors.** The container of a filled and a tonal button, with the on-color of the error on it; the
  label of the others, and the outline of an outlined one; the icon of an icon button, its container where the variant has one; the label
  and icon of a menu item. Hover, pressed and focus follow the variant. Disabled, a button with a tone looks as any disabled button in
  Material and Carbon; Compact keeps its colors at the opacity of the whole component, as it does for a toggle that is on.
- **A toggle takes no tone.** On or off is a state, not an action that destroys.
- **Colors by design**, in `tones` of the specifications:

  | Design | filled, tonal | outlined, text, icon | menu item |
  |---|---|---|---|
  | Material | `error` with `on-error`; tonal in `error-container` with `on-error-container` | `error`, the outline too | `error` |
  | Compact | `error-strong` with `on-error` | `error`, the outline too | `error` |
  | Carbon | `button-danger-primary` with `text-on-color`, as the danger buttons of Carbon | `text-error`, the outline too | `text-error`; with the keyboard on it `button-danger-primary` with `text-on-color`, as the danger item of Carbon |

- **New roles.** Compact gets `error-strong` (error 40 in light and dark) and `on-error` (error 100), as `accent-strong` and `on-accent`:
  `error` is tone 70 in dark, too light for a container with white text. Carbon gets `button-danger-primary`, red 60 in every theme, as
  in Carbon: `support-error` is red 50 in Gray 100, which has 3.35:1 only with white; red 60 has 5.0:1. The theme pages and the theme editor show them.
- **`h5-button` takes `toggle` and `pressed`**, as the icon button (ADR 019): a press, Enter and Space flip it and fire `change`,
  `preventDefault()` keeps it, the inner button has `aria-pressed`. The behavior was shared already.
  - **Material**, as the toggle buttons of Material 3: off as the variant, `filled` in `surface-container`; on, `filled` and `elevated`
    in `primary`, `tonal` and `text` in `secondary`, `outlined` in `inverse-surface`.
  - **Compact**: on in `accent-strong` with `on-accent` and an outline in `accent`, for every variant; off, `filled` and `tonal` look
    `outlined`, as they look on otherwise. `accent-strong` has 2.0 to 2.4:1 only against the dark page; the outline in `accent` has 3:1.
  - **Carbon**: on in `text-primary` with `text-inverse`, as the icon button and the selected segment; off, primary and secondary look
    tertiary.
  - In forced colors, a toggle that is on has an inner outline in `Highlight`, as the icon button.
- **`filled` for the icon button in Compact and Carbon**, which had `standard` only: Compact in `accent-strong` with `on-accent`, as its filled
  button; Carbon in `button-primary` with `text-on-color`, as the primary icon button, with an inner line in `focus-inset` on focus, as the
  focus color is the color of `button-primary`. A toggle shows `standard` while it is off, so that on stays distinct. `tonal` and
  `outlined` still look `standard` there.
- **Checked.** `test/theme.test.ts` checks every color pair of the tones, the toggles that are on and the filled icon button in every theme
  and preset, light and dark: text 4.5:1, an icon or an outline 3:1, and a toggle that is on 3:1 against the page by its outline or its
  container (WCAG 1.4.11). `test/buttons.browser.test.ts` checks in Chromium, Firefox and WebKit that the colors reach the parts, and the
  state, the events and `aria-pressed` of the toggle. The page of every component that axe checks (ADR 033) has them all.

## Consequences
- An action that destroys stands apart from the others in a row and in a menu, in every design.
- Brood's Send, Remote, Remove, End and Stop can be facet's.
- The theme editor and the theme pages show two more roles in Compact and one in Carbon.
