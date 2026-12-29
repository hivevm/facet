import { expect, test } from 'bun:test';
import Ajv from 'ajv';
import behaviorSchema from '../spec-schema/behavior.schema.json';
import designSchema from '../spec-schema/design.schema.json';
import { DESIGNS, designDir, renderers, specs as designSpecs } from '../build/places';

/**
 * The specifications of the components, and of the pickers, which are parts of the fields
 * (ARCH-views-render-into-host).
 */
const behaviors = [...new Bun.Glob('components/*/*/spec/behavior.json').scanSync(), ...new Bun.Glob('components/shared/pickers/*/spec/behavior.json').scanSync()];
/** The specifications of every design, in designs/<design>/ (ARCH-spec-beside-its-code). */
const designs = DESIGNS.flatMap((design) => designSpecs('.', design).map((p) => p.file));

const ajv = new Ajv({ allowUnionTypes: true, strictTypes: false });
for (const path of [...behaviors, ...designs]) {
  // Verifies: ARCH-spec-in-json, ARCH-spec-beside-its-code, Q-4
  test(`${path} matches the schema`, async () => {
    ajv.validate(path.endsWith('behavior.json') ? behaviorSchema : designSchema, await Bun.file(path).json());
    expect(ajv.errors).toBeNull();
  });
}

// Verifies: ARCH-spec-in-json, ARCH-spec-beside-its-code
test('every measurement refers to a specified size', async () => {
  for (const path of designs) {
    const design = await Bun.file(path).json();
    for (const { size } of design.measurements) {
      for (const values of Object.values<Record<string, number>>(design.sizes)) expect(values[size] ?? design[size]).toBeNumber();
    }
  }
});

// Verifies: ACC-wcag-aa-everywhere, ACC-wcag-in-the-framework
test('every target is at least 24 px, as WCAG 2.5.8 requires (ACC-wcag-aa-everywhere)', async () => {
  for (const path of designs) {
    const design = await Bun.file(path).json();
    const targets = [design.minTouchTarget, ...Object.values<Record<string, number>>(design.sizes).map((s) => s.minTouchTarget)];
    for (const target of targets.filter((t) => t !== undefined)) expect(target).toBeGreaterThanOrEqual(24);
  }
});

// Verifies: DSGN-same-tags-every-design, DSGN-designs-share-one-interface, G-1
// Verifies: CMP-field-and-area-names
test('every design has all components, with the same tags and class names', async () => {
  // A component on the design plugin is registered by the framework, the same for every design
  // (ARCH-framework-and-designs).
  const registered = async (design: string) => {
    const found: Record<string, string> = {};
    for (const { file, category, name } of renderers('.', design)) {
      const tag = `components/${category}/${name}/tag.ts`;
      const source = await Bun.file((await Bun.file(tag).exists()) ? tag : file).text();
      found[name] = /customElements\.define\((.*?)\)/.exec(source)![1]!;
    }
    return found;
  };
  const material = await registered('material');
  expect(Object.keys(material)).toHaveLength([...new Bun.Glob('components/*/*/element.ts').scanSync()].length);
  expect(await registered('compact')).toEqual(material);
  expect(await registered('carbon')).toEqual(material);
});

test('the catalog loads every component of a design', async () => {
  for (const design of DESIGNS) {
    const source = await Bun.file(`catalog/${design}.ts`).text();
    for (const { file, category, name } of renderers('.', design)) {
      const moved = await Bun.file(`components/${category}/${name}/tag.ts`).exists();
      expect(source).toContain(moved ? `${designDir(design)}/plugin` : file.replace('.ts', ''));
    }
  }
});

test('styles are a list in every renderer and design entry, so that projects can add their own', async () => {
  for (const { file: path, category, name } of DESIGNS.flatMap((design) => renderers('.', design))) {
    const moved = await Bun.file(`components/${category}/${name}/tag.ts`).exists();
    expect({ path, list: (moved ? /styles: \[/ : /static styles = \[/).test(await Bun.file(path).text()) }).toEqual({ path, list: true });
  }
});
