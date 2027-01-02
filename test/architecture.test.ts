/**
 * Checks the layers and categories of docs/ARCHITECTURE.md: which file may import which, and what
 * every binding builds on.
 */
import { expect, test } from 'bun:test';
import { dirname, relative, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import * as ts from 'typescript';
import { DESIGNS, designDir, entries } from '../build/places';

const root = resolve(import.meta.dir, '..');
/** components/<category>/<name>, besides components/shared. */
const CATEGORIES = ['controls', 'views', 'widgets', 'containers', 'layouts'];
const files = [...new Bun.Glob('{components,designs}/**/*.ts').scanSync({ cwd: root })].sort();
/**
 * The tag of a component in the framework, components/<category>/<name>/tag.ts, not the entry of
 * the component "tag" in a design, designs/<design>/controls/tag.ts.
 */
const isTag = (file: string) => /^components\/\w+\/[\w-]+\/tag\.ts$/.test(file);
/**
 * A component that no design draws: a layout, the same in every design, and the general field,
 * which holds another component. It has no entry in one, and names none (CMP-row-with-offsets §2,
 * CMP-field-by-type §1).
 */
const isUndrawn = (tag: string) => tag.startsWith('components/layouts/') || tag === 'components/controls/field/tag.ts';
const sources = Object.fromEntries(await Promise.all(files.map(async (f) => [f, await Bun.file(`${root}/${f}`).text()] as const)));

/**
 * Every module a source names, from the syntax tree of TypeScript: imports and re-exports, of types
 * too, `export * as`, side effects, `require()` and `import x = require()`, and `import()` of
 * code or of a type, also with a template string without substitutions.
 */
function allImports(source: string): string[] {
  const found: string[] = [];
  const visit = (node: ts.Node) => {
    if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) {
      found.push(node.moduleSpecifier.text);
    } else if (ts.isImportEqualsDeclaration(node) && ts.isExternalModuleReference(node.moduleReference) && ts.isStringLiteral(node.moduleReference.expression)) {
      found.push(node.moduleReference.expression.text);
    } else if (ts.isCallExpression(node) && (node.expression.kind === ts.SyntaxKind.ImportKeyword || (ts.isIdentifier(node.expression) && node.expression.text === 'require'))
      && node.arguments[0] && ts.isStringLiteralLike(node.arguments[0])) {
      found.push(node.arguments[0].text);
    } else if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument) && ts.isStringLiteral(node.argument.literal)) {
      found.push(node.argument.literal.text);
    }
    ts.forEachChild(node, visit);
  };
  visit(ts.createSourceFile('source.ts', source, ts.ScriptTarget.Latest, true));
  return found;
}
const transpiler = new Bun.Transpiler({ loader: 'ts' });
/**
 * The modules a source imports as code, read by the parser of Bun. `import type`, `export type`,
 * `import { type X }` and a type of `import()` name no code; an `import { X }` of a type without
 * `type` counts as code, which is stricter than needed.
 */
const valueImports = (source: string) => transpiler.scanImports(source).map((i) => i.path);

