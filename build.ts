/** Builds the package (dist/) or, with the argument "demo", standalone catalog pages (catalog/dist/). */
import { $, Glob } from 'bun';
import { dirname, resolve } from 'node:path';

const scan = (pattern: string) => [...new Glob(pattern).scanSync({ cwd: import.meta.dir, dot: true })].sort();
$.cwd(import.meta.dir);

if (process.argv[2] === 'demo') {
  await $`bun catalog/generate.ts`;
  for (const page of scan('catalog/.out/*.html')) await $`bun build ./${page} --compile --target=browser --outdir=catalog/dist`;
} else {
  await $`rm -rf dist`;
  // One build for all: parts used by several components become shared files, so that each is registered only once.
  await $`bun build ${scan('components/*/renderers/*.ts')} --outdir=dist --root=components --splitting --external lit`;
  await $`bunx --bun tsc -p tsconfig.build.json`;
  for (const file of scan('dist/**/*.d.ts')) await Bun.write(file, await finishTypes(file));
}

/** Makes a declaration file usable in other projects, whatever their settings are. */
async function finishTypes(file: string): Promise<string> {
  let text = await Bun.file(file).text();
  // The specifications are not part of the package, so types derived from them are written out.
  const [, name, path] = /import (\w+) from '(.*\.json)';/.exec(text) ?? [];
  if (name && path) {
    const design = await Bun.file(resolve(dirname(file.replace('dist/', 'components/')), path)).json();
    text = text.replace(/import \w+ from '.*\.json';\n/, '')
      .replace(new RegExp(`keyof typeof ${name}\\.(\\w+)`, 'g'), (_, key: string) => Object.keys(design[key]).map((k) => `'${k}'`).join(' | '));
    if (new RegExp(`\\b${name}\\.`).test(text)) throw new Error(`${file}: a type still refers to ${path}`);
  }
  // Without the extension, Node's module resolution does not find them.
  text = text.replace(/(from |import\()(['"])(\.{1,2}\/[^'"]+)\2/g, '$1$2$3.js$2');
  // Lets querySelector('h5-select') and createElement return the right class.
  const source = Bun.file(file.replace('dist/', 'components/').replace('.d.ts', '.ts'));
  const [, tag, type] = /customElements\.define\('(.*?)', (\w+)\)/.exec(await source.text()) ?? [];
  return tag ? `${text}declare global {\n    interface HTMLElementTagNameMap {\n        '${tag}': ${type};\n    }\n}\n` : text;
}
