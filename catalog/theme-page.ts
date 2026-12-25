/** Theme page: configure, preview, save and export a theme. The settings differ per design, see EDITORS. */
import { deleteTheme, design, isSaved, notify, onThemeChange, saveTheme, selectedTheme, show, themes } from './shell';
import { BASELINE, isReservedBy, type NamedTheme } from './themes/common';
import type { CompactTheme, Neutral } from './themes/compact';
import { OVERRIDES, palettes, type Override, type Style, type ThemeConfig } from './themes/material';
import type { CheckboxElement } from '../components/checkbox/element';
import type { ColorFieldElement } from '../components/color-field/element';
import '../components/color-field/renderers/material';
import '../components/color-field/renderers/compact';
import type { DialogElement } from '../components/dialog/element';
import '../components/dialog/renderers/material';
import '../components/dialog/renderers/compact';
import type { MenuActionDetail } from '../components/menu/element';
import '../components/menu/renderers/material';
import '../components/menu/renderers/compact';
import '../components/badge/renderers/material';
import '../components/badge/renderers/compact';
import '../components/chip/renderers/material';
import '../components/chip/renderers/compact';
import '../components/date-field/renderers/material';
import '../components/date-field/renderers/compact';
import '../components/progress/renderers/material';
import '../components/progress/renderers/compact';
import '../components/radio-group/renderers/material';
import '../components/radio-group/renderers/compact';
import type { SelectElement } from '../components/select/element';
import '../components/slider/renderers/material';
import '../components/slider/renderers/compact';
import '../components/tabs/renderers/material';
import '../components/tabs/renderers/compact';
import '../components/text-area/renderers/material';
import '../components/text-area/renderers/compact';
import '../components/time-field/renderers/material';
import '../components/time-field/renderers/compact';
import type { TextFieldElement } from '../components/text-field/element';
import '../components/text-field/renderers/material';
import '../components/text-field/renderers/compact';

const $ = <T extends Element>(q: string) => document.querySelector<T>(q)!;
const form = $<HTMLFormElement>('#config');
const name = $<TextFieldElement>('#name');
const status = $<HTMLElement>('#status');
const remove = $<HTMLElement>('#delete');
const output = $<HTMLElement>('#export');
/** The page is generated with the baseline file as its export. */
const baselineCss = output.textContent!;

/** Settings of a design. */
interface Editor<T extends NamedTheme> {
  /** Settings that come closest to the baseline. */
  start: T;
  read(name: string): T;
  write(theme: T): void;
  /** After every change of a setting. */
  sync?(): void;
  /** Shows what only this design has. Undefined: the baseline. */
  draw?(theme: T | undefined): void;
}

function materialEditor(): Editor<ThemeConfig> {
  const source = $<ColorFieldElement>('#source'), style = $<SelectElement>('#style'), contrast = $<SelectElement>('#contrast');
  const own = (key: Override) => ({ on: $<CheckboxElement>(`#own-${key}`), color: $<ColorFieldElement>(`#own-${key}-color`) });
  return {
    start: { name: BASELINE, source: '#6750a4', style: 'tonal-spot', contrast: 0, overrides: {} },
    read(name) {
      const overrides: ThemeConfig['overrides'] = {};
      for (const key of OVERRIDES) if (own(key).on.checked) overrides[key] = own(key).color.value;
      return { name, source: source.value, style: style.value as Style, contrast: Number(contrast.value), overrides };
    },
    write(theme) {
      source.value = theme.source;
      style.value = theme.style;
      contrast.value = String(theme.contrast);
      for (const key of OVERRIDES) {
        const { on, color } = own(key);
        on.checked = key in theme.overrides;
        color.disabled = !on.checked;
        color.value = theme.overrides[key] ?? theme.source;
      }
    },
    sync() { for (const key of OVERRIDES) own(key).color.disabled = !own(key).on.checked; },
    draw(theme) {
      for (const [palette, tones] of Object.entries(palettes(theme))) {
        document.querySelectorAll<HTMLElement>(`[data-palette="${palette}"] .cell`).forEach((cell, i) => {
          cell.style.background = tones[i]!;
        });
      }
    },
  };
}

