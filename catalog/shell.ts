/**
 * Frame of the catalog pages: navigation in narrow windows, selection of design, theme and
 * light/dark.
 */
import type { SegmentedButtonElement } from '../components/controls/segmented-button/element';
import type { SnackbarElement } from '../components/widgets/snackbar/element';
import type { TabsElement } from '../components/containers/tabs/element';
import type { SelectElement } from '../components/controls/select/element';
import { BASELINE, type NamedTheme, type ThemeSystem } from './themes/common';
import { carbonThemes } from './themes/carbon';
import { compactThemes } from './themes/compact';
import { materialThemes } from './themes/material';

/** Design of this page, or none. Every page exists once per design, the frame included. */
export const design = document.documentElement.dataset.design as 'material' | 'compact' | 'carbon' | 'headless';
/** No design has no themes: the system gives the colors. */
const NONE: ThemeSystem<NamedTheme> = { file: '', presets: [], parse: () => undefined, toCss: () => '', palettes: () => ({}) };
/** Themes belong to a design: they have their own roles, settings and presets. */
export const themes: ThemeSystem<NamedTheme> = { material: materialThemes, compact: compactThemes, carbon: carbonThemes, headless: NONE }[design] as ThemeSystem<any>;

const menu = document.querySelector<HTMLElement>('#menu')!;

function openMenu(open: boolean) {
  document.body.classList.toggle('nav-open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.addEventListener('click', () => openMenu(!document.body.classList.contains('nav-open')));
document.querySelector('#scrim')!.addEventListener('click', () => openMenu(false));
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || !document.body.classList.contains('nav-open')) return;
  openMenu(false);
  menu.focus();
});

/** Tells people what just happened. */
export const notify = (message: string) => document.querySelector<SnackbarElement>('#snackbar')!.show(message);

/**
 * Also read by the inline scripts in generate.ts: EARLY applies mode and css before the first
 * paint, the start page uses design.
 */
const KEY = 'h5-catalog';
const MODES = ['light dark', 'light', 'dark'];
interface State { mode: string; selected: string; saved: NamedTheme[] }

/** Everything in the storage, including the themes of the other design. */
function stored(): { mode?: string; design?: string; part?: string; collapsed?: string[]; themes: Record<string, any> } {
  let data: any;
  // Storage may be blocked, for example for files opened locally.
  try { data = JSON.parse(localStorage.getItem(KEY) ?? '{}'); } catch {}
  // Before themes were kept per design, there were only those of Material.
  const { mode, design, part, collapsed, themes, selected, saved, css } = data ?? {};
  return { mode, design, part, collapsed: Array.isArray(collapsed) ? collapsed : [], themes: themes ?? { material: { selected, saved, css } } };
}
function store(patch: object) {
  try { localStorage.setItem(KEY, JSON.stringify({ ...stored(), ...patch })); } catch {}
}

function load(): State {
  const { mode, themes: all } = stored();
  const own = all[design];
  const saved = (Array.isArray(own?.saved) ? own.saved : []).map(themes.parse).filter(Boolean) as NamedTheme[];
  const known = [...themes.presets, ...saved].some((t) => t.name === own?.selected);
  return { mode: MODES.includes(mode!) ? mode! : MODES[0]!, selected: known ? own.selected : BASELINE, saved };
}

let state = load();
/** None without a design. */
const picker = document.querySelector<SelectElement>('#theme');
const mode = document.querySelector<SegmentedButtonElement>('#mode')!;
const designs = document.querySelector<SegmentedButtonElement>('#design-switch')!;
const listeners: (() => void)[] = [];

/** Undefined for the baseline, which has fixed values. */
export const selectedTheme = (): NamedTheme | undefined =>
  [...themes.presets, ...state.saved].find((t) => t.name === state.selected);
export const isSaved = (name: string) => state.saved.some((t) => t.name === name);
/** Called after every change of theme or mode, also from other tabs. */
export const onThemeChange = (listener: () => void) => { listeners.push(listener); };

/** Shows a theme without selecting it. Undefined shows the baseline. */
export function show(theme: NamedTheme | undefined): string {
  let style = document.querySelector<HTMLStyleElement>('#theme-css');
  if (!style) {
    style = document.createElement('style');
    style.id = 'theme-css';
  }
  document.head.append(style); // Last, so that it overrides the baseline.
  const css = theme ? themes.toCss(theme) : '';
  style.textContent = css;
  return css;
}

