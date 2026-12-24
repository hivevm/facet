/** Generates the catalog pages. Structure modeled after https://material-web.dev */
import buttonDesign from '../components/button/spec/design.json';
import buttonBehavior from '../components/button/spec/behavior.json';
import fieldDesign from '../components/text-field/spec/design.json';
import fieldBehavior from '../components/text-field/spec/behavior.json';
import checkboxDesign from '../components/checkbox/spec/design.json';
import checkboxBehavior from '../components/checkbox/spec/behavior.json';
import switchDesign from '../components/switch/spec/design.json';
import switchBehavior from '../components/switch/spec/behavior.json';
import selectDesign from '../components/select/spec/design.json';
import selectBehavior from '../components/select/spec/behavior.json';
import iconDesign from '../components/icon-button/spec/design.json';
import iconBehavior from '../components/icon-button/spec/behavior.json';
import segmentedDesign from '../components/segmented-button/spec/design.json';
import segmentedBehavior from '../components/segmented-button/spec/behavior.json';
import { CONTRASTS, OVERRIDES, PALETTES, ROLES, STYLES, TONES } from './theme';

interface Behavior {
  state: Record<string, string>;
  actions: Record<string, string>;
  reactions: Record<string, string>;
  keyboard: Record<string, string>;
  rules: string[];
}
interface Section { id: string; title: string; html: string }
interface Page {
  file: string;
  component: string;
  title: string;
  tag: string;
  variants: Record<string, Record<string, unknown>>;
  behavior: Behavior;
  /** Sample of a variant for the "Types" section. Empty: not shown there. */
  sample: (variant: string) => string;
  controls: string;
  accessibility: string;
  extra?: Section[];
}

const esc = (value: unknown) => Bun.escapeHTML(String(value));
const code = (value: unknown) => `<code>${esc(value)}</code>`;
const table = (head: string[], rows: string[][]) => `<div class="scroll"><table>
<thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead>
<tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('\n')}</tbody></table></div>`;
const entries = (head: string[], data: Record<string, string>, format: (v: unknown) => string = esc) =>
  table(head, Object.entries(data).map(([k, v]) => [code(k), format(v)]));

/** Label with one of our own controls. */
const toggle = (tag: 'h5-checkbox' | 'h5-switch', id: string, label: string, attributes = '') =>
  `<label class="toggle"><${tag} id="${id}" ${attributes}></${tag}>${label}</label>`;

/** Our own select. options: value and label. */
const select = (id: string, label: string, options: (readonly [string, string])[], attributes = '') =>
  `<h5-select id="${id}" label="${label}" ${attributes}>${options.map(([value, text]) =>
    `<option value="${esc(value)}">${esc(text)}</option>`).join('')}</h5-select>`;
const variants = (names: string[]) => select('variant', 'Variant', names.map((v) => [v, v] as const), `value="${names[0]}"`);

const MENU_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18h18v-2H3zm0-5h18v-2H3zm0-7v2h18V6z"/></svg>';

