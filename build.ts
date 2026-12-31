/**
 * Builds the packages (OPS-framework-and-design-packages): the framework in dist/facet,
 * @hivevm/facet, and each design in dist/<design>, @hivevm/facet-<design>, which plugs into it.
 * With the argument "pack", also their package files in the root. With "demo", standalone catalog
 * pages (catalog/dist/) instead. With "browser", the self-contained browser bundles, one per design
 * and one headless, and their archives in dist/release. With "release", all assets of a release in
 * dist/release: the archives of the bundles and the package files, each also under a name without
 * the version, for the address of the latest release, and SHA256SUMS over all of them
 * (OPS-release-carries-framework-and-designs).
 */
import { $, Glob } from 'bun';
import { buildRelease } from './build/browser';
import { buildPackages, pack } from './build/packages';
import { DESIGNS } from './build/places';
import { version } from './package.json';

const root = import.meta.dir;
const scan = (pattern: string) => [...new Glob(pattern).scanSync({ cwd: root, dot: true })].sort();
$.cwd(root);

if (process.argv[2] === 'demo') {
  await $`bun catalog/generate.ts`;
  for (const page of scan('catalog/.out/*.html')) await $`bun build ./${page} --compile --target=browser --outdir=catalog/dist`;
} else if (process.argv[2] === 'browser') {
  for (const archive of await buildRelease([...DESIGNS, 'headless'], root, version)) console.log(`dist/release/${archive}`);
} else if (process.argv[2] === 'release') {
  const packages = await buildPackages(root, `${root}/dist`, DESIGNS);
  const files = await pack(packages, `${root}/dist/packages`);
  for (const asset of await buildRelease([...DESIGNS, 'headless'], root, version, files)) console.log(`dist/release/${asset}`);
} else {
  const packages = await buildPackages(root, `${root}/dist`, DESIGNS);
  if (process.argv[2] === 'pack') for (const file of Object.values(await pack(packages, root))) console.log(file);
}
