/**
 * The items of the screen reader check of issue #30, each on a page of its own: what is on it, and
 * what a screen reader has to say. The expected phrases are patterns, as NVDA and VoiceOver say the
 * same with other words ("selected", "checked"; "dimmed", "unavailable"). Shared by the server,
 * which renders the pages, and the test, which goes through them (ACC-checked-by-machines).
 */

/**
 * What a user does on the page, after the screen reader is on its first element, a button "Start".
 */
export type Step =
  | { press: string }
  | { type: string }
  /**
   * The reading key of the screen reader (NVDA: Down arrow in browse mode, VoiceOver: VO+Right), as
   * often as given.
   */
  | { next: number };

/**
 * A phrase that has to be said, or one that must not. except: where a screen reader does not say it
 * although facet gives it, with the reason, by the project of playwright.config.ts, or virtual for
 * the virtual screen reader (ACC-virtual-screen-reader). The report shows it, the test does not
 * fail on it; the virtual one fails once it says it after all.
 */
export type Expectation = ({ said: RegExp } | { notSaid: RegExp }) & { why: string; except?: Record<string, string> };

export interface Item {
  id: number;
  title: string;
  body: string;
  steps: Step[];
  expect: Expectation[];
}

/**
 * Why the virtual screen reader does not say what NVDA and VoiceOver say of the same page: each is
 * a gap of the library, not of facet.
 */
const R = {
  reflect: 'the virtual screen reader computes names and descriptions from the attributes alone (dom-accessibility-api), not by ARIA element reflection, by which the control in the shadow root has them (test/aria.browser.test.ts)',
  focus: 'the virtual screen reader follows the focus by focusin on the page, which a move inside one shadow root does not reach: the event stops at the shadow root when it would only be retargeted to the same host',
};

const ICON = (d: string) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;

