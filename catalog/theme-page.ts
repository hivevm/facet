/** Theme page: configure, preview, save and export a theme. */
import { deleteTheme, isSaved, onThemeChange, saveTheme, selectedTheme, show } from './shell';
import { BASELINE, CONTRASTS, OVERRIDES, STYLES, isReserved, palettes, type Override, type Style, type ThemeConfig } from './theme';
import '../components/button/renderers/material';
import type { H5Checkbox } from '../components/checkbox/renderers/material';
import type { H5TextField } from '../components/text-field/renderers/material';
import '../components/text-field/renderers/material';

const $ = <T extends Element>(q: string) => document.querySelector<T>(q)!;
const form = $<HTMLFormElement>('#config');
const name = $<H5TextField>('#name');
const source = $<HTMLInputElement>('#source');
const hex = $<H5TextField>('#source-hex');
const style = $<HTMLSelectElement>('#style');
const contrast = $<HTMLSelectElement>('#contrast');
const status = $<HTMLElement>('#status');
const remove = $<HTMLElement>('#delete');
const output = $<HTMLElement>('#export');
const own = (key: Override) => ({
  on: $<H5Checkbox>(`#own-${key}`),
  color: $<HTMLInputElement>(`#own-${key}-color`),
});
/** The page is generated with the baseline file as its export. */
const baselineCss = output.textContent!;
const START: ThemeConfig = { name: BASELINE, source: '#6750a4', style: 'tonal-spot', contrast: 0, overrides: {} };

/** Unsaved changes, and the selected theme they started from. */
let draft = false;
let shown: string | undefined;

style.append(...Object.entries(STYLES).map(([value, [label]]) => new Option(label, value)));
contrast.append(...CONTRASTS.map(([label, level]) => new Option(label, String(level))));

function read(): ThemeConfig {
  const overrides: ThemeConfig['overrides'] = {};
  for (const key of OVERRIDES) if (own(key).on.checked) overrides[key] = own(key).color.value;
  return {
    name: name.value.trim(), source: source.value, style: style.value as Style,
    contrast: Number(contrast.value), overrides,
  };
}

const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
/** Shows the scheme of the current mode, with the color values that are actually on screen. */
function swatches() {
  const mode = document.documentElement.style.colorScheme;
  const dark = mode === 'dark' || (mode !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
  $('#scheme-title').textContent = dark ? 'Dark scheme' : 'Light scheme';
  for (const [palette, tones] of Object.entries(palettes(draft ? read() : selectedTheme()))) {
    document.querySelectorAll<HTMLElement>(`[data-palette="${palette}"] .cell`).forEach((cell, i) => {
      cell.style.background = tones[i]!;
    });
  }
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
  $('#copied').textContent = `${name}: ${value}${await copy(value!) ? ' copied' : ''}`;
}));

/** Selected theme into the form. Discards unsaved changes. */
function reset() {
  const theme = selectedTheme();
  const config = theme ?? START;
  draft = false;
  shown = JSON.stringify(theme);
  form.reset(); // Clears errors in the text fields.
  name.value = isSaved(config.name) ? config.name : '';
  name.supporting = hex.supporting = '';
  source.value = hex.value = config.source;
  style.value = config.style;
  contrast.value = String(config.contrast);
  for (const key of OVERRIDES) {
    const { on, color } = own(key);
    on.checked = key in config.overrides;
    color.disabled = !on.checked;
    color.value = config.overrides[key] ?? config.source;
  }
  remove.hidden = !isSaved(config.name);
  status.textContent = theme
    ? `Showing "${theme.name}".`
    : 'Showing "Baseline" with its fixed values. The first change starts a computed theme.';
  output.textContent = show(theme) || baselineCss;
  swatches();
}

/** Checks that the text field does not know. It has no error state for them yet, so they appear as supporting text. */
function check(): boolean {
  name.supporting = isReserved(name.value.trim()) ? 'This name belongs to a preset' : '';
  hex.supporting = /^#[0-9a-f]{6}$/i.test(hex.value) ? '' : 'Format: #6750a4';
  return !name.supporting && !hex.supporting;
}

form.addEventListener('input', (e) => {
  check();
  if (e.target === name) return;
  if (e.target === hex) {
    if (hex.supporting) return;
    source.value = hex.value;
  } else if (e.target === source) {
    hex.value = source.value;
    check();
  }
  for (const key of OVERRIDES) own(key).color.disabled = !own(key).on.checked;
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
remove.addEventListener('click', () => {
  const theme = selectedTheme();
  if (theme && confirm(`Delete the theme "${theme.name}"?`)) deleteTheme(theme.name);
});

$('#copy').addEventListener('click', async () => {
  if (await copy(output.textContent!)) status.textContent = 'CSS copied.';
  else getSelection()!.selectAllChildren(output);
});
$('#download').addEventListener('click', () => {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([output.textContent!], { type: 'text/css' }));
  link.download = 'material.css';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href));
});

onThemeChange(() => {
  // Changing light/dark must not discard unsaved settings.
  if (draft && JSON.stringify(selectedTheme()) === shown) { show(read()); swatches(); } else reset();
});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', swatches);
reset();
