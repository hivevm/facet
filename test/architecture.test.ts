/**
 * Checks the layers and categories of docs/ARCHITECTURE.md: which file may import which, and what
 * every binding builds on.
 */
import { expect, test } from 'bun:test';
import { dirname, relative, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { DESIGNS, designDir } from '../build/places';

const root = resolve(import.meta.dir, '..');
/** components/<category>/<name>, besides components/shared. */
const CATEGORIES = ['actions', 'values', 'views', 'containers', 'navigation', 'others'];
const files = [...new Bun.Glob('{components,designs}/**/*.ts').scanSync({ cwd: root })].sort();
/**
 * The tag of a component in the framework, components/<category>/<name>/tag.ts, not the entry of
 * the component "tag" in a design, designs/<design>/others/tag.ts.
 */
const isTag = (file: string) => /^components\/\w+\/[\w-]+\/tag\.ts$/.test(file);
const sources = Object.fromEntries(await Promise.all(files.map(async (f) => [f, await Bun.file(`${root}/${f}`).text()] as const)));

/** Relative imports as paths from the root (without extension for .ts), and packages. */
function imports(file: string) {
  const local: string[] = [], packages: string[] = [];
  for (const [, spec] of sources[file]!.matchAll(/(?:from |import\(?)\s*['"]([^'"]+)['"]/g)) {
    if (spec!.startsWith('.')) local.push(relative(root, resolve(root, dirname(file), spec!)));
    else packages.push(spec!);
  }
  return { local, packages };
}
/** The source of a file of the framework and of every file of the framework it imports. */
function rendered(path: string, seen = new Set<string>()): string {
  if (seen.has(path) || !sources[`${path}.ts`]) return '';
  seen.add(path);
  return sources[`${path}.ts`]! + imports(`${path}.ts`).local.filter((i) => i.startsWith('components/')).map((i) => rendered(i, seen)).join('');
}
const tsFile = (path: string) => (path.endsWith('.json') ? path : `${path}.ts`);

/**
 * Behaviors: every behavior.ts, every file that says it has no Lit and no DOM, and everything they
 * import.
 */
const behaviors = new Set<string>();
const visit = (file: string) => {
  if (behaviors.has(file) || !(file in sources)) return;
  behaviors.add(file);
  for (const path of imports(file).local) visit(tsFile(path));
};
for (const file of files) if (file.endsWith('/behavior.ts') || sources[file]!.includes('Without Lit, without DOM')) visit(file);

type Layer = 'behavior' | 'binding' | 'look' | `design:${string}` | `spec:${string}` | 'catalog';
function layer(path: string): Layer {
  // designs/<design>/…: a specification is JSON, everything else draws (ARCH-framework-and-designs §9)
  const design = /^designs\/(\w+)\//.exec(path)?.[1];
  if (design) return path.endsWith('.json') ? `spec:${design}` : `design:${design}`;
  // components/shared/<file>, components/shared/pickers/<picker>/<file>
  // (ARCH-views-render-into-host) or components/<category>/<component>/<file>
  const [top, ...parts] = path.split('/');
  const picker = parts[0] === 'shared' && parts[1] === 'pickers' && parts.length > 3;
  const [, ...rest] = picker ? parts.slice(2) : parts[0] === 'shared' ? parts : parts.slice(1);
  const name = rest.join('/');
  if (top !== 'components' || name === 'demo.ts') return 'catalog';
  if (name === 'spec/behavior.json') return 'spec:behavior';
  if (behaviors.has(path)) return 'behavior';
  if (name === 'frame.ts' || path === 'components/shared/css.ts') return 'look';
  return 'binding';
}

/**
 * What each layer may import. Dependencies point one way: behavior ← binding ← entry of a
 * design.
 */
const allowed = (from: Layer): Layer[] => {
  if (from === 'behavior') return ['behavior'];
  // Frames are part of the framework: a binding takes its headless rendering from them
  // (ARCH-framework-and-designs §5).
  if (from === 'binding') return ['behavior', 'binding', 'look'];
  if (from === 'look') return ['look'];
  if (from.startsWith('design:')) { const d = from.slice(7); return ['behavior', 'binding', 'look', `design:${d}`, `spec:${d}`]; }
  return ['behavior', 'binding', 'look', 'catalog', ...DESIGNS.flatMap((d) => [`design:${d}`, `spec:${d}`] as Layer[]), 'spec:behavior'];
};

test('every design is known to this test', () => {
  const found = new Set(files.map((f) => /^designs\/(\w+)\//.exec(f)?.[1]).filter(Boolean));
  expect([...found].sort()).toEqual([...DESIGNS].sort());
});

// Verifies: ARCH-behavior-apart-from-looks, ARCH-framework-and-designs, Q-2
test('every import follows the direction of the layers', () => {
  const wrong: string[] = [];
  for (const file of files) {
    const from = layer(file);
    for (const path of imports(file).local) {
      const to = layer(tsFile(path));
      if (!allowed(from).includes(to)) wrong.push(`${file} (${from}) imports ${path} (${to})`);
    }
  }
  expect(wrong).toEqual([]);
});

// Verifies: ARCH-framework-and-designs, DSGN-designs-share-one-interface
test('every file of a design is in its package, designs/<design>/, and the framework imports none', async () => {
  const all = [...new Bun.Glob('{components,theme}/**/*').scanSync({ cwd: root })];
  const outside = all.filter((f) => f.startsWith('theme/') || /\/renderers\/|\/spec\/design[^/]*\.json$/.test(f)
    || DESIGNS.some((d) => f.startsWith(`components/shared/${d}/`) || f.endsWith(`.${d}.md`)));
  expect(outside).toEqual([]);
  const wrong = files.filter((f) => f.startsWith('components/')).flatMap((f) => imports(f).local.filter((path) => path.startsWith('designs/')).map((path) => `${f} imports ${path}`));
  expect(wrong).toEqual([]);
  for (const design of DESIGNS) {
    for (const file of ['design.ts', 'icons.ts', 'css.ts', 'theme.css', 'package.json']) expect(await Bun.file(`${root}/designs/${design}/${file}`).exists()).toBe(true);
    const pkg = await Bun.file(`${root}/designs/${design}/package.json`).json();
    expect(pkg.name).toBe(`@hivevm/facet-${design}`);
  }
});

// Verifies: OPS-bun-typescript-and-lit
test('behaviors use no package, only bindings and looks use Lit', () => {
  const wrong: string[] = [];
  for (const file of files) {
    const allowedPackages = layer(file) === 'behavior' ? [] : layer(file) === 'catalog' ? null : ['lit'];
    if (!allowedPackages) continue;
    for (const p of imports(file).packages) if (!allowedPackages.some((a) => p === a || p.startsWith(`${a}/`))) wrong.push(`${file} imports ${p}`);
  }
  expect(wrong).toEqual([]);
});

// Verifies: ARCH-framework-and-designs, DSGN-designs-share-one-interface
test('only the framework registers tags, and it registers every component', () => {
  // customElements.define, also as customElements['define'], or Lit's decorator customElement().
  const wrong = files.filter((f) => /customElements\s*(?:\.|\[\s*['"])define|\bcustomElement\s*\(/.test(sources[f]!) && !isTag(f));
  expect(wrong).toEqual([]);
  // Every component folder with a binding has its tag.
  const elements = files.filter((f) => /^components\/\w+\/[\w-]+\/element\.ts$/.test(f) && !f.startsWith('components/shared/'));
  expect(elements.filter((e) => !files.includes(e.replace(/element\.ts$/, 'tag.ts')))).toEqual([]);
});

// Verifies: ARCH-framework-and-designs
test('a design reaches the framework only through its public parts: frames, shared/css, shared/design and types', () => {
  const wrong: string[] = [];
  for (const f of files.filter((f) => f.startsWith('designs/') && f.endsWith('.ts'))) {
    // Imports and re-exports, also of a side effect, and dynamic imports.
    // A statement ends before the next one begins, also without a semicolon.
    for (const [statement] of sources[f]!.matchAll(/^(?:import|export)\b(?:(?!\n\s*(?:import|export)\b)[^;])*?from\s*['"][^'"]+['"]|^import\s*['"][^'"]+['"]|\bimport\s*\(\s*['"`][^'"`]+['"`]/gm)) {
      const path = /['"`]([^'"`]+)['"`]\s*$/.exec(statement)![1]!;
      if (!path.startsWith('.')) continue;
      const target = relative(root, resolve(root, dirname(f), path));
      if (!target.startsWith('components/')) continue;
      // A type is no code.
      const open = /\/frame$/.test(target) || target === 'components/shared/css' || target === 'components/shared/design'
        || /^(?:import|export)\s+type\s/.test(statement);
      if (!open) wrong.push(`${f}: ${target}`);
    }
  }
  expect(wrong).toEqual([]);
});

// Verifies: ARCH-framework-and-designs
test('the tag of a component registers it and the components it renders, nothing else; every design has an entry, and the catalog registers it', async () => {
  const catalogTags = await Bun.file(`${root}/catalog/tags.ts`).text();
  for (const tag of files.filter(isTag)) {
    const dir = tag.slice(0, -'/tag.ts'.length);
    // Besides its element, the tags of the components its element renders in its shadow root, also
    // through the views it imports, such as the buttons of a picker.
    const element = rendered(`${dir}/element`);
    expect([...new Set(imports(tag).local)].filter((i) => !(i !== `${dir}/tag` && /^components\/\w+\/[\w-]+\/tag$/.test(i) && new RegExp(`<h5-${i.split('/')[2]}[\\s>]`).test(element))))
      .toEqual([`${dir}/element`]);
    // Of its element it exports only types, for its package entry.
    expect({ tag, values: /^export \{/m.test(sources[tag]!) }).toEqual({ tag, values: false });
    const name = sources[`${dir}/element.ts`]!.match(/static readonly component(?:: string)? = '([\w-]+)'/)?.[1];
    expect({ dir, name }).toEqual({ dir, name: expect.any(String) });
    for (const design of DESIGNS) {
      const at = designDir(design);
      const installed = (await import(`../${at}/design`))[design] as Record<string, { styles?: unknown }>;
      expect({ design, dir, styles: installed[name!]?.styles !== undefined }).toEqual({ design, dir, styles: true });
    }
    // The catalog shows every component.
    expect({ dir, catalog: catalogTags.includes(`import '../${dir}/tag';`) }).toEqual({ dir, catalog: true });
  }
});

// Verifies: ARCH-framework-and-designs
test('the entry of a component holds no logic and no markup: no template, role, ARIA, event, focus or tag', () => {
  // A selector may read a state, [aria-checked="true"]; markup must not set one.
  const logic = /\bhtml`|(?<!\[)\baria-[a-z]+=|(?<!\[)\brole=|\s@[a-z]+=|\btabindex=|\.focus\(|customElements\s*(?:\.|\[\s*['"])define|\bcustomElement\s*\(|addEventListener|\bclass \w+ extends/;
  const wrong: string[] = [];
  for (const tag of files.filter(isTag)) {
    const [, category, name] = tag.split('/');
    for (const design of DESIGNS) {
      const entry = `designs/${design}/${category}/${name}.ts`;
      for (const line of sources[entry]?.split('\n') ?? []) if (logic.test(line)) wrong.push(`${entry}: ${line.trim()}`);
    }
  }
  expect(wrong).toEqual([]);
});

// Verifies: DSGN-same-tags-every-design, DSGN-designs-share-one-interface
// Verifies: ARCH-framework-and-designs
test('icons and breakpoints belong to the designs', () => {
  const wrong = files.filter((f) => ['behavior', 'binding', 'look'].includes(layer(f)) && /<path\b|\bd="|\((min-|max-)?(width|height)\s*[:<>]/.test(sources[f]!));
  expect(wrong).toEqual([]);
});

// Verifies: ARCH-texts-and-languages
test('texts are only in shared/messages.ts', () => {
  // Names for screen readers, text in templates, messages that are returned, and texts in place of
  // a missing label.
  const text = /aria-(label|valuetext)="[A-Za-z]|>[A-Z][a-z]+( [a-z]+)*<|return [`'][A-Z][a-z]+ |\|\| '[A-Z]|\? '[A-Z][a-z]+[ ']/;
  const wrong = files.filter((f) => layer(f) !== 'catalog' && f !== 'components/shared/messages.ts').flatMap((f) => sources[f]!.split('\n')
    .filter((line) => !/^\s*(\/\*|\*|\/\/)/.test(line) && text.test(line)).map((line) => `${f}: ${line.trim()}`));
  expect(wrong).toEqual([]);
});

test('every binding gives subclasses access to its behavior', () => {
  const wrong = files.filter((f) => /\bprivate (readonly )?behavior\b/.test(sources[f]!));
  expect(wrong).toEqual([]);
});

// Verifies: ARCH-behavior-apart-from-looks, ARCH-framework-and-designs
test('behaviors compile without the DOM', async () => {
  const dir = `${tmpdir()}/facet-behaviors-${process.pid}`;
  // Timers are not part of ECMAScript, but every runtime has them.
  await Bun.write(`${dir}/timers.d.ts`, 'declare function setTimeout(handler: () => void, ms?: number): number;\ndeclare function clearTimeout(id?: number): void;\n');
  await Bun.write(`${dir}/tsconfig.json`, JSON.stringify({
    compilerOptions: { target: 'ES2022', module: 'ESNext', moduleResolution: 'bundler', lib: ['ES2022'], types: [], strict: true, noEmit: true, skipLibCheck: true },
    files: [`${dir}/timers.d.ts`, ...[...behaviors].map((f) => `${root}/${f}`)],
  }));
  const run = Bun.spawnSync(['bunx', '--bun', 'tsc', '-p', `${dir}/tsconfig.json`], { cwd: root });
  expect(run.stdout.toString()).toBe('');
  expect(run.exitCode).toBe(0);
}, 60_000);

// Verifies: CMP-component-categories
test('every component is in a category', () => {
  const folders = new Set(files.filter((f) => f.startsWith('components/')).map((f) => f.split('/')[1]!));
  expect([...folders].filter((f) => f !== 'shared' && !CATEGORIES.includes(f))).toEqual([]);
  const wrong = files.filter((f) => f.endsWith('/element.ts') && !(f.split('/').length === 4 && CATEGORIES.includes(f.split('/')[1]!)));
  expect(wrong).toEqual([]);
});

// Verifies: CMP-component-categories
test('every binding builds on FacetElement, every view on ViewElement', () => {
  // Class to the class it extends, from the declarations of all files.
  const parent = new Map<string, string>();
  for (const source of Object.values(sources)) {
    for (const [, name, base] of source.matchAll(/class (\w+)(?:<[^>{]*>)? extends (\w+)/g)) parent.set(name!, base!);
  }
  const chain = (name: string) => { const all = [name]; while (parent.has(all.at(-1)!)) all.push(parent.get(all.at(-1)!)!); return all; };
  const wrong: string[] = [];
  for (const file of files.filter((f) => f.endsWith('/element.ts'))) {
    const [, name] = /export abstract class (\w+)/.exec(sources[file]!) ?? [];
    const bases = chain(name!);
    const needed = file.startsWith('components/views/') ? 'ViewElement' : 'FacetElement';
    if (!bases.includes(needed) || bases.at(-1) !== 'LitElement') wrong.push(`${file}: ${bases.join(' → ')}`);
  }
  expect(wrong).toEqual([]);
});
