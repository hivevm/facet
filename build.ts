/**
 * Builds one package per design in dist/<design>. All have the same name, entry points, tags and
 * properties: a project chooses the design by the package it installs, and nothing else depends on
 * it. With the argument "pack", also their package files. With "demo", standalone catalog pages
 * (catalog/dist/) instead. With "browser", the self-contained browser bundles and their release
 * archives in dist/release (OPS-release-assets). With "release", all assets of a release in
 * dist/release: the archives of the bundles and the package files, each also under a name without
 * the version, for the address of the latest release, and SHA256SUMS over all of them
 * (OPS-release-assets).
 */
import { $, Glob } from 'bun';
import { buildRelease } from './build/browser';
import { themeWithTypeface, writeTypeface } from './build/typeface';
import { presetsCss } from './build/themes';
import { name, version, license, author, dependencies } from './package.json';

const DESIGNS = ['material', 'compact', 'carbon'];
/**
 * Entry points of a component without a design, besides its renderer: <name>/behavior and
 * <name>/element. They register no tag, so other projects can build their own designs and
 * components on them.
 */
const PARTS = ['behavior', 'element'];
/** Entry points of the whole library: the texts of every language (@hivevm/facet/messages). */
const LIBRARY = { messages: 'components/shared/messages.ts' };
const scan = (pattern: string) => [...new Glob(pattern).scanSync({ cwd: import.meta.dir, dot: true })].sort();
$.cwd(import.meta.dir);

if (process.argv[2] === 'demo') {
  await $`bun catalog/generate.ts`;
  for (const page of scan('catalog/.out/*.html')) await $`bun build ./${page} --compile --target=browser --outdir=catalog/dist`;
} else if (process.argv[2] === 'browser') {
  for (const archive of await buildRelease(DESIGNS, import.meta.dir, version)) console.log(`dist/release/${archive}`);
} else if (process.argv[2] === 'release') {
  await $`rm -rf dist`;
  await Promise.all(DESIGNS.map(buildPackage));
  await $`mkdir -p dist/packages`;
  const packages: Record<string, string> = {};
  for (const design of DESIGNS) {
    packages[design] = `${import.meta.dir}/dist/packages/hivevm-facet-${design}-${version}.tgz`;
    await $`bun pm pack --quiet --filename ${packages[design]}`.cwd(`${import.meta.dir}/dist/${design}`);
  }
  for (const asset of await buildRelease(DESIGNS, import.meta.dir, version, packages)) console.log(`dist/release/${asset}`);
} else {
  await $`rm -rf dist`;
  await Promise.all(DESIGNS.map(buildPackage));
  if (process.argv[2] === 'pack') for (const design of DESIGNS) await $`bun pm pack --filename ${import.meta.dir}/hivevm-facet-${design}-${version}.tgz`.cwd(`${import.meta.dir}/dist/${design}`);
}

async function buildPackage(design: string) {
  const out = `dist/${design}`, renderers = scan(`components/*/*/renderers/${design}.ts`), parts = scan(`components/*/*/{${PARTS}}.ts`), library = Object.values(LIBRARY);
  // Components on the design plugin: the framework registers the tag, and the bridge of the design
  // installs it (ARCH-framework-and-designs), until the framework has a package of its own.
  const tags = scan('components/*/*/tag.ts'), plugin = `components/shared/${design}/plugin.ts`;
  const moved = new Set(tags.map((file) => file.split('/')[2]));
  const sources = [...renderers.filter((file) => !moved.has(file.split('/')[2])), ...tags, plugin, ...parts, ...library];
  const config = `dist/tsconfig.${design}.json`;
  await Bun.write(config, JSON.stringify({
    extends: '../tsconfig.json', include: sources.map((file) => `../${file}`),
    compilerOptions: { noEmit: false, declaration: true, emitDeclarationOnly: true, rootDir: '../components', outDir: design, types: [] },
  }));
  await Promise.all([
    // One build for all: parts used by several components become shared files, so that each is
    // registered only once.
    $`bun build ${sources} --outdir=${out} --root=components --splitting --external lit`,
    $`bunx --bun tsc -p ${config}`,
  ]);
  for (const file of scan(`${out}/**/*.d.ts`)) await Bun.write(file, await finishTypes(file, file.replace(out, 'components').replace('.d.ts', '.ts')));

  // components/<category>/<name>/<part>.ts: the category orders the sources, the entry points stay
  // flat (@hivevm/facet/<name>/<part>).
  const output = (file: string) => `./${file.slice('components/'.length, -'.ts'.length)}.js`;
  const flat = (file: string) => `./${file.split('/').slice(2).join('/').slice(0, -'.ts'.length)}`;
  await Bun.write(`${out}/package.json`, `${JSON.stringify({
    name, version, license, author, type: 'module',
    exports: {
      ...Object.fromEntries(renderers.map((file) => [`./${file.split('/')[2]}`, output(moved.has(file.split('/')[2]) ? plugin : file)])),
      ...Object.fromEntries(parts.map((file) => [flat(file), output(file)])),
      ...Object.fromEntries(Object.entries(LIBRARY).map(([entry, file]) => [`./${entry}`, `./${file.slice('components/'.length, -'.ts'.length)}.js`])),
      './theme.css': './theme.css',
      './themes.css': './themes.css',
      './typeface.css': './typeface.css',
      './fonts/*': './fonts/*',
    },
    dependencies,
  }, null, 2)}\n`);
  // The theme imports the typeface of the design, whose files lie beside it
  // (OPS-package-per-design).
  await Bun.write(`${out}/theme.css`, themeWithTypeface(await Bun.file(`theme/${design}.css`).text()));
  // The presets of the catalog, chosen by data-h5-theme on the root (DSGN-themes-and-presets).
  await Bun.write(`${out}/themes.css`, presetsCss(design));
  await writeTypeface(design, out, import.meta.dir);
  await $`cp README.md LICENSE NOTICE ${out}`;
}

/** Makes a declaration file usable in other projects, whatever their settings are. */
async function finishTypes(file: string, source: string): Promise<string> {
  let text = await Bun.file(file).text();
  if (/(from |import\()['"][^'"]*\.json/.test(text)) throw new Error(`${file}: a type refers to a specification, which is not part of the package`);
  // Without the extension, Node's module resolution does not find them.
  text = text.replace(/(from |import\(|import )(['"])(\.{1,2}\/[^'"]+)\2/g, '$1$2$3.js$2');
  // Lets querySelector('h5-select') and createElement return the right class.
  const [, tag, type] = /customElements\.define\('(.*?)', (\w+)\)/.exec(await Bun.file(source).text()) ?? [];
  return tag ? `${text}declare global {\n    interface HTMLElementTagNameMap {\n        '${tag}': ${type};\n    }\n}\n` : text;
}