const pages: Page[] = [
  {
    file: 'index.html', component: 'button', title: 'Button', tag: 'h5-button',
    variants: buttonDesign.variants, behavior: buttonBehavior,
    sample: (v) => `<h5-button variant="${v}">Save</h5-button>`,
    controls: `${select('size', 'Size', Object.keys(buttonDesign.sizes).map((s) => [s, s.toUpperCase()] as const), 'value="m"')}
  ${variants(Object.keys(buttonDesign.variants))}
  ${toggle('h5-checkbox', 'icon', 'Icon', 'checked')}`,
    accessibility: `<p>Minimum touch target: ${buttonDesign.minTouchTarget} px</p>`,
  },
  {
    file: 'icon-button.html', component: 'icon-button', title: 'Icon button', tag: 'h5-icon-button',
    variants: iconDesign.variants, behavior: iconBehavior,
    sample: (v) => `<h5-icon-button variant="${v}" aria-label="${v}">${MENU_ICON}</h5-icon-button>`,
    controls: variants(Object.keys(iconDesign.variants)),
    accessibility: `<p>Minimum touch target: ${iconDesign.minTouchTarget} px. Needs an <code>aria-label</code>.</p>`,
  },
  {
    file: 'segmented-button.html', component: 'segmented-button', title: 'Segmented button', tag: 'h5-segmented-button',
    variants: segmentedDesign.variants, behavior: segmentedBehavior,
    sample: (v) => `<h5-segmented-button label="Size, ${v}" ${v === 'selected' ? 'value="s"' : ''}>
  <option value="s">S</option><option value="m">M</option></h5-segmented-button>`,
    controls: '',
    accessibility: `<p>Minimum touch target: ${segmentedDesign.minTouchTarget} px. Announced as a group of radio buttons.</p>`,
  },
  {
    file: 'text-field.html', component: 'text-field', title: 'Text field', tag: 'h5-text-field',
    variants: fieldDesign.variants, behavior: fieldBehavior,
    sample: (v) => `<h5-text-field variant="${v}" label="Name"></h5-text-field>`,
    controls: variants(Object.keys(fieldDesign.variants)),
    accessibility: '',
    extra: [{
      id: 'combination', title: 'Interplay',
      html: `<p>Created from metadata. The button appears as soon as a name is entered.</p>
<div id="interplay" class="controls"></div>`,
    }],
  },
  {
    file: 'select.html', component: 'select', title: 'Select', tag: 'h5-select',
    variants: selectDesign.variants, behavior: selectBehavior,
    sample: (v) => (v === 'menu' ? '' : `<h5-select variant="${v}" label="Size" value="m">
  <option value="s">Small</option><option value="m">Medium</option><option value="l">Large</option></h5-select>`),
    controls: `${variants(['filled', 'outlined'])}
  ${toggle('h5-checkbox', 'required', 'Required')}
  ${toggle('h5-checkbox', 'error', 'Own error')}`,
    accessibility: '<p>The focus stays on the field, the active option is announced through it. The menu closes when the select loses the focus.</p>',
  },
  {
    file: 'checkbox.html', component: 'checkbox', title: 'Checkbox', tag: 'h5-checkbox',
    variants: checkboxDesign.variants, behavior: checkboxBehavior,
    sample: (v) => {
      const attributes = ({ unselected: '', selected: 'checked', indeterminate: 'indeterminate' } as Record<string, string>)[v];
      return attributes === undefined ? '' : `<h5-checkbox aria-label="${v}" ${attributes}></h5-checkbox>`;
    },
    controls: `${toggle('h5-checkbox', 'indeterminate', 'Indeterminate')}
  ${toggle('h5-checkbox', 'required', 'Required')}`,
    accessibility: `<p>Minimum touch target: ${checkboxDesign.minTouchTarget} px</p>`,
  },
  {
    file: 'switch.html', component: 'switch', title: 'Switch', tag: 'h5-switch',
    variants: switchDesign.variants, behavior: switchBehavior,
    sample: (v) => `<h5-switch aria-label="${v}" ${v === 'on' ? 'checked' : ''}></h5-switch>`,
    controls: '',
    accessibility: `<p>Minimum touch target: ${switchDesign.minTouchTarget} px</p>`,
  },
];

