/**
 * The npm packages (OPS-framework-and-design-packages): the framework, @hivevm/facet, and a package
 * per design, @hivevm/facet-<design>, which names the framework as a peer dependency of its own
 * version. Neither bundles Lit, a design bundles no part of the framework: a page has one copy of
 * each, whatever packages it installs.
 */
import { $, Glob, type BunPlugin } from 'bun';
import { mkdir, rm } from 'node:fs/promises';
import { dirname, relative, resolve } from 'node:path';
import { themeWithTypeface, writeTypeface } from './typeface';
import { presetsCss } from './themes';
import { designDir, entries, themeFile } from './places';

/** The name of the framework's package; a design's is `${FRAMEWORK}-<design>`. */
export const FRAMEWORK = '@hivevm/facet';

/**
 * Entry points of a component besides its tag: <name>/behavior, <name>/element, <name>/frame and,
 * where it has one, <name>/view. They register no tag: a project subclasses a binding and registers
 * a tag of its own, and a design builds its entries on the frames.
 */
const PARTS = ['behavior', 'element', 'frame', 'view'];
/** Entry points of a picker, a view in the shadow root of a field: pickers/<picker>/<part>. */
const PICKER_PARTS = ['behavior', 'frame', 'view'];

/**
 * Entry points of the framework as a whole: the texts of every language, the call that installs a
 * design and its types, the helpers of the looks, and the look of the buttons of a picker.
 */
export const LIBRARY: Record<string, string> = {
  messages: 'components/shared/messages.ts',
  design: 'components/shared/design.ts',
  css: 'components/shared/css.ts',
  'picker-actions': 'components/shared/pickers/actions.ts',
};

const scan = (root: string, pattern: string) => [...new Glob(pattern).scanSync({ cwd: root })].sort();
const js = (file: string) => `./${file.slice(0, -'.ts'.length)}.js`;

/**
 * The entry point of the framework that a file of it is, without its extension; undefined for a
 * file that is none (OPS-framework-and-design-packages §1):
 * - components/<category>/<name>/tag → @hivevm/facet/<name>, which registers the tag;
 * - components/layouts/<name>/layout → @hivevm/facet/<name>, which makes the layout known;
 * - components/<category>/<name>/<part> → @hivevm/facet/<name>/<part>: behavior, element (the
 *   binding), frame, view;
 * - components/shared/pickers/<picker>/<part> → @hivevm/facet/pickers/<picker>/<part>;
 * - components/shared/<file> → @hivevm/facet/shared/<file>: the base classes and what several
 *   components share;
 * - a file of LIBRARY → its name, such as @hivevm/facet/design.
 */
export function frameworkEntry(path: string): string | undefined {
  const library = Object.entries(LIBRARY).find(([, file]) => file.slice(0, -'.ts'.length) === path)?.[0];
  if (library) return `${FRAMEWORK}/${library}`;
  const parts = path.split('/');
  if (parts[0] !== 'components') return undefined;
  if (parts[1] === 'shared') {
    if (parts.length === 3) return `${FRAMEWORK}/shared/${parts[2]}`;
    if (parts.length === 5 && parts[2] === 'pickers' && PICKER_PARTS.includes(parts[4]!)) return `${FRAMEWORK}/pickers/${parts[3]}/${parts[4]}`;
    return undefined;
  }
  if (parts.length !== 4) return undefined;
  const [, , name, part] = parts;
  if (part === 'tag' || part === 'layout') return `${FRAMEWORK}/${name}`;
  return PARTS.includes(part!) ? `${FRAMEWORK}/${name}/${part}` : undefined;
}

/** Every file of the framework that is an entry point, from the root of the repository. */
const frameworkSources = (root: string) => [...new Set([
  ...scan(root, 'components/**/*.ts').filter((file) => frameworkEntry(file.slice(0, -'.ts'.length))),
  ...Object.values(LIBRARY),
])].sort();

/** Common fields of every package. */
async function manifest(root: string) {
  const { version, license, author, dependencies } = await Bun.file(`${root}/package.json`).json();
  return { version: version as string, license, author, type: 'module', dependencies };
}

/**
 * The framework's package in out: every tag, part and library entry point, built in one go so that
 * what several share is in one file and every tag is registered once; Lit stays a dependency.
 */
