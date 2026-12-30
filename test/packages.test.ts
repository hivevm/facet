/**
 * The npm packages (OPS-framework-and-design-packages): the framework, @hivevm/facet, and a package
 * per design that plugs into it. Builds and packs them into a temporary folder, and installs them
 * in a project of its own there, as a project would.
 */
import { afterAll, beforeAll, expect, test } from 'bun:test';
import { mkdtemp, mkdir, rm, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, resolve } from 'node:path';
import { realpathSync } from 'node:fs';
import { $ } from 'bun';
import { chromium, type Browser } from 'playwright-core';
import { files } from '../build/browser';
import { FRAMEWORK, buildPackages, frameworkEntry, pack, type Package } from '../build/packages';
import { DESIGNS, designDir } from '../build/places';
import { version } from '../package.json';

const root = `${import.meta.dir}/..`;
let tmp = '', packages: Package[] = [], tgz: Record<string, string> = {};
const framework = () => packages.find((p) => !p.design)!;
const design = (name: string) => packages.find((p) => p.design === name)!;
const json = (dir: string) => Bun.file(`${dir}/package.json`).json();

beforeAll(async () => {
  tmp = await mkdtemp(`${tmpdir()}/facet-packages-`);
  packages = await buildPackages(root, `${tmp}/dist`, DESIGNS);
  tgz = await pack(packages, `${tmp}/files`);
}, 120_000);
afterAll(() => rm(tmp, { recursive: true, force: true }));

/** Every module that a file imports, statically, by export … from, or dynamically. */
const specifiers = (code: string) => [
  ...code.matchAll(/(?:^|[;\s}])(?:import|export)\s*(?:[\w*\s{},$]*?\s*from\s*)?["']([^"']+)["']/g),
  ...code.matchAll(/\bimport\(\s*["']([^"']+)["']\s*\)/g),
].map((m) => m[1]!);
const bare = (s: string) => !s.startsWith('./') && !s.startsWith('../');

// Verifies: OPS-framework-and-design-packages, OPS-release-carries-framework-and-designs
test('pack writes the package file of the framework and of each design, by the bundle each goes with in a release', () => {
  expect(Object.fromEntries(Object.entries(tgz).map(([look, file]) => [look, file.split('/').at(-1)]))).toEqual({
    headless: `hivevm-facet-${version}.tgz`, ...Object.fromEntries(DESIGNS.map((d) => [d, `hivevm-facet-${d}-${version}.tgz`])),
  });
});

// Verifies: OPS-framework-and-design-packages
test('a design names the framework as a peer dependency of its own version, and bundles neither the framework nor Lit', async () => {
  const exports = Object.keys((await json(framework().dir)).exports).map((e) => `${FRAMEWORK}${e.slice(1)}`);
  for (const name of DESIGNS) {
    const { dir } = design(name), manifest = await json(dir);
    expect({ name, manifest: { name: manifest.name, version: manifest.version, peer: manifest.peerDependencies, dependencies: Object.keys(manifest.dependencies) } })
      .toEqual({ name, manifest: { name: `${FRAMEWORK}-${name}`, version, peer: { [FRAMEWORK]: version }, dependencies: ['lit'] } });
    // The framework's entry points that the sources of the design import as values: the package
    // imports each of them, rather than containing it.
    const wanted = new Set<string>(), used = new Set<string>();
    for (const source of new Bun.Glob(`${designDir(name)}/**/*.ts`).scanSync({ cwd: root })) {
      for (const [, path] of (await Bun.file(`${root}/${source}`).text()).matchAll(/^import (?!type )[^;]*?from '(\.[^']+)'/gm)) {
        const entry = frameworkEntry(resolve('/', dirname(source), path!).slice(1));
        if (entry) wanted.add(entry);
      }
    }
    for (const file of (await files(dir)).filter((f) => f.endsWith('.js'))) {
      const code = await Bun.file(`${dir}/${file}`).text(), imported = specifiers(code).filter(bare);
      for (const s of imported) if (s.startsWith(`${FRAMEWORK}/`)) used.add(s);
      // Lit's code and a binding's: neither is in the design's package, only imported.
      expect({ name, file, lit: code.includes('litHtmlVersions'), binding: /customElements\.define|extends (?:FacetElement|LitElement)\b/.test(code) })
        .toEqual({ name, file, lit: false, binding: false });
      expect({ name, file, unknown: imported.filter((s) => s !== 'lit' && !s.startsWith('lit/') && !exports.includes(s)) }).toEqual({ name, file, unknown: [] });
    }
    expect({ name, imports: [...used].sort() }).toEqual({ name, imports: [...wanted].sort() });
    expect(wanted.size).toBeGreaterThan(3);
  }
});