function compactEditor(): Editor<CompactTheme> {
  const accent = $<ColorFieldElement>('#accent'), neutral = $<SelectElement>('#neutral');
  return {
    start: { name: BASELINE, accent: '#2f7de1', neutral: 'warm' },
    read: (name) => ({ name, accent: accent.value, neutral: neutral.value as Neutral }),
    write(theme) {
      accent.value = theme.accent;
      neutral.value = theme.neutral;
    },
  };
}

const EDITORS = { material: materialEditor, compact: compactEditor };
const editor = EDITORS[design]() as Editor<any>;
const read = (): NamedTheme => editor.read(name.value.trim());

/** Unsaved changes, and the selected theme they started from. */
let draft = false;
let shown: string | undefined;

const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
/** Shows the scheme of the current mode, with the color values that are actually on screen. */
function swatches() {
  const mode = document.documentElement.style.colorScheme;
  const dark = mode === 'dark' || (mode !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
  $('#scheme-title').textContent = dark ? 'Dark scheme' : 'Light scheme';
  editor.draw?.(draft ? read() : selectedTheme());
  document.querySelectorAll<HTMLElement>('.cell').forEach((cell) => {
    canvas.fillStyle = getComputedStyle(cell).backgroundColor;
    const value = String(canvas.fillStyle);
    cell.dataset.value = cell.title = value;
    const code = cell.querySelector('code');
    if (code) code.textContent = value;
  });
}

async function copy(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true; } catch { return false; }
}
document.querySelectorAll<HTMLElement>('.cell').forEach((cell) => cell.addEventListener('click', async () => {
  const { name, value } = cell.dataset;
  notify(await copy(value!) ? `${name} copied: ${value}` : `Could not copy ${name}: ${value}`);
}));

/** Selected theme into the form. Discards unsaved changes. */
function reset() {
  const theme = selectedTheme();
  const config = theme ?? editor.start;
  draft = false;
  shown = JSON.stringify(theme);
  form.reset(); // Clears errors in the fields.
  name.value = isSaved(config.name) ? config.name : '';
  name.error = '';
  editor.write(config);
  remove.hidden = !isSaved(config.name);
  status.textContent = theme
    ? `Showing "${theme.name}".`
    : 'Showing "Baseline" with its fixed values. The first change starts a computed theme.';
  output.textContent = show(theme) || baselineCss;
  swatches();
}

/** Check that the text field does not know. */
function check(): boolean {
  name.error = isReservedBy(themes.presets, name.value.trim()) ? 'This name belongs to a preset' : '';
  return !name.error;
}

form.addEventListener('input', (e) => {
  check();
  if (e.target === name) return;
  editor.sync?.();
  draft = true;
  output.textContent = show(read());
  status.textContent = 'Preview on this page only. Save the theme to use it on every page.';
  swatches();
});
form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!check()) return;
  const theme = read();
  draft = false;
  saveTheme(theme);
  status.textContent = `Saved "${theme.name}" in this browser.`;
});
$('#discard').addEventListener('click', () => reset());
const confirmDelete = $<DialogElement>('#confirm-delete');
/** Theme that the dialog asks about. The selection can change in another tab in the meantime. */
let doomed = '';
remove.addEventListener('click', () => {
  doomed = selectedTheme()?.name ?? '';
  $('#delete-name').textContent = doomed;
  if (doomed) confirmDelete.show();
});
confirmDelete.addEventListener('closed', () => { if (confirmDelete.returnValue === 'delete') deleteTheme(doomed); });

async function copyCss() {
  if (await copy(output.textContent!)) notify('CSS copied');
  else getSelection()!.selectAllChildren(output);
}
function download() {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([output.textContent!], { type: 'text/css' }));
  link.download = themes.file;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href));
}
$('#export-menu').addEventListener('action', (e) => {
  if ((e as CustomEvent<MenuActionDetail>).detail.value === 'copy') copyCss(); else download();
});

onThemeChange(() => {
  // Changing light/dark must not discard unsaved settings.
  if (draft && JSON.stringify(selectedTheme()) === shown) { show(read()); swatches(); } else reset();
});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', swatches);
reset();
