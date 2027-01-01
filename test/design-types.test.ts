/**
 * The shape of a design entry, as the compiler holds it (ARCH-design-entry-shape): a design that
 * names a component, an option, an icon or a default the component does not have fails to
 * compile, and a design composed from another keeps its type. Outside the framework, a design sees
 * the declarations only through the design file, which imports them. A binding reads only the
 * options and icons its component declares, through hooks typed for it (§8).
 */
import { expect, test } from 'bun:test';
import { resolve } from 'node:path';
import * as ts from 'typescript';

const root = resolve(import.meta.dir, '..');
const imports = `import { css } from 'lit';
import type { Design, DesignEntry, DesignIcon, Entry } from '../components/shared/design';
import { material } from '../designs/material/design';
`;
/** Each case: a file of a design, and whether it compiles. */
const CASES: Record<string, [source: string, compiles: boolean]> = {
  'a design composed from another': ['const myBadge: Entry<\'badge\'> = { styles: css`` };\nexport const mine: Design = { ...material, badge: myBadge };', true],
  'an entry with its options, icons and defaults': ['export const e: Entry<\'field-date\'> = { styles: [], defaults: { variant: \'filled\' }, icons: { open: \'\' }, options: { confirms: true } };', true],
  'a misspelt option': ['export const e: Entry<\'field-date\'> = { styles: [], options: { confirm: true } };', false],
  'an option of the wrong type': ['export const e: Entry<\'field-date\'> = { styles: [], options: { confirms: \'yes\' } };', false],
  'an option of a component that has none': ['export const e: Entry<\'badge\'> = { styles: [], options: { size: 1 } };', false],
  'a misspelt icon': ['export const e: Entry<\'checkbox\'> = { styles: [], icons: { chek: \'\' } };', false],
  'a default of a property without one in the binding': ['export const e: Entry<\'button\'> = { styles: [], defaults: { type: \'submit\' } };', false],
  'a misspelt component': ['export const d: Design = { ...material, bagde: { styles: [] } };', false],
  'an entry of another component kept in a variable': ['const fd: Entry<\'field-date\'> = { styles: [], options: { confirms: true } };\nexport const d: Design = { ...material, badge: fd };', false],
  'an entry of any component kept in a variable': ['const any: DesignEntry = { styles: [], icons: { chek: \'\' } };\nexport const d: Design = { ...material, \'field-date\': any };', false],
  'an entry of a component, taken as an entry of any': ['export const e: DesignEntry = material.button!;', true],
  'a binding that reads the options and icons of its component': ['import { FieldDateElement } from \'../components/controls/field-date/element\';\nexport abstract class X extends FieldDateElement { f() { return [this.option(\'confirms\', true), this.designIcon(\'next\')]; } }', true],
  'a binding that reads an option its component lacks': ['import { FieldDateElement } from \'../components/controls/field-date/element\';\nexport abstract class X extends FieldDateElement { f() { return this.option(\'confirm\', false); } }', false],
  'a binding that reads an option as another type': ['import { FieldDateElement } from \'../components/controls/field-date/element\';\nexport abstract class X extends FieldDateElement { f() { return this.option(\'confirms\', \'no\'); } }', false],
  'a binding that reads an icon its component lacks': ['import { CheckboxElement } from \'../components/controls/checkbox/element\';\nexport abstract class X extends CheckboxElement { f() { return this.designIcon(\'chek\'); } }', false],
  'a binding whose component lacks an icon the class it extends reads': ['import { FieldTextElement } from \'../components/controls/field-text/element\';\ndeclare module \'../components/shared/design\' { interface Components { \'test-only-field\': { icons: \'z\' } } }\nexport abstract class X extends FieldTextElement { declare protected readonly designIcon: DesignIcon<\'test-only-field\'>; }', false],
  'an option of the progress, whose circle is the frame\'s': ['export const e: Entry<\'progress\'> = { styles: [], options: { circle: { diameter: 48, circleThickness: 6, gap: 0 } } };', false],
  'a field no entry has': ['export const e: Entry<\'badge\'> = { styles: [], sizes: {} };', false],
};

/**
 * The errors of a value that does not fit its type: not assignable, unknown, or misspelt; an
 * argument that does not fit; a hook of a class that does not fit the one it extends.
 */
const FITS = [2322, 2353, 2561, 2345, 2416];

// Verifies: ARCH-design-entry-shape
test('a design that names a component, option, icon or default its component lacks fails to compile; a composed design keeps its type', () => {
  const config = ts.getParsedCommandLineOfConfigFile(`${root}/tsconfig.json`, {}, { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => {} })!;
  const cases = Object.entries(CASES).map(([name, [source, compiles]], i) => ({ name, compiles, file: `${root}/test/design-type-case-${i}.ts`, text: imports + source }));
  const virtual = new Map(cases.map((c) => [c.file, c.text]));
  const host = ts.createCompilerHost(config.options);
  const { fileExists, readFile, getSourceFile } = host;
  host.fileExists = (f) => virtual.has(f) || fileExists(f);
  host.readFile = (f) => virtual.get(f) ?? readFile(f);
  host.getSourceFile = (f, lang, ...rest) => virtual.has(f) ? ts.createSourceFile(f, virtual.get(f)!, lang) : getSourceFile(f, lang, ...rest);
  const program = ts.createProgram([...config.fileNames, ...virtual.keys()], { ...config.options, noEmit: true }, host);
  // A case fails only as a design that does not fit its type does, not by an error of another kind,
  // and on its last line, not on a line that only prepares it.
  const wrong = cases.flatMap((c) => {
    const last = c.text.lastIndexOf('\n');
    const codes = ts.getPreEmitDiagnostics(program, program.getSourceFile(c.file)).map((d) => d.start !== undefined && d.start > last ? d.code : -d.code);
    if (c.compiles) return codes.length ? [`${c.name}: fails with ${codes.join(', ')}`] : [];
    if (!codes.length) return [`${c.name}: compiles`];
    const other = codes.filter((code) => !FITS.includes(code));
    return other.length ? [`${c.name}: fails with ${other.join(', ')}`] : [];
  });
  expect(wrong).toEqual([]);
}, 120_000);

// Verifies: ARCH-design-entry-shape
test('the design file imports every element that declares what a design may give it', async () => {
  const design = await Bun.file(`${root}/components/shared/design.ts`).text();
  const missing = [];
  for (const file of new Bun.Glob('components/*/*/element.ts').scanSync(root)) {
    if (!(await Bun.file(`${root}/${file}`).text()).includes('interface Components')) continue;
    if (!design.includes(`import type {} from '../${file.slice('components/'.length, -'.ts'.length)}';`)) missing.push(file);
  }
  expect(missing).toEqual([]);
});
