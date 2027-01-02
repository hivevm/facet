/**
 * The self-contained browser bundles, one per design and one headless, and the typeface of each
 * design (OPS-framework-and-design-packages). Builds every bundle into a temporary folder.
 */
import { afterAll, beforeAll, expect, test } from 'bun:test';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { buildBrowser, buildRelease, files } from '../build/browser';
import { TYPEFACES, licenseFile } from '../build/typeface';
import { presetsCss, presetsOf } from '../build/themes';
import { DESIGNS, designDir, entries } from '../build/places';
import { version } from '../package.json';

const root = `${import.meta.dir}/..`;
let tmp = '';
const out = (design: string) => `${tmp}/${design}`;
/** Every bundle: one per design, and the framework alone. */
const BUNDLES = [...DESIGNS, 'headless'];
const text = (design: string, file: string) => Bun.file(`${out(design)}/${file}`).text();
const js = async (design: string) => (await files(out(design))).filter((f) => f.endsWith('.js'));

beforeAll(async () => {
  tmp = await mkdtemp(`${tmpdir()}/facet-bundle-`);
  await Promise.all(BUNDLES.map((d) => buildBrowser(d, out(d), root, version)));
}, 60_000);
afterAll(() => rm(tmp, { recursive: true, force: true }));

/** Every module that a file imports, statically, by export … from, or dynamically. */
const specifiers = (code: string) => [
  ...code.matchAll(/(?:^|[;\s}])(?:import|export)\s*(?:[\w*\s{},$]*?\s*from\s*)?["']([^"']+)["']/g),
  ...code.matchAll(/\bimport\(\s*["']([^"']+)["']\s*\)/g),
].map((m) => m[1]!);

// Verifies: OPS-framework-and-design-packages, G-7
test('no file of a bundle imports a bare specifier: only relative imports', async () => {
  for (const design of BUNDLES) for (const file of await js(design)) {
    const bare = specifiers(await text(design, file)).filter((s) => !s.startsWith('./') && !s.startsWith('../'));
    expect({ design, file, bare }).toEqual({ design, file, bare: [] });
  }
});

test('every component and every layout has an entry, and facet.js loads all of them', async () => {
  const components = [...entries(root, 'compact').map((r) => r.name), 'field', 'layout-anchor', 'layout-column', 'row'];
  for (const design of BUNDLES) {
    const entries = (await files(out(design))).filter((f) => f.endsWith('.js') && !f.includes('/')).map((f) => f.slice(0, -3)).sort();
    expect(entries).toEqual([...components, 'facet'].sort());
    expect(specifiers(await text(design, 'facet.js')).every((s) => s.startsWith('./'))).toBe(true);
  }
});

