/**
 * Theme page: configure, preview, save and export a theme. The settings differ per design, see
 * EDITORS.
 */
import { deleteTheme, design, isSaved, notify, onThemeChange, saveTheme, selectedTheme, show, themes } from './shell';
import { BASELINE, TONES, isReservedBy, label, readCss, type NamedTheme } from './themes/common';
import { CARBON_BASELINE, type Accent, type CarbonTheme, type Pairing } from './themes/carbon';
import { COMPACT_BASELINE, type CompactTheme, type Neutral } from './themes/compact';
import { OVERRIDES, type Override, type Style, type ThemeConfig } from './themes/material';
import type { CheckboxElement } from '../components/controls/checkbox/element';
import type { FieldColorElement } from '../components/controls/field-color/element';
import type { DialogElement } from '../components/containers/dialog/element';
import type { MenuActionDetail } from '../components/widgets/menu/element';
import type { SelectElement } from '../components/controls/select/element';
import type { FieldTextElement } from '../components/controls/field-text/element';

const $ = <T extends Element>(q: string) => document.querySelector<T>(q)!;
const form = $<HTMLFormElement>('#config');
const name = $<FieldTextElement>('#name');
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
}

function materialEditor(): Editor<ThemeConfig> {
  const source = $<FieldColorElement>('#source'), style = $<SelectElement>('#style'), contrast = $<SelectElement>('#contrast');
  const own = (key: Override) => ({ on: $<CheckboxElement>(`#own-${key}`), color: $<FieldColorElement>(`#own-${key}-color`) });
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
  };
}

function compactEditor(): Editor<CompactTheme> {
  const accent = $<FieldColorElement>('#accent'), neutral = $<SelectElement>('#neutral');
  return {
    start: COMPACT_BASELINE,
    read: (name) => ({ name, accent: accent.value, neutral: neutral.value as Neutral }),
    write(theme) {
      accent.value = theme.accent;
      neutral.value = theme.neutral;
    },
  };
}

function carbonEditor(): Editor<CarbonTheme> {
  const accent = $<SelectElement>('#accent'), pairing = $<SelectElement>('#pairing');
  return {
    start: CARBON_BASELINE,
    read: (name) => ({ name, accent: accent.value as Accent, pairing: pairing.value as Pairing }),
    write(theme) {
      accent.value = theme.accent;
      pairing.value = theme.pairing;
    },
  };
}

const EDITORS = { material: materialEditor, compact: compactEditor, carbon: carbonEditor };
// The theme page exists in a design only.
const editor = EDITORS[design as keyof typeof EDITORS]() as Editor<any>;
const read = (): NamedTheme => editor.read(name.value.trim());

/** Unsaved changes, and the selected theme they started from. */
let draft = false;
let shown: string | undefined;

/** Whether black text is more readable on a color than white. */
const light = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b! > 0.18;
};

const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
/** Fills the palettes. Tones that the scheme uses have exactly its color. */
function drawPalettes(scheme: [role: string, { colors: string[]; references: string[] }][], mode: number) {
  const palettes = themes.palettes(draft ? read() : selectedTheme());
  document.querySelectorAll<HTMLElement>('[data-palette]').forEach((el) => {
    const name = el.dataset.palette!, colors = new Map<number, string>(), roles = new Map<number, string[]>();
    for (const [role, { colors: values, references }] of scheme) references.forEach((reference, i) => {
      const [palette, tone] = reference.split(' ') as [string, string];
      if (palette !== name) return;
      colors.set(Number(tone), values[i]!);
      if (i === mode) roles.set(Number(tone), [...roles.get(Number(tone)) ?? [], label(role)]);
    });
    el.replaceChildren(...(themes.steps ?? TONES).map((tone) => {
      const cell = document.createElement('button'), users = roles.get(tone);
      cell.type = 'button';
      cell.className = users ? 'cell used' : 'cell';
      cell.dataset.name = `${label(name)} ${tone}`;
      cell.style.cssText = `background:${colors.get(tone) ?? palettes[name]!(tone)};color:${light(colors.get(tone) ?? palettes[name]!(tone)) ? '#000' : '#fff'}`;
      cell.textContent = String(tone);
      cell.ariaLabel = users ? `${tone}, used by ${users.join(', ')}` : String(tone);
      return cell;
    }));
  });
}

/** Shows the scheme of the current mode, with the color values that are actually on screen. */
function swatches() {
  const mode = document.documentElement.style.colorScheme;
  const dark = mode === 'dark' || (mode !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
  $('#scheme-title').textContent = dark ? 'Dark scheme' : 'Light scheme';
  const index = Number(dark), scheme = Object.entries(readCss(output.textContent!));
  const used = new Map(scheme.map(([role, { references }]) => [role, references[index]!]));
  drawPalettes(scheme, index);
  document.querySelectorAll<HTMLElement>('.cell').forEach((cell) => {
    canvas.fillStyle = getComputedStyle(cell).backgroundColor;
    const value = String(canvas.fillStyle);
    cell.dataset.value = value;
    const from = used.get(cell.dataset.role!);
    cell.title = [value, from ?? cell.ariaLabel].join(', ');
    if (from) cell.querySelector('small')!.textContent = from.replace('-', ' ');
    const code = cell.querySelector('code');
    if (code) code.textContent = value;
  });
}

async function copy(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true; } catch { return false; }
}
document.querySelector('#content')!.addEventListener('click', async (e) => {
  const cell = (e.target as Element).closest<HTMLElement>('.cell');
  if (!cell) return;
  const { name, value } = cell.dataset;
  notify(await copy(value!) ? `${name} copied: ${value}` : `Could not copy ${name}: ${value}`);
});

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
  // While a color is typed, it is not one yet: the preview stays.
  if ((e.target as Element).localName === 'h5-field-color' && !(e.target as FieldColorElement).value) return;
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