/** Relative imports as paths from the root (without extension for .ts), and packages. */
function imports(file: string) {
  const local: string[] = [], packages: string[] = [];
  for (const spec of allImports(sources[file]!)) {
    if (spec.startsWith('.')) local.push(relative(root, resolve(root, dirname(file), spec)));
    else packages.push(spec);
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
  // designs/<design>/…: a specification is JSON, everything else draws
  // (ARCH-framework-and-designs §9)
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

// Verifies: ARCH-framework-and-designs, Q-2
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
/**
 * What a file of a design imports of the framework as code, beyond its public parts: frames,
 * shared/css and shared/design. A type is no code.
 */
function closedParts(file: string, source: string): string[] {
  return valueImports(source).filter((path) => path.startsWith('.'))
    .map((path) => relative(root, resolve(root, dirname(file), path)))
    .filter((target) => target.startsWith('components/')
      && !(/\/frame$/.test(target) || target === 'components/shared/css' || target === 'components/shared/design'));
}

test('a design reaches the framework only through its public parts: frames, shared/css, shared/design and types', () => {
  const wrong = files.filter((f) => f.startsWith('designs/')).flatMap((f) => closedParts(f, sources[f]!).map((target) => `${f}: ${target}`));
  expect(wrong).toEqual([]);
});

// Verifies: ARCH-framework-and-designs
test('the layer test finds every form of an import, and lets types pass', () => {
  const file = 'designs/compact/controls/button.ts';
  const forms = `import { css } from 'lit';
export { ButtonElement } from '../../../components/controls/button/element';
const later = import('../../../components/controls/button/behavior');
const template = import(\`../../../components/shared/facet-element\`);
import typeX from '../../../components/shared/texts';
export type Size = 's' | 'm'
import { emit } from '../../../components/shared/aria'
import type { ButtonVariant } from '../../../components/controls/button/element';
export type { ButtonBehavior } from '../../../components/controls/button/behavior';
type Lazy = import('../../../components/shared/list').ListBehavior;
import { buttonFrame } from '../../../components/controls/button/frame';
const quote = /\`/;
const sync = require('../../../components/shared/reveal');
export * as views from '../../../components/shared/view-element';
`;
  expect(closedParts(file, forms)).toEqual([
    'components/controls/button/element', 'components/controls/button/behavior', 'components/shared/facet-element',
    'components/shared/texts', 'components/shared/aria', 'components/shared/reveal', 'components/shared/view-element',
  ]);
  // The layers read types too: a behavior must not know its element, not even by a type.
  expect(allImports(forms)).toEqual(['lit', ...[
    'controls/button/element', 'controls/button/behavior', 'shared/facet-element', 'shared/texts', 'shared/aria',
    'controls/button/element', 'controls/button/behavior', 'shared/list', 'controls/button/frame', 'shared/reveal', 'shared/view-element',
  ].map((path) => `../../../components/${path}`)]);
});

// Verifies: ARCH-framework-and-designs, DSGN-designs-share-one-interface
// Verifies: G-1, CMP-field-and-area-names, CMP-row-with-offsets
test('the tag of a component registers h5-<folder> as H5<Name>, and the components it renders, nothing else; every design has an entry for it, but for a layout, and for nothing else, and the catalog registers it', async () => {
  const catalogTags = await Bun.file(`${root}/catalog/tags.ts`).text();
  for (const tag of files.filter(isTag)) {
    const dir = tag.slice(0, -'/tag.ts'.length);
    // Besides its element, the tags of the components its element renders in its shadow root, also
    // through the views it imports, such as the buttons of a picker.
    const element = rendered(`${dir}/element`);
    expect([...new Set(imports(tag).local)].filter((i) => !(i !== `${dir}/tag` && /^components\/\w+\/[\w-]+\/tag$/.test(i) && new RegExp(`<h5-${i.split('/')[2]}[\\s>]`).test(element))))
      .toEqual([`${dir}/element`]);
    // Its tag is the name of its folder, the class H5 and that name in capitals, the same whatever
    // the design: h5-field-date-range, H5FieldDateRange.
    const folder = dir.split('/')[2]!, pascal = folder.split('-').map((w) => w[0]!.toUpperCase() + w.slice(1)).join('');
    expect({ dir, defines: sources[tag]!.includes(`customElements.define('h5-${folder}', H5${pascal});`) }).toEqual({ dir, defines: true });
    // Of its element it exports only types, for its package entry.
    expect({ tag, values: /^export\s*[{*]/m.test(sources[tag]!) }).toEqual({ tag, values: false });
    const name = sources[`${dir}/element.ts`]!.match(/static readonly component(?:: string)? = '([\w-]+)'/)?.[1];
    expect({ dir, name }).toEqual({ dir, name: isUndrawn(tag) ? undefined : expect.any(String) });
    if (name) for (const design of DESIGNS) {
      const at = designDir(design);
      const installed = (await import(`../${at}/design`))[design] as Record<string, { styles?: unknown }>;
      expect({ design, dir, styles: installed[name!]?.styles !== undefined }).toEqual({ design, dir, styles: true });
    }
    // The catalog shows every component.
    expect({ dir, catalog: valueImports(catalogTags).includes(`../${dir}/tag`) }).toEqual({ dir, catalog: true });
  }
  // And the other way: a design has an entry only for a component, or its package would ship one
  // for a component that does not exist.
  const components = files.filter((f) => isTag(f) && !isUndrawn(f)).map((tag) => tag.split('/').slice(1, 3).join('/'));
  for (const design of DESIGNS) {
    expect({ design, entries: entries(root, design).map((p) => `${p.category}/${p.name}`) }).toEqual({ design, entries: components });
  }
});

// Verifies: ARCH-design-entry-shape
test('an entry has the name of a tag without h5-, the component declares what a design gives it under that name, and a design names only those', async () => {
  const of = (pattern: RegExp) => files.filter((f) => f.startsWith('components/')).flatMap((f) => [...sources[f]!.matchAll(pattern)].map((m) => m[1]!)).sort();
  const names = of(/static readonly component(?:: string)? = '([\w-]+)'/g);
  const tags = new Set(of(/customElements\.define\('h5-([\w-]+)'/g));
  expect(names.filter((name) => !tags.has(name))).toEqual([]);
  // The keys of the declarations in Components, one line each.
  const declared = files.filter((f) => /^components\/\w+\/[\w-]+\/element\.ts$/.test(f))
    .flatMap((f) => [...(sources[f]!.match(/interface Components \{([\s\S]*?)\n {2}\}/)?.[1] ?? '').matchAll(/^ {4}'?([\w-]+)'?:/gm)].map((m) => m[1]!)).sort();
  expect(declared).toEqual(names);
  for (const design of DESIGNS) {
    const keys = Object.keys((await import(`../${designDir(design)}/design`))[design] as object);
    expect({ design, unknown: keys.filter((key) => !names.includes(key)) }).toEqual({ design, unknown: [] });
  }
});

// Verifies: ARCH-design-entry-shape
test('every binding types its hooks for its component: designIcon always, option where the component has options', () => {
  const wrong: string[] = [];
  let bindings = 0;
  for (const f of files.filter((f) => /^components\/\w+\/[\w-]+\/element\.ts$/.test(f))) {
    const source = sources[f]!;
    const declared = source.match(/interface Components \{([\s\S]*?)\n {2}\}/)?.[1] ?? '';
    for (const [, name] of source.matchAll(/static readonly component(?:: string)? = '([\w-]+)'/g)) {
      // The hooks right after the name, in the same class.
      bindings++;
      const after = source.slice(source.search(new RegExp(`component(?:: string)? = '${name}'`))).split('\n').slice(1, 3).join('\n');
      if (!after.includes(`designIcon: DesignIcon<'${name}'>`)) wrong.push(`${f}: designIcon of ${name}`);
      const options = new RegExp(`^ {4}'?${name}'?: \\{.*\\boptions:`, 'm').test(declared);
      if (options !== after.includes(`option: DesignOption<'${name}'>`)) wrong.push(`${f}: option of ${name}`);
    }
  }
  // Every component that a design draws was found, one per tag and the entry and entry group, which
  // have no folder: a changed form of the name fails here.
  expect(bindings).toBe(files.filter((f) => isTag(f) && !isUndrawn(f)).length + 2);
  expect(wrong).toEqual([]);
});

// Verifies: ARCH-design-entry-shape
test('a binding reads its entry of the design only through the hooks of FacetElement', () => {
  const readers = files.filter((f) => f.startsWith('components/') && f !== 'components/shared/facet-element.ts' && f !== 'components/shared/design.ts')
    .filter((f) => /\bdesigns\s*\.\s*(?:entry|onInstall)\b|\bDesignRegistry\b/.test(sources[f]!));
  expect(readers).toEqual([]);
});

// Verifies: ARCH-design-entry-shape
test('a frame exports the headless styles of its component, and frames named after the tags of its folder', () => {
  const camel = (name: string) => name.replace(/-(.)/g, (_, c: string) => c.toUpperCase());
  for (const frame of files.filter((f) => /^components\/\w+\/[\w-]+\/frame\.ts$/.test(f))) {
    const dir = frame.slice(0, -'/frame.ts'.length), folder = dir.split('/')[2]!;
    const tags = [...(sources[`${dir}/tag.ts`] ?? '').matchAll(/customElements\.define\('h5-([\w-]+)'/g)].map((m) => camel(m[1]!));
    const exported = [...sources[frame]!.matchAll(/^export (?:const|function) (\w+)/gm)].map((m) => m[1]!);
    expect({ frame, headless: exported.includes(`${camel(folder)}Headless`) }).toEqual({ frame, headless: true });
    expect({ frame, frames: exported.filter((e) => e.endsWith('Frame') && !tags.includes(e.slice(0, -'Frame'.length))) }).toEqual({ frame, frames: [] });
  }
});

// Verifies: ARCH-design-entry-shape
test('a frame takes sizes only, no color and no function of a color role', () => {
  const frames = files.filter((f) => /^components\/.*\/frame\.ts$/.test(f)).map((f) => `${root}/${f}`);
  const program = ts.createProgram(frames, { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, resolveJsonModule: true, strict: true, noEmit: true });
  const checker = program.getTypeChecker();
  // A size is a number, or an object whose fields are sizes.
  const size = (type: ts.Type): boolean => (type.flags & ts.TypeFlags.NumberLike) !== 0
    || (type.getCallSignatures().length === 0 && (type.flags & ts.TypeFlags.Object) !== 0
      && type.getProperties().every((p) => size(checker.getNonNullableType(checker.getTypeOfSymbol(p))))
      && checker.getIndexInfosOfType(type).every((info) => size(info.type)));
  const wrong: string[] = [];
  let seen = 0;
  for (const file of frames) {
    const module = checker.getSymbolAtLocation(program.getSourceFile(file)!)!;
    for (const exported of checker.getExportsOfModule(module).filter((e) => e.name.endsWith('Frame'))) {
      for (const signature of checker.getTypeOfSymbol(exported).getCallSignatures()) {
        seen++;
        for (const parameter of signature.getParameters()) {
          if (!size(checker.getTypeOfSymbol(parameter))) wrong.push(`${relative(root, file)}: ${exported.name}(${parameter.name})`);
        }
      }
    }
  }
  expect(seen).toBeGreaterThan(30);
  expect(wrong).toEqual([]);
}, 60_000);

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

// Verifies: ACC-wcag-in-the-framework, ARCH-framework-and-designs
test('no file of a design draws forced colors of its own, unless for a part no other design draws', () => {
  // Forced colors replace every color of a design, so what a component looks like there is the
  // frame's. Each block is read by its braces, whatever else its media query asks.
  const blocks = (source: string) => {
    const found: string[] = [];
    for (let at = source.indexOf('forced-colors'); at >= 0; at = source.indexOf('forced-colors', at + 1)) {
      const media = source.lastIndexOf('@media', at), open = source.indexOf('{', at);
      if (media < 0 || open < 0 || source.slice(media, at).includes('}')) continue;
      let depth = 1, i = open + 1;
      while (depth && i < source.length) { if (source[i] === '{') depth++; else if (source[i] === '}') depth--; i++; }
      found.push(source.slice(media, i));
    }
    return found;
  };
  const design = (d: string) => files.filter((f) => f.startsWith(`designs/${d}/`)).map((f) => sources[f]).join('\n');
  const wrong: string[] = [];
  for (const d of DESIGNS) for (const file of files.filter((f) => f.startsWith(`designs/${d}/`))) {
    for (const block of blocks(sources[file]!)) {
      // Every rule of the block has to name a part, and no other design may name it.
      const rules = block.slice(block.indexOf('{') + 1, -1).split('}').map((r) => r.split('{')[0]!.trim()).filter(Boolean);
      const own = rules.every((rule) => {
        const parts = [...rule.matchAll(/\[part~?="([\w-]+)"\]/g)].map((m) => m[1]!);
        return parts.length && parts.every((part) => DESIGNS.every((o) => o === d || !design(o).includes(`"${part}"`)));
      });
      if (!own) wrong.push(`${file}: ${block.replace(/\s+/g, ' ').slice(0, 80)}`);
    }
  }
  expect(wrong).toEqual([]);
});

// Verifies: DSGN-designs-share-one-interface
// Verifies: ARCH-framework-and-designs
// Verifies: CMP-row-with-offsets
test('icons and breakpoints belong to the designs, but for the sizes of the row, which measure the row', () => {
  const wrong = files.filter((f) => f !== 'components/layouts/row/frame.ts' && ['behavior', 'binding', 'look'].includes(layer(f)) && /<path\b|\bd="|\((min-|max-)?(width|height)\s*[:<>]/.test(sources[f]!));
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

// Verifies: ARCH-framework-and-designs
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

// Verifies: CMP-control-groups
test('every component is in a category', () => {
  const folders = new Set(files.filter((f) => f.startsWith('components/')).map((f) => f.split('/')[1]!));
  expect([...folders].filter((f) => f !== 'shared' && !CATEGORIES.includes(f))).toEqual([]);
  const wrong = files.filter((f) => f.endsWith('/element.ts') && !(f.split('/').length === 4 && CATEGORIES.includes(f.split('/')[1]!)));
  expect(wrong).toEqual([]);
});

// Verifies: CMP-layout-by-attribute
test('a layout manager lies in components/shared/layouts/, without a tag; its entry point makes it known, its folder describes it, and no design has an entry for it', async () => {
  const managers = files.filter((f) => f.startsWith('components/shared/layouts/')).map((f) => f.slice('components/shared/layouts/'.length, -'.ts'.length));
  expect(managers).toEqual(['anchor', 'column']);
  expect(files.filter((f) => f.startsWith('components/layouts/') && f.endsWith('/layout.ts')).map((f) => f.split('/')[2])).toEqual(managers.map((name) => `layout-${name}`));
  for (const name of managers) {
    const source = sources[`components/shared/layouts/${name}.ts`]!, dir = `components/layouts/layout-${name}`;
    expect({ name, declared: source.includes(`: LayoutManager = {\n  name: '${name}',`), behavior: behaviors.has(`components/shared/layouts/${name}.ts`) }).toEqual({ name, declared: true, behavior: true });
    expect({ name, added: new RegExp(`^layouts\\.add\\(${name}\\);\narrangePage\\(\\);$`, 'm').test(sources[`${dir}/layout.ts`]!) }).toEqual({ name, added: true });
    expect({ name, described: await Bun.file(`${root}/${dir}/layout-${name}.md`).exists() }).toEqual({ name, described: true });
  }
  expect(files.filter((f) => /^components\/layouts\/layout-.*\/(element|tag|frame)\.ts$/.test(f) || /^designs\/\w+\/layouts\//.test(f))).toEqual([]);
  // Declared nowhere else, and a container names no manager it did not get from the application.
  expect(files.filter((f) => /: LayoutManager = \{/.test(sources[f]!) && !f.startsWith('components/shared/layouts/'))).toEqual([]);
  expect(files.filter((f) => !f.startsWith('components/layouts/') && imports(f).local.some((i) => i.startsWith('components/shared/layouts/')))).toEqual([]);
});

// Verifies: CMP-control-groups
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

// Verifies: CMP-field-by-type
test('the general field imports no other component, and knows every control with label, supporting, error and required', async () => {
  const seen = new Set<string>(), visit = (path: string) => {
    if (seen.has(path)) return;
    seen.add(path);
    // Only what is imported as code: the types of every component belong to those of a design.
    for (const next of valueImports(sources[tsFile(path)]!)) {
      const file = relative(root, resolve(root, dirname(path), next));
      if (next.startsWith('.') && sources[tsFile(file)]) visit(file);
    }
  };
  visit('components/controls/field/tag');
  expect(seen.size).toBeGreaterThan(4);
  expect([...seen].filter((path) => /^components\/\w+\/[\w-]+\//.test(path) && !path.startsWith('components/controls/field/') && !path.startsWith('components/shared/'))).toEqual([]);

  const parent = new Map<string, string>(), body = new Map<string, string>();
  for (const source of Object.values(sources)) for (const part of source.split(/^(?=export (?:abstract )?class )/m)) {
    const [, name, base] = /^export (?:abstract )?class (\w+)(?:<[^{]*>)? extends (\w+)/.exec(part) ?? [];
    if (name) { parent.set(name, base!); body.set(name, part); }
  }
  const declares = (name: string | undefined, property: string): boolean => !!name && (new RegExp(`^ {4}${property}: \\{`, 'm').test(body.get(name) ?? '') || declares(parent.get(name), property));
  const { TYPES } = await import('../components/controls/field/behavior');
  const fit = files.filter((f) => isTag(f) && f.startsWith('components/controls/') && f !== 'components/controls/field/tag.ts')
    .filter((f) => { const name = /class (\w+) extends/.exec(sources[f]!)![1]; return ['label', 'supporting', 'error', 'required'].every((p) => declares(name, p)); })
    .map((f) => `h5-${f.split('/')[2]}`);
  expect(Object.values(TYPES).map((type) => type.tag as string).sort()).toEqual(fit.sort());
});

// Verifies: NUC-documents-are-fixed
test('the overview names every shared part of the framework', async () => {
  const overview = await Bun.file(`${root}/docs/ARCHITECTURE.md`).text();
  // The rows of the table in "Shared parts": a design's own files share some of the names.
  const section = overview.split('\n## Shared parts\n')[1]?.split('\n## ')[0] ?? '';
  expect({ section: section.length > 0 }).toEqual({ section: true });
  const rows = section.split('\n').filter((line) => line.startsWith('| `')).map((row) => row.split(' | '));
  const cells = rows.map((cell) => cell[0]!).join('\n');
  const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // Every file of components/shared/ but those of a picker's folder: by a path that ends in
  // shared/<file>, or by its path below shared/ in the first cell of a row, such as `toggle.ts`.
  const files = [...new Bun.Glob('components/shared/**/*.ts').scanSync({ cwd: root })];
  // A picker's folder, whatever files it has: the date range has no code of its own.
  const pickers = [...new Set([...new Bun.Glob('components/shared/pickers/*/**').scanSync({ cwd: root })].map((f) => f.split('/')[3]!))];
  const shared = files.filter((f) => !/^components\/shared\/pickers\/[\w-]+\//.test(f));
  expect({ shared: shared.length > 20, pickers: pickers.length > 0 }).toEqual({ shared: true, pickers: true });
  const named = (file: string) => {
    const tail = file.slice('components/shared/'.length);
    return new RegExp(`\`(?:components/)?shared/${escape(tail)}\``).test(overview) || new RegExp(`\`${escape(tail)}\``).test(cells);
  };
  expect(shared.filter((file) => !named(file)).sort()).toEqual([]);
  // Each picker, by its name in what the row of pickers/<picker>/ says it contains.
  const contains = rows.find((cell) => cell[0] === '| `pickers/<picker>/`')?.[2] ?? '';
  expect(pickers.filter((picker) => !contains.includes(picker.replaceAll('-', ' '))).sort()).toEqual([]);
});

// Verifies: ACC-wcag-in-the-framework
test('a design takes in every forced-colors style of the framework that another design takes in', () => {
  // The styles of the framework for forced colors: an export whose name ends in Forced.
  const forced = files.filter((f) => f.startsWith('components/')).flatMap((f) => [...sources[f]!.matchAll(/export const (\w+Forced)\b/g)].map((m) => m[1]!));
  expect(forced.length).toBeGreaterThan(0);
  const word = (name: string) => new RegExp(`\\b${name}\\b`);
  // Taken in: named outside the imports and the comments.
  const body = (f: string) => sources[f]!.replace(/^import [^;]+;/gm, '').replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, '');
  const takers = (name: string) => DESIGNS.filter((d) => files.some((f) => f.startsWith(`designs/${d}/`) && word(name).test(body(f))));
  // One that no design takes in is part of another one, which a frame takes in.
  const unused = forced.filter((name) => takers(name).length === 0 && !files.some((f) => f.startsWith('components/') && word(name).test(body(f).replace(new RegExp(`export const ${name}\\b`), ''))));
  const partial = forced.map((name) => [name, takers(name)] as const).filter(([, by]) => by.length > 0 && by.length < DESIGNS.length);
  expect({ unused, partial }).toEqual({ unused: [], partial: [] });
});
