/** Frame of the catalog pages: navigation in narrow windows, theme and light/dark selection. */
import '../components/checkbox/renderers/material';
import '../components/switch/renderers/material';
import '../components/select/renderers/material';
import '../components/icon-button/renderers/material';
import '../components/segmented-button/renderers/material';
import type { H5SegmentedButton } from '../components/segmented-button/renderers/material';
import '../components/snackbar/renderers/material';
import type { H5Snackbar } from '../components/snackbar/renderers/material';
import type { H5Select } from '../components/select/renderers/material';
import { BASELINE, PRESETS, parseTheme, toCss, type ThemeConfig } from './theme';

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
export const notify = (message: string) => document.querySelector<H5Snackbar>('#snackbar')!.show(message);

/** Also read by the inline script in generate.ts, which applies mode and css before the first paint. */
const KEY = 'h5-catalog';
const MODES = ['light dark', 'light', 'dark'];
interface State { mode: string; selected: string; saved: ThemeConfig[] }

function load(): State {
  let data: any;
  // Storage may be blocked, for example for files opened locally.
  try { data = JSON.parse(localStorage.getItem(KEY) ?? '{}'); } catch {}
  const saved = (Array.isArray(data?.saved) ? data.saved : []).map(parseTheme).filter(Boolean) as ThemeConfig[];
  const known = [...PRESETS, ...saved].some((t) => t.name === data?.selected);
  return { mode: MODES.includes(data?.mode) ? data.mode : MODES[0]!, selected: known ? data.selected : BASELINE, saved };
}

let state = load();
const picker = document.querySelector<H5Select>('#theme')!;
const mode = document.querySelector<H5SegmentedButton>('#mode')!;
const listeners: (() => void)[] = [];

/** Undefined for the baseline, which has fixed values. */
export const selectedTheme = (): ThemeConfig | undefined =>
  [...PRESETS, ...state.saved].find((t) => t.name === state.selected);
export const isSaved = (name: string) => state.saved.some((t) => t.name === name);
/** Called after every change of theme or mode, also from other tabs. */
export const onThemeChange = (listener: () => void) => { listeners.push(listener); };

/** Shows a theme without selecting it. Undefined shows the baseline. */
export function show(theme: ThemeConfig | undefined): string {
  let style = document.querySelector<HTMLStyleElement>('#theme-css');
  if (!style) {
    style = document.createElement('style');
    style.id = 'theme-css';
  }
  document.head.append(style); // Last, so that it overrides the baseline.
  const css = theme ? toCss(theme) : '';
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
  picker.replaceChildren(group('Presets', [BASELINE, ...PRESETS.map((t) => t.name)]));
  if (state.saved.length) picker.append(group('Saved', state.saved.map((t) => t.name)));
  picker.value = state.selected;
  document.documentElement.style.colorScheme = state.mode;
  mode.value = state.mode;
  const css = show(selectedTheme());
  listeners.forEach((listener) => listener());
  return css;
}

function change(patch: Partial<State>) {
  state = { ...state, ...patch };
  const css = render();
  try { localStorage.setItem(KEY, JSON.stringify({ ...state, css })); } catch {}
}

export function saveTheme(theme: ThemeConfig) {
  const saved = state.saved.some((t) => t.name === theme.name)
    ? state.saved.map((t) => (t.name === theme.name ? theme : t))
    : [...state.saved, theme];
  change({ saved, selected: theme.name });
}
export function deleteTheme(name: string) {
  change({ saved: state.saved.filter((t) => t.name !== name), selected: BASELINE });
}

picker.addEventListener('change', () => change({ selected: picker.value }));
mode.addEventListener('change', () => change({ mode: mode.value }));
addEventListener('storage', (e) => {
  if ((e as StorageEvent).key !== KEY) return;
  state = load();
  render();
});
render();
