/**
 * Self-contained browser bundle of a design, or of the framework alone, headless
 * (OPS-framework-and-design-packages): ES modules with relative imports only, Lit included, for
 * pages without a package manager or a bundler. facet.js registers
 * every component, <name>.js one; what they share, Lit among it, is in shared files under chunks/,
 * so that a tag is registered once and Lit is loaded once, whichever entries a page loads.
 */
import { $, Glob } from 'bun';
import { existsSync, realpathSync } from 'node:fs';
import { mkdir, readdir, rm, stat } from 'node:fs/promises';
import { dirname } from 'node:path';
import { writeTypeface, themeWithTypeface } from './typeface';
import { presetsCss, presetsOf } from './themes';
import { designDir, themeFile } from './places';

/** Licences of the packages that the bundle contains, besides facet's own. */
const BUNDLED = ['lit', 'lit-html', 'lit-element', '@lit/reactive-element'];

/**
 * The folder of a package that the bundle contains, as Lit resolves it: Lit's own packages need not
 * lie flat in node_modules.
 */
async function packageDir(root: string, name: string): Promise<string> {
  const lit = dirname(realpathSync(Bun.resolveSync('lit/package.json', root)));
  let dir = dirname(realpathSync(Bun.resolveSync(name, lit)));
  while (dir !== dirname(dir) && (!existsSync(`${dir}/package.json`) || (await Bun.file(`${dir}/package.json`).json()).name !== name)) dir = dirname(dir);
  return dir;
}

const scan = (root: string, pattern: string) => [...new Glob(pattern).scanSync({ cwd: root })].sort();

/** Every file below dir, with paths relative to it, sorted. */
export async function files(dir: string, prefix = ''): Promise<string[]> {
  const out: string[] = [];
  for (const entry of (await readdir(`${dir}/${prefix}`)).sort()) {
    const path = prefix ? `${prefix}/${entry}` : entry;
    if ((await stat(`${dir}/${path}`)).isDirectory()) out.push(...await files(dir, path));
    else out.push(path);
  }
  return out;
}

const sha256 = async (path: string) => new Bun.CryptoHasher('sha256').update(await Bun.file(path).arrayBuffer()).digest('hex');

/** In the format of sha256sum: "<hash>  <file>", one line per file. */
export async function checksums(dir: string, names: string[]): Promise<string> {
  const lines = await Promise.all(names.map(async (name) => `${await sha256(`${dir}/${name}`)}  ${name}`));
  return `${lines.join('\n')}\n`;
}

/** Builds the bundle of a design into out, which is emptied first. root: the repository. */
export async function buildBrowser(design: string, out: string, root: string, version: string): Promise<void> {
  // Every component registers its tag in the framework (ARCH-framework-and-designs §5), and every
  // layout makes its manager known (CMP-layout-on-any-element §3). Headless
  // has no design installed, and exports the call that installs one.
  const headless = design === 'headless';
  const sources = scan(root, 'components/*/*/{tag,layout}.ts').map((file) => ({ file, name: file.split('/')[2]! }));
  // A small module per component as entry point, so that the files are named after the components,
  // not after the design.
  const entries = `${out}.entries`;
  await rm(out, { recursive: true, force: true });
  await rm(entries, { recursive: true, force: true });
  await mkdir(entries, { recursive: true });
  const names = sources.map((source) => source.name);
  // Installing the same design again does nothing, so each entry installs it.
  const entry = ({ file }: { file: string }) => headless
    ? `export * from '${root}/${file}';\n`
    : `import { install } from '${root}/components/shared/design';\nimport { ${design} } from '${root}/${designDir(design)}/design';\ninstall(${design});\nexport * from '${root}/${file}';\n`;
  for (const source of sources) await Bun.write(`${entries}/${source.name}.ts`, entry(source));
  await Bun.write(`${entries}/facet.ts`, `/** Registers every component of facet, ${design} design. */\n${names.map((n) => `export * from './${n}';`).join('\n')}\n${headless ? `export * from '${root}/components/shared/design';\n` : ''}`);
  const result = await Bun.build({
    entrypoints: [...names, 'facet'].map((n) => `${entries}/${n}.ts`),
    root: entries, outdir: out, target: 'browser', format: 'esm', splitting: true,
    // Readable, so that a project that keeps a copy can read what it runs.
    minify: false,
    // Lit's production build: Bun takes its development build otherwise, which is slower and warns
    // in the console.
    define: { 'process.env.NODE_ENV': '"production"' },
    naming: { entry: '[name].[ext]', chunk: 'chunks/[hash].[ext]' },
  });
  await rm(entries, { recursive: true, force: true });
  if (!result.success) throw new AggregateError(result.logs, `browser bundle of ${design} failed`);

  if (!headless) {
    await Bun.write(`${out}/theme.css`, themeWithTypeface(await Bun.file(`${root}/${themeFile(design)}`).text()));
    await Bun.write(`${out}/themes.css`, presetsCss(design));
    await writeTypeface(design, out, root);
  }
  await $`cp ${root}/LICENSE ${root}/NOTICE ${out}`;
  for (const name of BUNDLED) await Bun.write(`${out}/licenses/${name.replace('/', '-').replace('@', '')}-LICENSE.txt`, Bun.file(`${await packageDir(root, name)}/LICENSE`));
  await Bun.write(`${out}/README.md`, headless ? headlessReadme(version) : `# facet ${version}, ${design} design, for the browser

ES modules that a browser loads as they are, with Lit included. See "Without a bundler" in the README of facet.

\`\`\`html
<link rel="stylesheet" href="theme.css">
<script type="module" src="facet.js"></script>
\`\`\`

\`themes.css\` has the presets of the design: ${presetsOf(design).map(({ id }) => `\`${id}\``).join(', ')}. Load it after \`theme.css\` and choose
one with an attribute on the root, \`<html data-h5-theme="${presetsOf(design)[0]!.id}">\`; without it, \`theme.css\` applies. The page can change it at any time.

\`facet.js\` registers every component, \`<name>.js\` one of them, for example \`select.js\`. Do not load this bundle and the npm package
on the same page: both register the same tags. \`SHA256SUMS\` has the checksum of every file: \`sha256sum -c SHA256SUMS\`.

Licences: facet in \`LICENSE\` and \`NOTICE\`, Lit in \`licenses/\`, the typeface in \`fonts/\`.
`);
  const all = await files(out);
  await Bun.write(`${out}/SHA256SUMS`, await checksums(out, all));
}