test('a tag is registered in one file and Lit is in one file, whichever entries a page loads', async () => {
  for (const design of BUNDLES) {
    const defined: Record<string, string[]> = {}, lit: string[] = [];
    for (const file of await js(design)) {
      const code = await text(design, file);
      for (const [, tag] of code.matchAll(/customElements\.define\(\s*["']([a-z0-9-]+)["']/g)) (defined[tag!] ??= []).push(file);
      if (code.includes('litHtmlVersions')) lit.push(file);
    }
    expect(Object.values(defined).filter((where) => where.length !== 1)).toEqual([]);
    expect(Object.keys(defined).length).toBeGreaterThan(30);
    expect(lit).toHaveLength(1);
    expect(await text(design, lit[0]!)).not.toContain('Lit is in dev mode');
    // Entries only import, they define nothing themselves: select.js and dialog.js reach the same
    // shared files.
    expect(Object.values(defined).flat().every((file) => file.startsWith('chunks/'))).toBe(true);
  }
});

/**
 * Hosts whose URLs are only text: error messages of Lit and XML namespaces. A browser loads nothing
 * from them.
 */
const TEXT_ONLY = ['lit.dev', 'github.com/lit/lit', 'www.w3.org'];
/**
 * Where a browser would load a URL: CSS url() and @import, imports, fetch, new URL, src and href.
 */
const LOADING = [
  /url\(\s*["']?\s*(?:https?:)?\/\//, /@import\s+(?:url\()?\s*["']?(?:https?:)?\/\//,
  /(?:from|import)\s*\(?\s*["'`](?:https?:)?\/\//, /fetch\(\s*["'`](?:https?:)?\/\//, /new URL\(\s*["'`](?:https?:)?\/\//,
  /\b(?:src|href)\s*=\s*["'`]?(?:https?:)?\/\//,
];

/**
 * Problems of a text: URLs from other hosts where a browser loads them, and URLs that are not known
 * to be text only.
 */
function remote(code: string): string[] {
  const loading = LOADING.flatMap((pattern) => code.match(new RegExp(pattern, 'g')) ?? []);
  const unknown = [...code.matchAll(/https?:\/\/([^\s"'`)<>]+)/g)].map((m) => m[1]!).filter((url) => !TEXT_ONLY.some((host) => url.startsWith(host)));
  return [...loading, ...unknown];
}

test('nothing of a bundle loads a file from another host', async () => {
  for (const design of BUNDLES) for (const file of (await files(out(design))).filter((f) => /\.(js|css)$/.test(f))) {
    expect({ design, file, remote: remote(await text(design, file)) }).toEqual({ design, file, remote: [] });
  }
});

test('nothing that goes into the npm packages loads a file from another host', async () => {
  // The packages are the components and the themes; the comments of the sources may name where
  // something comes from.
  const sources = [...new Bun.Glob('{components,designs}/**/*.{ts,json}').scanSync({ cwd: root }), ...new Bun.Glob('designs/*/theme.css').scanSync({ cwd: root })];
  for (const file of sources) {
    const code = (await Bun.file(`${root}/${file}`).text()).replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, '');
    const loading = LOADING.flatMap((pattern) => code.match(new RegExp(pattern, 'g')) ?? []);
    expect({ file, loading }).toEqual({ file, loading: [] });
  }
});

test('each design brings its typeface: the theme imports it, the fonts and their licence lie beside it', async () => {
  for (const design of DESIGNS) {
    const all = await files(out(design)), { family } = TYPEFACES[design]!;
    expect((await text(design, 'theme.css')).startsWith('@import url("typeface.css");\n')).toBe(true);
    const css = await text(design, 'typeface.css');
    const used = [...css.matchAll(/url\("?([^")]+)"?\)/g)].map((m) => m[1]!);
    expect(used.length).toBeGreaterThan(0);
    expect(used.every((url) => url.startsWith('fonts/') && url.endsWith('.woff2') && all.includes(url))).toBe(true);
    expect(all.filter((f) => f.endsWith('.woff2')).sort()).toEqual([...used].sort());
    expect([...new Set([...css.matchAll(/font-family: '([^']+)'/g)].map((m) => m[1]))]).toEqual([family]);
    expect(all).toContain(licenseFile(family));
    expect(await text(design, licenseFile(family))).toContain('SIL OPEN FONT LICENSE Version 1.1');
  }
});

test('the typeface is the one that the design asks for', async () => {
  const asks = { material: entries(root, 'material').find((r) => r.name === 'button')!.file, compact: `${designDir('compact')}/css.ts`, carbon: `${designDir('carbon')}/css.ts` };
  for (const [design, file] of Object.entries(asks)) {
    const font = /typeface(?:-plain)?, '?([^',]+)'?,/.exec(await Bun.file(`${root}/${file}`).text())?.[1];
    expect(font).toBe(TYPEFACES[design]!.family);
  }
});

test('licences of facet and Lit are in every bundle, and SHA256SUMS covers every other file', async () => {
  for (const design of BUNDLES) {
    const all = await files(out(design));
    expect(all).toEqual(expect.arrayContaining(['LICENSE', 'NOTICE', 'licenses/lit-LICENSE.txt', 'licenses/lit-reactive-element-LICENSE.txt']));
    const sums = (await text(design, 'SHA256SUMS')).trim().split('\n').map((line) => line.split('  ')[1]);
    expect(sums).toEqual(all.filter((f) => f !== 'SHA256SUMS'));
  }
});

test('the checks find what they look for', () => {
  const code = `import {html} from "lit";import"./a.js";export * from 'lit/x.js';const m = import("lit-html");import { x } from "./chunks/y.js";`;
  expect(specifiers(code)).toEqual(['lit', './a.js', 'lit/x.js', './chunks/y.js', 'lit-html']);
  expect(remote(`a{src:url(https://cdn.example/f.woff2)} @import url("//fonts.example/css"); fetch("https://api.example/x");`)).toHaveLength(6);
  expect(remote(`throw Error("see https://lit.dev/msg/x"); const ns = "http://www.w3.org/2000/svg";`)).toEqual([]);
  expect(remote(`const doc = "https://example.com/doc";`)).toEqual(['example.com/doc']);
});

// Verifies: OPS-framework-and-design-packages
test('no development dependency runs an install script: IBM Plex would send telemetry (OPS-framework-and-design-packages)', async () => {
  const pkg = await Bun.file(`${root}/package.json`).json();
  expect(pkg.trustedDependencies ?? []).toEqual([]);
});

// Verifies: DSGN-themes-from-palettes
test('each bundle has the presets of its design in themes.css, and its README says how to choose one (DSGN-themes-from-palettes)', async () => {
  for (const design of DESIGNS) {
    expect(await text(design, 'themes.css')).toBe(presetsCss(design));
    const readme = await text(design, 'README.md');
    for (const { id } of presetsOf(design)) expect(readme).toContain(`\`${id}\``);
    expect(readme).toContain('data-h5-theme');
  }
});

// Verifies: OPS-release-carries-framework-and-designs
// Verifies: OPS-framework-and-design-packages, G-6
test('a release has per design the archive and the package file, headless with the framework\'s package, each also without the version, and SHA256SUMS of them all', async () => {
  const dir = `${tmp}/release`, pkg = `${tmp}/package.tgz`, framework = `${tmp}/framework.tgz`;
  await Bun.write(pkg, 'package of compact');
  await Bun.write(framework, 'package of the framework');
  const assets = await buildRelease(['compact', 'headless'], root, version, { compact: pkg, headless: framework }, dir, `${tmp}/staging`);
  expect(assets.sort()).toEqual([
    `facet-compact-${version}.tar.gz`, 'facet-compact.tar.gz', `hivevm-facet-compact-${version}.tgz`, 'hivevm-facet-compact.tgz',
    `facet-headless-${version}.tar.gz`, 'facet-headless.tar.gz', `hivevm-facet-${version}.tgz`, 'hivevm-facet.tgz',
  ].sort());
  expect(await Bun.file(`${dir}/hivevm-facet-compact.tgz`).text()).toBe('package of compact');
  expect(await Bun.file(`${dir}/hivevm-facet.tgz`).text()).toBe('package of the framework');
  const archive = await Bun.file(`${dir}/facet-compact-${version}.tar.gz`).bytes();
  expect(await Bun.file(`${dir}/facet-compact.tar.gz`).bytes()).toEqual(archive);
  const sums = (await Bun.file(`${dir}/SHA256SUMS`).text()).trim().split('\n').map((l) => l.split(/\s+\*?/));
  expect(sums.map(([, name]) => name).sort()).toEqual(assets.sort());
  for (const [sum, name] of sums) expect(new Bun.CryptoHasher('sha256').update(await Bun.file(`${dir}/${name}`).bytes()).digest('hex')).toBe(sum!);
}, 60_000);
