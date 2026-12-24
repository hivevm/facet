/** Builds the package (dist/) or, with the argument "demo", standalone catalog pages (catalog/dist/). */
import { $, Glob } from 'bun';

const scan = (pattern: string) => [...new Glob(pattern).scanSync({ cwd: import.meta.dir, dot: true })].sort();
$.cwd(import.meta.dir);

if (process.argv[2] === 'demo') {
  await $`bun catalog/generate.ts`;
  for (const page of scan('catalog/.out/*.html')) await $`bun build ./${page} --compile --target=browser --outdir=catalog/dist`;
} else {
  for (const renderer of scan('components/*/renderers/material.ts')) {
    await $`bun build ${renderer} --outdir=dist/${renderer.split('/')[1]!} --external lit`;
  }
}
