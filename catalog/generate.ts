/** Generates the catalog pages. Structure modeled after https://material-web.dev */
import buttonDesign from '../components/button/spec/design.json';
import buttonBehavior from '../components/button/spec/behavior.json';
import fieldDesign from '../components/text-field/spec/design.json';
import fieldBehavior from '../components/text-field/spec/behavior.json';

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
  /** Sample of a variant for the "Types" section. */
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

const pages: Page[] = [
  {
    file: 'index.html', component: 'button', title: 'Button', tag: 'h5-button',
    variants: buttonDesign.variants, behavior: buttonBehavior,
    sample: (v) => `<h5-button variant="${v}">Save</h5-button>`,
    controls: `<label>Size <select id="size"></select></label>
  <label>Variant <select id="variant"></select></label>
  <label><input type="checkbox" id="icon" checked> Icon</label>`,
    accessibility: `<p>Minimum touch target: ${buttonDesign.minTouchTarget} px</p>`,
  },
  {
    file: 'text-field.html', component: 'text-field', title: 'Text field', tag: 'h5-text-field',
    variants: fieldDesign.variants, behavior: fieldBehavior,
    sample: (v) => `<h5-text-field variant="${v}" label="Name"></h5-text-field>`,
    controls: '<label>Variant <select id="variant"></select></label>',
    accessibility: '',
    extra: [{
      id: 'combination', title: 'Interplay',
      html: `<p>Created from metadata. The button appears as soon as a name is entered.</p>
<div id="interplay" class="controls"></div>`,
    }],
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

async function render(page: Page): Promise<string> {
  const { behavior } = page;
  const { intro, sections: usage } = await describe(page.component);
  const sections: Section[] = [
    {
      id: 'demo', title: 'Interactive demo',
      html: `<div class="controls">
  ${page.controls}
  <label><input type="checkbox" id="disabled"> disabled</label>
  <label><input type="checkbox" id="show" checked> Show measurements</label>
</div>
<div class="scroll frame"><div id="stage"><svg id="overlay" class="spec" aria-hidden="true"></svg></div></div>`,
    },
    {
      id: 'types', title: 'Types',
      html: `<div class="types">${Object.keys(page.variants).map((v) =>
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
      html: `<p>Colors come from the roles ${code('--md-sys-color-*')} in ${code('theme/material.css')}.</p>` +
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

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>h5 catalog: ${page.title}</title>
<link rel="stylesheet" href="../../theme/material.css">
<link rel="stylesheet" href="../style.css">
</head><body>
<a class="skip" href="#content">Skip to content</a>
<header class="app-bar">
  <button type="button" id="menu" aria-controls="navigation" aria-expanded="false">Menu</button>
  <a class="brand" href="index.html">HiveVM Facet</a>
  <button type="button" id="theme">Theme: System</button>
</header>
<div class="body">
  <nav id="navigation" class="drawer" aria-label="Components">
    <h2>Components</h2>
    <ul>${pages.map((p) =>
      `<li><a href="${p.file}"${p === page ? ' aria-current="page"' : ''}>${p.title}</a></li>`).join('')}</ul>
  </nav>
  <div id="scrim" class="scrim"></div>
  <main id="content" class="pane content" tabindex="-1"><div class="column">
    <h1>${page.title}</h1>
    <p>${code(`<${page.tag}>`)}</p>
    ${intro}
    ${sections.map((s) => `<section id="${s.id}"><h2>${s.title}</h2>\n${s.html}</section>`).join('\n')}
  </div></main>
  <nav class="pane toc" aria-label="On this page">
    <p>On this page:</p>
    <h2>${page.title}</h2>
    <ul>${sections.map((s) => `<li><a href="#${s.id}">${s.title}</a></li>`).join('')}</ul>
  </nav>
</div>
<script type="module" src="../shell.ts"></script>
<script type="module" src="../../components/${page.component}/demo.ts"></script>
</body></html>`;
}

for (const page of pages) {
  await Bun.write(new URL(`./.out/${page.file}`, import.meta.url), await render(page));
}