/** The README of the headless bundle: the framework without a design, and how to install one. */
const headlessReadme = (version: string) => `# facet ${version}, headless, for the browser

ES modules that a browser loads as they are, with Lit included: the framework without a design. The components render
headless, in the colors of the system. See "Without a bundler" in the README of facet.

\`\`\`html
<script type="module" src="facet.js"></script>
\`\`\`

\`facet.js\` registers every component and exports \`install\`, which installs a design; \`<name>.js\` registers one component,
for example \`select.js\`. Do not load this bundle and the npm package on the same page: both register the same tags.
\`SHA256SUMS\` has the checksum of every file: \`sha256sum -c SHA256SUMS\`.

Licences: facet in \`LICENSE\` and \`NOTICE\`, Lit in \`licenses/\`.
`;

/**
 * The release of every design, and of headless if designs names it:
 * dist/release/facet-<design>-<version>.tar.gz, each with the bundle in a folder of the same name,
 * and dist/release/SHA256SUMS over the archives. The archives do not depend on the time or the user
 * that builds them. With packages, the package file of each design,
 * hivevm-facet-<design>-<version>.tgz, and with headless that of the framework,
 * hivevm-facet-<version>.tgz. Then each archive and package file is also there without the version,
 * facet-<design>.tar.gz and hivevm-facet-<design>.tgz, the same file: GitHub's address of
 * the latest release needs a name that stays (OPS-release-carries-framework-and-designs).
 * SHA256SUMS covers them all.
 * The release goes to dist/release and the bundles to dist/browser of root, unless named.
 */
export async function buildRelease(
  designs: string[], root: string, version: string, packages?: Record<string, string>,
  release = `${root}/dist/release`, staging = `${root}/dist/browser`,
): Promise<string[]> {
  await rm(release, { recursive: true, force: true });
  await mkdir(release, { recursive: true });
  const archives: string[] = [];
  for (const design of designs) {
    const name = `facet-${design}-${version}`;
    await buildBrowser(design, `${staging}/${name}`, root, version);
    await $`tar --sort=name --mtime=@0 --owner=0 --group=0 --numeric-owner -cf - -C ${staging} ${name} | gzip -n -9 > ${release}/${name}.tar.gz`;
    archives.push(`${name}.tar.gz`);
    if (!packages) continue;
    // Headless goes with the framework's package, a design with its own.
    const named = design === 'headless' ? 'hivevm-facet' : `hivevm-facet-${design}`, pkg = `${named}-${version}.tgz`;
    await Bun.write(`${release}/${pkg}`, Bun.file(packages[design]!));
    archives.push(pkg);
    for (const [versioned, latest] of [[`${name}.tar.gz`, `facet-${design}.tar.gz`], [pkg, `${named}.tgz`]] as const) {
      await Bun.write(`${release}/${latest}`, Bun.file(`${release}/${versioned}`));
      archives.push(latest);
    }
  }
  await Bun.write(`${release}/SHA256SUMS`, await checksums(release, archives));
  return archives;
}