// Verifies: OPS-framework-and-design-packages
test('the framework names Lit as a dependency and does not bundle it; it registers every tag', async () => {
  const { dir } = framework(), manifest = await json(dir);
  expect({ name: manifest.name, version: manifest.version, dependencies: Object.keys(manifest.dependencies), peer: manifest.peerDependencies })
    .toEqual({ name: FRAMEWORK, version, dependencies: ['lit'], peer: undefined });
  const all = (await files(dir)).filter((f) => f.endsWith('.js')), defined: string[] = [];
  for (const file of all) {
    const code = await Bun.file(`${dir}/${file}`).text();
    expect({ file, lit: code.includes('litHtmlVersions'), bare: specifiers(code).filter(bare).filter((s) => s !== 'lit' && !s.startsWith('lit/')) })
      .toEqual({ file, lit: false, bare: [] });
    defined.push(...[...code.matchAll(/customElements\.define\(\s*["']([a-z0-9-]+)["']/g)].map((m) => m[1]!));
  }
  expect(defined.length).toBe(new Set(defined).size);
  expect(defined.length).toBeGreaterThan(30);
});

// Verifies: OPS-framework-and-design-packages
test('every entry point of every package is there, with its type declarations', async () => {
  for (const { dir } of packages) {
    for (const [entry, target] of Object.entries((await json(dir)).exports as Record<string, string>)) {
      if (target.includes('*')) continue;
      expect({ entry, there: await Bun.file(`${dir}/${target}`).exists() }).toEqual({ entry, there: true });
      if (target.endsWith('.js')) expect({ entry, types: await Bun.file(`${dir}/${target.replace(/\.js$/, '.d.ts')}`).exists() }).toEqual({ entry, types: true });
    }
  }
});

/**
 * The code blocks in JavaScript and TypeScript of the README that import Facet, and nothing but
 * Facet and Lit: what a project types after installing the package files.
 */
function readmeExamples(readme: string): string[] {
  return [...readme.matchAll(/^```(?:js|ts)\n([\s\S]*?)^```$/gm)].map((m) => m[1]!)
    .filter((code) => specifiers(code).some((s) => s.startsWith(FRAMEWORK)) && specifiers(code).every((s) => s.startsWith(FRAMEWORK) || s === 'lit'));
}

/**
 * A project of its own with the package files of the framework and of compact unpacked in its
 * node_modules, and Lit; main.ts imports a component and installs the design unless the address
 * says #headless.
 */
let made: Promise<string> | undefined;
const project = () => (made ??= scratch());
async function scratch(): Promise<string> {
  const app = `${tmp}/app`, modules = `${app}/node_modules`;
  await mkdir(`${modules}/@hivevm`, { recursive: true });
  for (const [file, name] of [[tgz.headless!, 'facet'], [tgz.compact!, 'facet-compact']] as const) {
    await mkdir(`${modules}/@hivevm/${name}`, { recursive: true });
    await $`tar -xzf ${file} -C ${modules}/@hivevm/${name} --strip-components=1`;
  }
  await symlink(dirname(realpathSync(Bun.resolveSync('lit/package.json', root))), `${modules}/lit`);
  await Bun.write(`${app}/main.ts`, `import { install } from '${FRAMEWORK}/design';
import '${FRAMEWORK}/button';
import '${FRAMEWORK}/entry-list';
import { SelectElement } from '${FRAMEWORK}/select/element';
import { FacetElement } from '${FRAMEWORK}/shared/facet-element';
import { calendarHeadless } from '${FRAMEWORK}/pickers/calendar/frame';
import { compactFieldStyles } from '${FRAMEWORK}-compact/looks/field';

import { compact } from '${FRAMEWORK}-compact';

// What a design or a component of its own builds on.
export class MySelect extends SelectElement {}
export const parts = [FacetElement, calendarHeadless, compactFieldStyles];

const button: HTMLElementTagNameMap['h5-button'] = document.createElement('h5-button');
// A tag.ts that registers several tags names each of them.
const group: HTMLElementTagNameMap['h5-entry-group'] | null = document.querySelector('h5-entry-group');
void group;
button.textContent = 'Save';
document.body.append(button);
if (location.hash !== '#headless') install(compact);
`);
  // The declarations do not depend on the settings of the project: a bundler's resolution, and
  // Node's.
  for (const [name, module] of [['bundler', 'ESNext'], ['node16', 'Node16']]) {
    await Bun.write(`${app}/tsconfig.${name}.json`, JSON.stringify({
      compilerOptions: { target: 'ES2022', module, moduleResolution: name, lib: ['ES2022', 'DOM', 'DOM.Iterable'], strict: true, noEmit: true, types: [] },
      include: ['main.ts'],
    }));
  }
  await Bun.write(`${app}/package.json`, JSON.stringify({ name: 'app', type: 'module', private: true }));
  // The examples of the README, each a module of its own, and what a bundler gives a stylesheet.
  const examples = readmeExamples(await Bun.file(`${root}/README.md`).text());
  for (const [i, code] of examples.entries()) await Bun.write(`${app}/readme/${i}.ts`, code);
  await Bun.write(`${app}/readme/specifiers.json`, JSON.stringify(examples.flatMap(specifiers)));
  await Bun.write(`${app}/readme/css.d.ts`, "declare module '*.css';\n");
  for (const [name, module] of [['bundler', 'ESNext'], ['node16', 'Node16']]) {
    await Bun.write(`${app}/tsconfig.readme-${name}.json`, JSON.stringify({
      compilerOptions: { target: 'ES2022', module, moduleResolution: name, lib: ['ES2022', 'DOM', 'DOM.Iterable'], strict: true, noEmit: true, types: [] },
      include: ['readme/*.ts'],
    }));
  }
  return app;
}

// Verifies: OPS-framework-and-design-packages
test('a project that installs the framework and a design type-checks and builds; in a browser the component renders in the design, without it headless', async () => {
  const app = await project();
  for (const resolution of ['bundler', 'node16']) {
    const checked = await $`bunx --bun tsc -p ${app}/tsconfig.${resolution}.json`.cwd(root).nothrow().quiet();
    expect({ resolution, tsc: checked.exitCode, out: checked.stdout.toString() }).toEqual({ resolution, tsc: 0, out: '' });
  }
  const built = await Bun.build({ entrypoints: [`${app}/main.ts`], outdir: `${app}/out`, target: 'browser', define: { 'process.env.NODE_ENV': '"production"' } });
  expect(built.success).toBe(true);

  let browser: Browser | undefined;
  // The pull requests on GitHub set FACET_BROWSERS=all: there a missing browser is an error
  // (OPS-tests-in-two-gate-jobs).
  try { browser = await chromium.launch(); } catch (error) { if (process.env.FACET_BROWSERS === 'all') throw error; return; }
  const server = Bun.serve({ port: 0, fetch: (r) => {
    const path = new URL(r.url).pathname;
    if (path === '/') return new Response('<!doctype html><html lang="en"><head><link rel="stylesheet" href="/theme.css"><script type="module" src="/main.js"></script></head><body></body></html>', { headers: { 'content-type': 'text/html' } });
    const file = path === '/main.js' ? `${app}/out/main.js` : `${app}/node_modules/@hivevm/facet-compact${path}`;
    return new Response(Bun.file(file));
  } });
  try {
    const look = async (hash: string) => {
      const page = await browser!.newPage();
      await page.goto(`http://localhost:${server.port}/${hash}`);
      await page.waitForFunction(() => document.querySelector('h5-button')?.shadowRoot?.querySelector('button'));
      const result = await page.evaluate(() => getComputedStyle(document.querySelector('h5-button')!.shadowRoot!.querySelector('button')!).fontFamily);
      await page.close();
      return result;
    };
    // Compact draws in Inter; headless in the font of the page.
    expect({ design: (await look('')).includes('Inter'), headless: (await look('#headless')).includes('Inter') }).toEqual({ design: true, headless: false });
  } finally {
    server.stop(true);
    await browser.close();
  }
}, 120_000);

// Verifies: OPS-framework-and-design-packages
test('the examples of the README type-check against the package files', async () => {
  const app = await project();
  const count = [...new Bun.Glob('readme/*.ts').scanSync({ cwd: app })].length - 1;
  // tsc does not resolve an import for its side effect, such as of a tag or a stylesheet: every
  // address must be an entry point of the installed packages.
  const unresolved = (await Bun.file(`${app}/readme/specifiers.json`).json() as string[]).filter((s) => {
    try { Bun.resolveSync(s, app); return false; } catch { return true; }
  });
  expect(unresolved).toEqual([]);
  // Install, presets, languages, TypeScript, extending, replacing an entry, deriving a design, no
  // design.
  expect(count).toBeGreaterThanOrEqual(10);
  for (const resolution of ['bundler', 'node16']) {
    const checked = await $`bunx --bun tsc -p ${app}/tsconfig.readme-${resolution}.json`.cwd(root).nothrow().quiet();
    expect({ resolution, tsc: checked.exitCode, out: checked.stdout.toString() }).toEqual({ resolution, tsc: 0, out: '' });
  }
}, 120_000);