export const ITEMS: Item[] = [
  {
    id: 1, title: 'Name from the page',
    body: `<h5-field-text aria-label="Email"></h5-field-text>
      <span id="city-name">City</span><h5-field-text aria-labelledby="city-name"></h5-field-text>`,
    steps: [{ press: 'Tab' }, { press: 'Tab' }],
    expect: [
      { said: /\bEmail\b.*\b(edit|text)|\b(edit|text).*\bEmail\b/i, why: 'the field named by aria-label: "Email", a text field',
        except: { virtual: R.reflect } },
      { said: /\bCity\b.*\b(edit|text)|\b(edit|text).*\bCity\b/i, why: 'the field named by aria-labelledby: "City", a text field',
        except: { virtual: R.reflect } },
    ],
  },
  {
    id: 2, title: 'Supporting text and a description from the page',
    body: `<h5-field-text label="Phone" supporting="With the country code" aria-describedby="phone-hint"></h5-field-text>
      <p id="phone-hint">We call only about the delivery.</p>`,
    steps: [{ press: 'Tab' }],
    expect: [
      { said: /\bPhone\b/, why: 'the name "Phone"' },
      { said: /With the country code[\s\S]*We call only about the delivery/, why: 'the supporting text, then the description from the page',
        except: { virtual: R.reflect } },
    ],
  },
  {
    id: 3, title: 'Read-only field',
    // A native read-only input after it, to compare with: what a screen reader says of it is what
    // it says of read-only in that browser.
    body: `<h5-field-text label="Customer number" value="C-1042" readonly></h5-field-text>
      <label>Native field <input value="N-7" readonly></label>`,
    steps: [{ press: 'Tab' }, { press: 'Tab' }],
    expect: [
      { said: /\bCustomer number\b/, why: 'reached with Tab, by its name' },
      { said: /Customer number[^\n]*read[\s-]?only|read[\s-]?only[^\n]*Customer number/i, why: 'announced as read-only',
        except: { 'voiceover-webkit': 'VoiceOver in WebKit does not say read-only of a native <input readonly> either, the field beside it' } },
      { said: /C-?\s?1042/, why: 'its value is read' },
    ],
  },
  {
    id: 4, title: 'Pattern',
    body: '<h5-field-text label="Postcode" pattern="[0-9]{5}" title="5 digits, for example 10115"></h5-field-text><button>End</button>',
    steps: [{ press: 'Tab' }, { type: '12a' }, { press: 'Tab' }, { press: 'Shift+Tab' }],
    expect: [
      { said: /5 digits, for example 10115/, why: 'the message of the pattern, with the title of the field' },
      { said: /(?<!not )invalid/i, why: 'the field is announced as invalid when it is focused again',
        except: { virtual: R.focus } },
    ],
  },
  {
    id: 5, title: 'Segmented button with icons',
    body: `<h5-segmented-button label="Theme" value="dark">
        <option value="light">${ICON('M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z')}Light</option>
        <option value="dark">${ICON('M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9z')}Dark</option>
        <option value="system">${ICON('M3 4h18v12H3z')}System</option>
      </h5-segmented-button>
      <h5-segmented-button label="View" value="list">
        <option value="list" label="List">${ICON('M4 6h16v2H4zm0 5h16v2H4zm0 5h16v2H4z')}</option>
        <option value="grid" label="Grid">${ICON('M4 4h7v7H4zm9 0h7v7h-7zM4 13h7v7H4zm9 0h7v7h-7z')}</option>
      </h5-segmented-button>`,
    steps: [{ press: 'Tab' }, { press: 'ArrowRight' }, { press: 'Tab' }, { press: 'ArrowRight' }],
    expect: [
      { said: /\bDark\b.*\bradio|\bradio\b.*\bDark\b/i, why: 'the selected segment of "Theme", "Dark", as a radio button' },
      { said: /\bSystem\b/, why: 'the arrow key selects "System"', except: { virtual: R.focus } },
      { said: /\bList\b/, why: 'the segment with an icon alone by its name, "List"' },
      { said: /\bGrid\b/, why: 'the arrow key selects "Grid"', except: { virtual: R.focus } },
      { said: /(?<!not )\b(selected|checked)\b/i, why: 'the selected segment as selected' },
      { notSaid: /\bGrid\b[^\n]*\bGrid\b|\bList\b[^\n]*\bList\b/, why: 'a segment with an icon alone is named once: its tooltip is not read' },
    ],
  },
  {
    id: 6, title: 'Disabled segmented button with a reason',
    body: `<h5-segmented-button label="Size" value="m" disabled aria-describedby="size-why">
        <option value="s">S</option><option value="m">M</option><option value="l">L</option>
      </h5-segmented-button>
      <p id="size-why">The size is fixed for this product.</p>`,
    steps: [{ next: 8 }],
    expect: [
      { said: /\b(dimmed|unavailable|disabled)\b/i, why: 'announced as disabled' },
      // NVDA and VoiceOver do not say the description of a group they cannot focus: that the reason
      // describes the group, the accessibility tree of Chromium decides (test/aria.browser.test.ts,
      // "a disabled segmented button"). Here it is read after the group, as text of the page.
      { said: /The size is fixed for this product/, why: 'the reason from aria-describedby, read after the group' },
    ],
  },
  {
    id: 7, title: 'Select and menu named by the page',
    body: `<span id="fruit-name">Fruit</span>
      <h5-select aria-labelledby="fruit-name"><option value="apple">Apple</option><option value="pear">Pear</option></h5-select>
      <span id="order-actions">Order actions</span>
      <h5-menu aria-labelledby="order-actions">
        <h5-button slot="trigger">Actions</h5-button>
        <option value="copy">Copy</option><option value="cancel">Cancel order</option>
      </h5-menu>`,
    steps: [{ press: 'Tab' }, { press: 'Alt+ArrowDown' }, { press: 'Escape' }, { press: 'Tab' }, { press: 'Enter' }, { press: 'Escape' }],
    expect: [
      { said: /\bFruit\b.*\b(combo|pop-?up)|\b(combo|pop-?up).*\bFruit\b/i, why: 'the select: "Fruit", a combo box',
        except: { virtual: R.reflect } },
      { said: /\bApple\b/, why: 'the list, opened, with "Apple"', except: { virtual: R.focus } },
      { said: /\bActions\b.*\b(menu|pop-?up)/i, why: 'the button of the menu: "Actions", a menu button' },
      { said: /\bOrder actions\b/, why: 'the menu, opened, by the name from the page',
        except: { virtual: R.reflect, 'nvda-chromium': 'NVDA reads the name of a menu in Firefox, not in Chromium, whose accessibility tree has it (test/aria.browser.test.ts, "open, the menu")' } },
      { said: /\bCopy\b/, why: 'the first item of the menu, "Copy"' },
    ],
  },
];

/**
 * Whether the phrases meet an expectation: one phrase matches, or, for an order across phrases, all
 * of them in a row.
 */
export function meets(phrases: string[], e: Expectation) {
  const all = phrases.join('\n');
  return 'said' in e ? phrases.some((p) => e.said.test(p)) || e.said.test(all) : !phrases.some((p) => e.notSaid.test(p));
}

export const DESIGNS = ['material', 'compact', 'carbon'] as const;
export type Design = (typeof DESIGNS)[number];

/**
 * The page of an item, in a design. The title tells the screen reader which window is the browser.
 */
export const pageOf = (item: Item, design: Design) => `<!doctype html><html lang="en"><head><meta charset="utf-8">
<title>facet ${design}: ${item.id}. ${item.title}</title>
<link rel="stylesheet" href="/${design}/theme.css"><script type="module" src="/${design}/facet.js"></script>
<style>body { font-family: system-ui, sans-serif; margin: 2rem; } main { display: flex; flex-direction: column; align-items: flex-start; gap: 1rem; }</style>
</head><body><main><h1>${item.id}. ${item.title}</h1><button id="start">Start</button>
${item.body}
</main></body></html>`;
