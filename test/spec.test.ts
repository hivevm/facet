import { expect, test } from 'bun:test';
import Ajv from 'ajv';
import behaviorSchema from '../spec-schema/behavior.schema.json';
import designSchema from '../spec-schema/design.schema.json';

/** The specifications of the components, and of the pickers, which are parts of the fields (ADR 012). */
const specs = (name: string) => [...new Bun.Glob(`components/*/*/spec/${name}`).scanSync(), ...new Bun.Glob(`components/shared/pickers/*/spec/${name}`).scanSync()];

const ajv = new Ajv({ allowUnionTypes: true, strictTypes: false });
for (const path of specs('*.json')) {
  test(`${path} matches the schema`, async () => {
    ajv.validate(path.endsWith('behavior.json') ? behaviorSchema : designSchema, await Bun.file(path).json());
    expect(ajv.errors).toBeNull();
  });
}

test('every measurement refers to a specified size', async () => {
  for (const path of specs('design*.json')) {
    const design = await Bun.file(path).json();
    for (const { size } of design.measurements) {
      for (const values of Object.values<Record<string, number>>(design.sizes)) expect(values[size] ?? design[size]).toBeNumber();
    }
  }
});

test('every target is at least 24 px, as WCAG 2.5.8 requires (ADR 007)', async () => {
  for (const path of specs('design*.json')) {
    const design = await Bun.file(path).json();
    const targets = [design.minTouchTarget, ...Object.values<Record<string, number>>(design.sizes).map((s) => s.minTouchTarget)];
    for (const target of targets.filter((t) => t !== undefined)) expect(target).toBeGreaterThanOrEqual(24);
  }
});

/** Components that the Carbon design does not have yet (ADR 018, step 2). */
const CARBON_PENDING = ['badge', 'data-table', 'list', 'progress', 'range-slider', 'slider', 'tabs', 'theme-editor', 'tree'];

test('every design has all components, with the same tags and class names', async () => {
  const registered = async (design: string) => {
    const found: Record<string, string> = {};
    for (const path of new Bun.Glob(`components/*/*/renderers/${design}.ts`).scanSync()) {
      found[path.split('/')[2]!] = /customElements\.define\((.*?)\)/.exec(await Bun.file(path).text())![1]!;
    }
    return found;
  };
  const material = await registered('material');
  expect(Object.keys(material)).toHaveLength([...new Bun.Glob('components/*/*/element.ts').scanSync()].length);
  expect(await registered('compact')).toEqual(material);
  const carbon = await registered('carbon');
  expect(Object.keys(material).filter((name) => !(name in carbon)).sort()).toEqual(CARBON_PENDING);
  for (const [name, tag] of Object.entries(carbon)) expect(tag).toBe(material[name]!);
});

test('the catalog loads every component of a design', async () => {
  for (const design of ['material', 'compact', 'carbon']) {
    const source = await Bun.file(`catalog/${design}.ts`).text();
    for (const path of new Bun.Glob(`components/*/*/renderers/${design}.ts`).scanSync()) expect(source).toContain(path.replace('.ts', ''));
  }
});

test('styles are a list in every renderer, so that projects can add their own', async () => {
  for (const path of new Bun.Glob('components/*/*/renderers/*.ts').scanSync()) expect(await Bun.file(path).text()).toContain('static styles = [');
});