function render() {
  const group = (label: string, themes: string[]) => {
    const el = document.createElement('optgroup');
    el.label = label;
    el.append(...themes.map((name) => new Option(name, name)));
    return el;
  };
  picker?.replaceChildren(group('Presets', [BASELINE, ...themes.presets.map((t) => t.name)]));
  if (state.saved.length) picker?.append(group('Saved', state.saved.map((t) => t.name)));
  if (picker) picker.value = state.selected;
  document.documentElement.style.colorScheme = state.mode;
  mode.value = state.mode;
  designs.value = design;
  const css = show(selectedTheme());
  listeners.forEach((listener) => listener());
  return css;
}

function change(patch: Partial<State>) {
  state = { ...state, ...patch };
  const css = render();
  const { mode, selected, saved } = state;
  store({ mode, themes: { ...stored().themes, [design]: { selected, saved, css } } });
}

export function saveTheme(theme: NamedTheme) {
  const saved = state.saved.some((t) => t.name === theme.name)
    ? state.saved.map((t) => (t.name === theme.name ? theme : t))
    : [...state.saved, theme];
  change({ saved, selected: theme.name });
}
export function deleteTheme(name: string) {
  change({ saved: state.saved.filter((t) => t.name !== name), selected: BASELINE });
}

picker?.addEventListener('change', () => change({ selected: picker.value }));
mode.addEventListener('change', () => change({ mode: mode.value }));
/** Section at the top of the content. Empty at the start of the page. */
function currentSection(): string {
  const top = document.querySelector('#main')!.getBoundingClientRect().top + 80;
  const section = [...document.querySelectorAll('#main section')].filter((s) => s.getClientRects().length && s.getBoundingClientRect().top <= top).at(-1);
  return section ? `#${section.id}` : '';
}
/**
 * Opens the same page, at the same section, in the other design. Pages that a design does not have
 * lead to the page of their category.
 */
designs.addEventListener('change', () => {
  store({ design: designs.value });
  location.href = designs.dataset[designs.value] + currentSection();
});

function refresh() {
  state = load();
  render();
}
addEventListener('storage', (e) => { if ((e as StorageEvent).key === KEY) refresh(); });
// Going back can show the page as it was left, with the other design selected.
addEventListener('pageshow', (e) => { if ((e as PageTransitionEvent).persisted) refresh(); });
render();

/**
 * The two parts of a page, in tabs: what the framework decides, and what the design does. The part
 * chosen last is shown on the next page too, unless the address names a section of the other.
 */
const parts = document.querySelector<TabsElement>('#parts');
if (parts) {
  const show = (part: string) => {
    parts.value = part;
    for (const list of document.querySelectorAll<HTMLElement>('.toc [data-part]')) list.hidden = list.dataset.part !== part;
  };
  const follow = async () => {
    const target = document.getElementById(location.hash.slice(1)), part = target?.closest<HTMLElement>('#parts > [slot]')?.slot;
    if (!part) return;
    show(part);
    await parts.updateComplete;
    target!.scrollIntoView();
  };
  show(stored().part === 'framework' ? 'framework' : 'design');
  void follow();
  addEventListener('hashchange', follow);
  // WebKit leaves what gets the focus behind the tabs, against the scroll-padding of style.css.
  parts.addEventListener('focusin', (e) => {
    const target = e.composedPath()[0] as HTMLElement, list = parts.renderRoot.querySelector('[part="list"]')!;
    if (!(e.target as HTMLElement).closest('#parts > [slot]')) return;
    if (target.getBoundingClientRect().top < list.getBoundingClientRect().bottom) target.scrollIntoView({ block: 'nearest' });
  });
  parts.addEventListener('change', (e) => {
    // The changes of the samples in the tabs come up here too.
    if (e.target !== parts) return;
    show(parts.value);
    store({ part: parts.value });
    // A section in the address would open its part again on a reload.
    history.replaceState(null, '', location.pathname + location.search);
    // The other part starts at its top, not where this one was scrolled to.
    const top = document.querySelector('#main')!.getBoundingClientRect().top;
    if (parts.getBoundingClientRect().top < top) void parts.updateComplete.then(() => parts.scrollIntoView());
  });
}

/**
 * The name of a category in the navigation leads to its page, the button beside it shows and hides
 * its pages. Closed categories are stored for the next page, the script COLLAPSED in generate.ts
 * applies them.
 */
for (const group of document.querySelectorAll<HTMLElement>('#navigation .category')) {
  const button = group.querySelector<HTMLButtonElement>('.expand')!, list = group.querySelector('ul')!;
  button.addEventListener('click', () => {
    const open = list.hidden, category = group.dataset.category!, others = stored().collapsed!.filter((c) => c !== category);
    list.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
    store({ collapsed: open ? others : [...others, category] });
  });
}
