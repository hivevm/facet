/** Builds the package (dist/) or, with the argument "demo", standalone catalog pages (catalog/dist/). */
import { $, Glob } from 'bun';

const scan = (pattern: string) => [...new Glob(pattern).scanSync({ cwd: import.meta.dir, dot: true })].sort();
$.cwd(import.meta.dir);

if (process.argv[2] === 'demo') {
  await $`bun catalog/generate.ts`;
  for (const page of scan('catalog/.out/*.html')) await $`bun build ./${page} --compile --target=browser --outdir=catalog/dist`;
} else {
  await $`rm -rf dist`;
  // One build for all: parts used by several components become shared files, so that each is registered only once.
  await $`bun build ${scan('components/*/renderers/material.ts')} --outdir=dist --root=components --splitting --external lit`;
}
