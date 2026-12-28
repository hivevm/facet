/**
 * The typeface of each design, as font files with an @font-face each, for the npm packages and the browser bundles (ADR 022).
 * The files come unchanged from the Fontsource packages (development dependencies): variable fonts in woff2, one per script,
 * so that a browser loads only the scripts a page uses. Upright only: no design uses italics.
 */
import { $ } from 'bun';

interface Typeface { family: string; source: string; license: string }

/** The family is the name that the design's CSS asks for, see shared/<design>/css.ts and the Material renderers. */
export const TYPEFACES: Record<string, Typeface> = {
  material: { family: 'Roboto', source: '@fontsource-variable/roboto', license: 'SIL Open Font License 1.1' },
  compact: { family: 'Inter', source: '@fontsource-variable/inter', license: 'SIL Open Font License 1.1' },
  carbon: { family: 'IBM Plex Sans', source: '@fontsource-variable/ibm-plex-sans', license: 'SIL Open Font License 1.1, Reserved Font Name "Plex"' },
};

/** File name of the licence beside the fonts, for example fonts/Inter-OFL.txt. */
export const licenseFile = (family: string) => `fonts/${family.replaceAll(' ', '')}-OFL.txt`;

/**
 * Writes typeface.css, fonts/*.woff2 and the licence of the fonts into out. The CSS refers to the fonts by relative URLs only.
 * root: the repository, where node_modules is.
 */
export async function writeTypeface(design: string, out: string, root: string): Promise<void> {
  const { family, source, license } = TYPEFACES[design]!;
  const dir = `${root}/node_modules/${source}`;
  const { version } = await Bun.file(`${dir}/package.json`).json();
  const css = await Bun.file(`${dir}/wght.css`).text();
  const files: string[] = [];
  const faces = [...css.matchAll(/@font-face\s*\{[^}]*\}/g)].map(([face]) => face
    .replace(/font-family: '[^']+';/, `font-family: '${family}';`)
    .replace(/url\(\.\/files\/([^)]+)\)/g, (_, file: string) => { files.push(file); return `url(fonts/${file})`; }));
  if (!faces.length) throw new Error(`${source}: no @font-face in wght.css`);
  await $`mkdir -p ${out}/fonts`;
  for (const file of files) await Bun.write(`${out}/fonts/${file}`, Bun.file(`${dir}/files/${file}`));
  await Bun.write(`${out}/${licenseFile(family)}`, Bun.file(`${dir}/LICENSE`));
  await Bun.write(`${out}/typeface.css`, `/* ${family}, the typeface of the ${design} design: ${source} ${version}, ${license}, see ${licenseFile(family)}.
   Variable weights, one file per script: a browser loads only those of the characters on a page. */
${faces.join('\n\n')}
`);
}

/** The theme of a package: the theme file of the design, after the import of its typeface. */
export const themeWithTypeface = (theme: string) => `@import url("typeface.css");\n${theme}`;