export async function buildFramework(root: string, out: string): Promise<void> {
  root = resolve(root);
  const sources = frameworkSources(root);
  await rm(out, { recursive: true, force: true });
  await mkdir(out, { recursive: true });
  const result = await Bun.build({ entrypoints: sources.map((f) => `${root}/${f}`), outdir: out, root, splitting: true, external: ['lit', 'lit/*'] });
  if (!result.success) throw new AggregateError(result.logs, 'the framework package failed');
  await declarations(root, out, sources, (file) => file.startsWith('components/') ? file : undefined);
  await Bun.write(`${out}/package.json`, `${JSON.stringify({
    name: FRAMEWORK, ...await manifest(root),
    exports: {
      ...Object.fromEntries(sources.map((file) => [`.${frameworkEntry(file.slice(0, -'.ts'.length))!.slice(FRAMEWORK.length)}`, js(file)])),
      './package.json': './package.json',
    },
  }, null, 2)}\n`);
  await $`cp README.md LICENSE NOTICE ${out}`.cwd(root);
}

/**
 * Resolves an import of the framework from a design to the framework's entry point, external: the
 * design's package does not contain it. Fails on a file that is no entry point.
 */
const toFramework = (root: string): BunPlugin => ({
  name: 'framework-as-peer',
  setup(build) {
    build.onResolve({ filter: /^\.{1,2}\/.*\bcomponents\// }, ({ path, importer }) => {
      const target = relative(root, resolve(dirname(importer), path)).replace(/\.(ts|js)$/, '');
      if (target.startsWith('..') || !target.startsWith('components/')) return undefined;
      const entry = frameworkEntry(target);
      if (!entry) throw new Error(`${importer} imports ${target}, which is no entry point of ${FRAMEWORK}`);
      return { path: entry, external: true };
    });
  },
});

/**
 * The package of a design in out: the design as its main entry point, the entry of each component
 * under its name, the looks under looks/, the theme with the presets and the typeface. The
 * framework is a peer dependency of the same version; no file contains a part of it.
 */
export async function buildDesign(design: string, root: string, out: string): Promise<void> {
  root = resolve(root);
  const dir = designDir(design);
  const looks = scan(root, `${dir}/*.ts`).filter((f) => !/\/design\.ts$/.test(f));
  const components = entries(root, design);
  const sources = [`${dir}/design.ts`, ...looks, ...components.map((c) => c.file)];
  await rm(out, { recursive: true, force: true });
  await mkdir(out, { recursive: true });
  const result = await Bun.build({
    entrypoints: sources.map((f) => `${root}/${f}`), outdir: out, root: `${root}/${dir}`, splitting: true,
    external: ['lit', 'lit/*'], plugins: [toFramework(root)],
  });
  if (!result.success) throw new AggregateError(result.logs, `the package of ${design} failed`);
  await declarations(root, out, sources, (file) => file.startsWith(`${dir}/`) ? file.slice(dir.length + 1) : undefined);
  const own = (file: string) => js(file.slice(dir.length + 1));
  const base = await manifest(root);
  await Bun.write(`${out}/package.json`, `${JSON.stringify({
    name: `${FRAMEWORK}-${design}`, ...base,
    exports: {
      '.': own(`${dir}/design.ts`),
      ...Object.fromEntries(components.map((c) => [`./${c.name}`, own(c.file)])),
      ...Object.fromEntries(looks.map((file) => [`./looks/${file.slice(dir.length + 1, -'.ts'.length)}`, own(file)])),
      './theme.css': './theme.css',
      './themes.css': './themes.css',
      './typeface.css': './typeface.css',
      './fonts/*': './fonts/*',
    },
    peerDependencies: { [FRAMEWORK]: base.version },
  }, null, 2)}\n`);
  // The theme imports the typeface of the design, whose files lie beside it.
  await Bun.write(`${out}/theme.css`, themeWithTypeface(await Bun.file(`${root}/${themeFile(design)}`).text()));
  // The presets of the catalog, chosen by data-h5-theme on the root (DSGN-themes-from-palettes).
  await Bun.write(`${out}/themes.css`, presetsCss(design));
  await writeTypeface(design, out, root);
  await $`cp README.md LICENSE NOTICE ${out}`.cwd(root);
}

