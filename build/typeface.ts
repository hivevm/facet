/**
 * The typeface of each design, as font files with an @font-face each, for the npm packages and the
 * browser bundles (OPS-framework-and-design-packages). The files come unchanged from packages of
 * their makers or of Fontsource (development dependencies): variable fonts in woff2, one per
 * script, so that a browser loads only the scripts a page uses. Upright only: no design uses
 * italics.
 */
import { $ } from 'bun';
import { basename, dirname } from 'node:path';

interface Typeface {
  family: string;
  /** The package, in node_modules. */
  source: string;
  /**
   * In the package: the CSS with an @font-face per file, the font files are beside it or in its
   * url()s; and the licence.
   */
  css: string;
  licenseFile: string;
  license: string;
}

/** Variable fonts of Fontsource: wght.css, the files in files/. */
const fontsource = (family: string, name: string): Typeface =>
  ({ family, source: `@fontsource-variable/${name}`, css: 'wght.css', licenseFile: 'LICENSE', license: 'SIL Open Font License 1.1' });

/**
 * The family is the name that the design's CSS asks for, see designs/<design>/css.ts and the
 * Material entries.
 */
export const TYPEFACES: Record<string, Typeface> = {
  material: fontsource('Roboto', 'roboto'),
  compact: fontsource('Inter', 'inter'),
  // IBM's own files, split by script: the Font Software unchanged under its name, as the Reserved
  // Font Name "Plex" asks (OPS-framework-and-design-packages).
  carbon: {
    family: 'IBM Plex Sans', source: '@ibm/plex-sans-variable', css: 'fonts/split/woff2/IBM Plex Sans Var-Roman.css',
    licenseFile: 'fonts/split/woff2/license.txt', license: 'SIL Open Font License 1.1, Reserved Font Name "Plex"',
  },
};

/** File name of the licence beside the fonts, for example fonts/Inter-OFL.txt. */
export const licenseFile = (family: string) => `fonts/${family.replaceAll(' ', '')}-OFL.txt`;

/**
 * Writes typeface.css, fonts/*.woff2 and the licence of the fonts into out. The CSS refers to the
 * fonts by relative URLs only. root: the repository, where node_modules is.
 */
export async function writeTypeface(design: string, out: string, root: string): Promise<void> {
  const typeface = TYPEFACES[design]!, { family, source, license } = typeface;
  const dir = `${root}/node_modules/${source}`;
  const { version } = await Bun.file(`${dir}/package.json`).json();
  const css = await Bun.file(`${dir}/${typeface.css}`).text();
  const files: string[] = [];
  const faces = [...css.matchAll(/@font-face\s*\{[^}]*\}/g)].map(([face]) => face
    .replace(/font-family:\s*'[^']+';/, `font-family: '${family}';`)
    .replace(/url\(\s*["']?([^"')]+)["']?\s*\)/g, (_, url: string) => {
      files.push(url);
      return `url("fonts/${basename(url)}")`;
    }));
  if (!faces.length) throw new Error(`${source}: no @font-face in ${typeface.css}`);
  await $`mkdir -p ${out}/fonts`;
  for (const file of files) await Bun.write(`${out}/fonts/${basename(file)}`, Bun.file(`${dir}/${dirname(typeface.css)}/${file}`));
  await Bun.write(`${out}/${licenseFile(family)}`, Bun.file(`${dir}/${typeface.licenseFile}`));
  await Bun.write(`${out}/typeface.css`, `/* ${family}, the typeface of the ${design} design: ${source} ${version}, ${license}, see ${licenseFile(family)}.
   Variable weights, one file per script: a browser loads only those of the characters on a page. */
${faces.join('\n\n')}
`);
}

/** The theme of a package: the theme file of the design, after the import of its typeface. */
export const themeWithTypeface = (theme: string) => `@import url("typeface.css");\n${theme}`;