/** Splits the description: the first section becomes the introduction, the others remain sections. */
async function describe(component: string): Promise<{ intro: string; sections: Section[] }> {
  const url = new URL(`../components/${component}/${component}.md`, import.meta.url);
  const [before, ...parts] = (await Bun.file(url).text()).split(/^## +/m);
  const sections = parts.map((part) => {
    const [title = '', ...body] = part.split('\n');
    const id = title.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-');
    return { id, title: title.trim(), html: Bun.markdown.html(body.join('\n')) };
  });
  return { intro: Bun.markdown.html(before ?? '') + (sections[0]?.html ?? ''), sections: sections.slice(1) };
}

async function component(page: Page): Promise<string> {
  const { behavior } = page;
  const { intro, sections: usage } = await describe(page.component);
  const sections: Section[] = [
    {
      id: 'demo', title: 'Interactive demo',
      html: `<div class="controls">
  ${page.controls}
  ${toggle('h5-checkbox', 'disabled', 'Disabled')}
  ${toggle('h5-switch', 'show', 'Show measurements', 'checked')}
</div>
<div class="scroll frame"><div id="stage"><svg id="overlay" class="spec" aria-hidden="true"></svg></div></div>`,
    },
    {
      id: 'types', title: 'Types',
      html: `<div class="types">${Object.keys(page.variants).filter(page.sample).map((v) =>
        `<figure>${page.sample(v)}<figcaption>${v}</figcaption></figure>`).join('\n')}</div>`,
    },
    ...usage,
    ...(page.extra ?? []),
    {
      id: 'measurements', title: 'Anatomy and measurements',
      html: `<svg id="drawing" class="spec" role="img" aria-label="Dimension drawing, values are listed in the table"></svg>
<table><thead><tr><th>Measurement (px)</th><th>Specified</th><th>Measured</th><th></th></tr></thead><tbody id="table"></tbody></table>`,
    },
    {
      id: 'accessibility', title: 'Accessibility',
      html: page.accessibility + entries(['Key', 'Effect'], behavior.keyboard),
    },
    {
      id: 'theming', title: 'Theming',
      html: `<p>Colors come from the roles ${code('--md-sys-color-*')} in ${code('theme/material.css')}.
Choose a theme in the app bar or <a href="theme.html">configure your own</a>.</p>` +
        table(['Variant', 'Color roles'], Object.entries(page.variants).map(([name, roles]) => [
          code(name),
          Object.entries(roles).map(([k, v]) => `${esc(k)}: ${v === true ? 'yes' : code(v)}`).join('<br>'),
        ])),
    },
    {
      id: 'api', title: 'API',
      html: `<h3>State</h3>${entries(['Name', 'Type'], behavior.state, code)}
<h3>Actions</h3>${entries(['Name', 'Description'], behavior.actions)}
<h3>Reactions</h3>${entries(['Name', 'Description'], behavior.reactions)}
<h3>Rules</h3><ul>${behavior.rules.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>`,
    },
  ];

  return frame({
    file: page.file, title: page.title, sections,
    intro: `<p>${code(`<${page.tag}>`)}</p>\n${intro}`,
    scripts: ['../shell.ts', `../../components/${page.component}/demo.ts`],
  });
}

/** Text color role that belongs on a role used as background. */
function textRole(role: string): string {
  if (role === 'inverse-on-surface') return 'inverse-surface';
  if (role === 'inverse-surface') return 'inverse-on-surface';
  if (role === 'inverse-primary') return 'inverse-surface';
  if (role === 'on-surface-variant' || role.startsWith('outline')) return role === 'outline-variant' ? 'on-surface' : 'surface';
  if (role.startsWith('on-')) return role.slice(3);
  if (role.startsWith('surface')) return 'on-surface';
  return ROLES.includes(`on-${role}`) ? `on-${role}` : '';
}

async function theme(): Promise<string> {
  const css = await Bun.file(new URL('../theme/material.css', import.meta.url)).text();
  const variable = (role: string) => (role ? `var(--md-sys-color-${role})` : '#fff');
  const label = (key: string) => key.split('-').map((word) => word[0]!.toUpperCase() + word.slice(1)).join(' ');
  const cell = (role: string, size = '') => `<button type="button" class="cell ${size}" data-name="${label(role)}"
  style="background:${variable(role)};color:${variable(textRole(role))}"><span>${label(role)}</span><code></code></button>`;
  const row = (...roles: string[]) => `<div class="row">${roles.map((r) => cell(r, 'tall')).join('')}</div>`;
  const accent = (n: string) => `<div class="stack">${cell(n, 'tall')}${cell(`on-${n}`)}<i></i>${cell(`${n}-container`, 'tall')}${cell(`on-${n}-container`)}</div>`;
  /** Arrangement as in the Material Theme Builder. */
  const scheme = `<div class="scheme"><h3 id="scheme-title">Scheme</h3>
<div class="accents">${['primary', 'secondary', 'tertiary'].map(accent).join('\n')}</div>
${accent('error')}
<div class="stack">${row('surface-dim', 'surface', 'surface-bright')}<i></i>
${row('surface-container-lowest', 'surface-container-low', 'surface-container', 'surface-container-high', 'surface-container-highest')}<i></i>
<div class="row">${['on-surface', 'on-surface-variant', 'outline', 'outline-variant'].map((r) => cell(r)).join('')}</div></div>
<div class="stack">${cell('inverse-surface', 'tall')}${cell('inverse-on-surface')}<i></i>${cell('inverse-primary')}<i></i>
<div class="row apart">${cell('scrim')}${cell('shadow')}</div></div>
</div>`;
  const palettes = PALETTES.map((name) => `<h3>${label(name)}</h3>
<div class="palette" data-palette="${name}">${TONES.map((tone) =>
    `<button type="button" class="cell" data-name="${label(name)} ${tone}" style="color:${tone >= 60 ? '#000' : '#fff'}">${tone}</button>`).join('')}</div>`).join('\n');
  return frame({
    file: 'theme.html', title: 'Theme', scripts: ['../theme-page.ts'],
    intro: `<p>All color roles for light and dark are computed from one source color, following the
<a href="https://material-foundation.github.io/material-theme-builder/">Material Theme Builder</a>.
Saved themes can be selected on every page.</p>`,
    sections: [
      {
        id: 'configure', title: 'Configure',
        html: `<form id="config">
  <div class="fields">
    <div class="source"><label>Source color <input type="color" id="source"></label>
      <h5-text-field id="source-hex" variant="filled" label="Hex value" required maxlength="7"></h5-text-field></div>
    ${select('style', 'Style', Object.entries(STYLES).map(([value, [label]]) => [value, label] as const))}
    ${select('contrast', 'Contrast', CONTRASTS.map(([label, level]) => [String(level), label] as const))}
  </div>
  <fieldset><legend>Own colors (optional, otherwise derived from the source color)</legend><div class="fields">
${OVERRIDES.map((key) => `    <div>${toggle('h5-checkbox', `own-${key}`, label(key))}
      <input type="color" id="own-${key}-color" aria-label="${label(key)} color" disabled></div>`).join('\n')}
  </div></fieldset>
  <h5-text-field id="name" variant="filled" label="Theme name" required maxlength="40"></h5-text-field>
  <div class="controls">
    <h5-button type="submit">Save theme</h5-button>
    <h5-button variant="outlined" id="discard">Discard changes</h5-button>
    <h5-button variant="text" id="delete" hidden>Delete theme</h5-button>
  </div>
  <p id="status" role="status"></p>
</form>`,
      },
      {
        id: 'preview', title: 'Preview',
        html: `<div class="controls">${pages.flatMap((p) => Object.keys(p.variants).map(p.sample)).join('\n')}</div>`,
      },
      {
        id: 'roles', title: 'Color scheme',
        html: `<p id="copied" role="status">Select a color to copy its hex value.</p>\n${scheme}`,
      },
      { id: 'palettes', title: 'Tonal palettes', html: palettes },
      {
        id: 'css', title: 'CSS export',
        html: `<p>To make a theme available to everyone, replace ${code('theme/material.css')} with this file.</p>
<div class="controls"><h5-button variant="tonal" id="copy">Copy CSS</h5-button> <h5-button variant="outlined" id="download">Download material.css</h5-button></div>
<pre id="export" tabindex="0">${esc(css)}</pre>`,
      },
    ],
  });
}

/** Applies the stored theme before the first paint, so that changing pages does not flash. See shell.ts.
 * Runs in the body: only then is the theme placed after the bundled stylesheet and overrides it. */
const EARLY = `<script>try {
  const s = JSON.parse(localStorage.getItem('h5-catalog') || '{}');
  if (s.mode) document.documentElement.style.colorScheme = s.mode;
  if (s.css) document.head.append(Object.assign(document.createElement('style'), { id: 'theme-css', textContent: s.css }));
} catch {}</script>`;

interface Frame { file: string; title: string; intro: string; sections: Section[]; scripts: string[] }
function frame({ file, title, intro, sections, scripts }: Frame): string {
  const link = (p: { file: string; title: string }) =>
    `<li><a href="${p.file}"${p.file === file ? ' aria-current="page"' : ''}>${p.title}</a></li>`;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>h5 catalog: ${title}</title>
<link rel="stylesheet" href="../../theme/material.css">
<link rel="stylesheet" href="../style.css">
</head><body>
${EARLY}
<a class="skip" href="#content">Skip to content</a>
<header class="app-bar">
  <h5-icon-button id="menu" aria-label="Menu" aria-controls="navigation" aria-expanded="false">${MENU_ICON}</h5-icon-button>
  <a class="brand" href="index.html">HiveVM Facet</a>
  <h5-select id="theme" label="Theme"></h5-select>
  <h5-segmented-button id="mode" label="Color mode">
    <option value="light">Light</option><option value="dark">Dark</option><option value="light dark">System</option>
  </h5-segmented-button>
</header>
<div class="body">
  <nav id="navigation" class="drawer" aria-label="Catalog">
    <h2>Components</h2>
    <ul>${pages.map(link).join('')}</ul>
    <h2>Theming</h2>
    <ul>${link({ file: 'theme.html', title: 'Theme' })}</ul>
  </nav>
  <div id="scrim" class="scrim"></div>
  <main id="content" class="pane content" tabindex="-1"><div class="column">
    <h1>${title}</h1>
    ${intro}
    ${sections.map((s) => `<section id="${s.id}"><h2>${s.title}</h2>\n${s.html}</section>`).join('\n')}
  </div></main>
  <nav class="pane toc" aria-label="On this page">
    <p>On this page:</p>
    <h2>${title}</h2>
    <ul>${sections.map((s) => `<li><a href="#${s.id}">${s.title}</a></li>`).join('')}</ul>
  </nav>
</div>
${scripts.map((src) => `<script type="module" src="${src}"></script>`).join('\n')}
</body></html>`;
}

for (const page of pages) {
  await Bun.write(new URL(`./.out/${page.file}`, import.meta.url), await component(page));
}
await Bun.write(new URL('./.out/theme.html', import.meta.url), await theme());