/**
 * The type declarations of sources, into out at the path that place gives a file of the package
 * (undefined: not in this package). An import of a file of the framework from outside of it becomes
 * its entry point.
 */
async function declarations(root: string, out: string, sources: string[], place: (file: string) => string | undefined): Promise<void> {
  const tmp = `${out}.types`, config = `${out}.tsconfig.json`;
  await Bun.write(config, JSON.stringify({
    extends: `${root}/tsconfig.json`, include: sources.map((file) => `${root}/${file}`),
    compilerOptions: { noEmit: false, declaration: true, emitDeclarationOnly: true, rootDir: root, outDir: tmp, types: [] },
  }));
  try {
    await $`bunx --bun tsc -p ${config}`.cwd(root);
    for (const emitted of scan(tmp, '**/*.d.ts')) {
      const file = emitted.slice(0, -'.d.ts'.length), target = place(file);
      if (target === undefined) continue;
      await Bun.write(`${out}/${target}.d.ts`, finishTypes(await Bun.file(`${tmp}/${emitted}`).text(), file, place, await source(root, file)));
    }
  } finally {
    await rm(tmp, { recursive: true, force: true });
    await rm(config, { force: true });
  }
}

const source = async (root: string, file: string) => {
  const ts = Bun.file(`${root}/${file}.ts`);
  return (await ts.exists()) ? ts.text() : '';
};

/**
 * Makes a declaration file usable in other projects, whatever their settings are: relative imports
 * and module augmentations with their extension, as Node resolves them; an import of a file of the
 * framework outside of this package by its entry point; and the tags a file registers in
 * HTMLElementTagNameMap.
 */
function finishTypes(text: string, file: string, place: (file: string) => string | undefined, code: string): string {
  if (/(from |import\()['"][^'"]*\.json/.test(text)) throw new Error(`${file}: a type refers to a specification, which is not part of the package`);
  text = text.replace(/(from |import\(|import |declare module )(['"])(\.{1,2}\/[^'"]+)\2/g, (_, before: string, quote: string, path: string) => {
    const target = resolve('/', dirname(file), path).slice(1).replace(/\.(js|ts)$/, '');
    if (place(target) !== undefined) return `${before}${quote}${path}.js${quote}`;
    const entry = frameworkEntry(target);
    if (!entry) throw new Error(`${file}: a type refers to ${target}, which is no entry point of ${FRAMEWORK}`);
    return `${before}${quote}${entry}${quote}`;
  });
  // Lets querySelector('h5-select') and createElement return the right class.
  const tags = [...code.matchAll(/customElements\.define\('(.*?)', (\w+)\)/g)].map(([, tag, type]) => `        '${tag}': ${type};`);
  return tags.length ? `${text}declare global {\n    interface HTMLElementTagNameMap {\n${tags.join('\n')}\n    }\n}\n` : text;
}

/** A package that the build makes: its folder, the name of its package file, and its design. */
export interface Package { dir: string; file: string; design?: string }

/**
 * Builds the framework and every design into dist, dist/facet and dist/<design>, emptied first, and
 * returns them with the names of their package files: hivevm-facet-<version>.tgz and
 * hivevm-facet-<design>-<version>.tgz.
 */
export async function buildPackages(root: string, dist: string, designs: string[]): Promise<Package[]> {
  const { version } = await Bun.file(`${root}/package.json`).json();
  const packages: Package[] = [
    { dir: `${dist}/facet`, file: `hivevm-facet-${version}.tgz` },
    ...designs.map((design) => ({ dir: `${dist}/${design}`, file: `hivevm-facet-${design}-${version}.tgz`, design })),
  ];
  await rm(dist, { recursive: true, force: true });
  await Promise.all(packages.map(({ dir, design }) => design ? buildDesign(design, root, dir) : buildFramework(root, dir)));
  return packages;
}

/**
 * Writes the package file of each package into the folder into. Returns their paths by the bundle
 * they go with in a release: the design's, and headless for the framework's.
 */
export async function pack(packages: Package[], into: string): Promise<Record<string, string>> {
  await mkdir(into, { recursive: true });
  for (const { dir, file } of packages) await $`bun pm pack --quiet --filename ${into}/${file}`.cwd(dir).quiet();
  return Object.fromEntries(packages.map(({ file, design }) => [design ?? 'headless', `${into}/${file}`]));
}
