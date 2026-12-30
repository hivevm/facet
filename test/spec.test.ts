import { expect, test } from 'bun:test';
import Ajv from 'ajv';
import behaviorSchema from '../spec-schema/behavior.schema.json';
import designSchema from '../spec-schema/design.schema.json';
import { DESIGNS, designDir, entries, specs as designSpecs } from '../build/places';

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
  // Every component is registered by the framework, the same for every design
  // (ARCH-framework-and-designs): each design has an entry for each tag.
  const registered = async (design: string) => {
    const found: Record<string, string> = {};
    for (const { category, name } of entries('.', design)) {
      const source = await Bun.file(`components/${category}/${name}/tag.ts`).text();
      found[name] = /customElements\.define\((.*?)\)/.exec(source)![1]!;
    }
    return found;
  };
  const material = await registered('material');
  expect(Object.keys(material)).toHaveLength([...new Bun.Glob('components/*/*/element.ts').scanSync()].length);
  expect(await registered('compact')).toEqual(material);
  expect(await registered('carbon')).toEqual(material);
});

test('every component has a headless page in the catalog, which installs no design; every other page installs one', async () => {
  const { files } = await import('../catalog/generate');
  const names = [...new Bun.Glob('components/*/*/tag.ts').scanSync({ cwd: `${import.meta.dir}/..` })].map((f) => f.split('/')[2]!);
  expect(names.length).toBeGreaterThan(30);
  expect(names.filter((name) => !(`headless-${name}.html` in files))).toEqual([]);
  const wrong = Object.entries(files).filter(([file]) => file !== 'index.html').flatMap(([file, html]) => {
    const loaded = [...html.matchAll(/<script type="module" src="\.\.\/(material|compact|carbon|headless)\.ts">/g)].map((m) => m[1]);
    const want = file.startsWith('headless-') ? 'headless' : (/^(compact|carbon)-/.exec(file)?.[1] ?? 'material');
    return loaded.length === 1 && loaded[0] === want ? [] : [`${file}: ${loaded.join(', ') || 'none'}`];
  });
  expect(wrong).toEqual([]);
});

test('a page of the catalog registers every component and installs its design once, a headless page none', async () => {
  // catalog/tags.ts registers every tag, see test/architecture.test.ts.
  for (const design of DESIGNS) {
    const source = await Bun.file(`catalog/${design}.ts`).text();
    expect({ design, tags: source.includes("import './tags';"), from: source.includes(`'../${designDir(design)}/design'`), installs: source.match(/\binstall\(/g)?.length })
      .toEqual({ design, tags: true, from: true, installs: 1 });
    expect(source).toContain(`install(${design});`);
  }
  const headless = await Bun.file('catalog/headless.ts').text();
  expect({ tags: headless.includes("import './tags';"), installs: /\binstall\b/.test(headless) }).toEqual({ tags: true, installs: false });
});

test('styles are a list in every design entry, so that projects can add their own', async () => {
  for (const { file: path } of DESIGNS.flatMap((design) => entries('.', design))) {
    expect({ path, list: /styles: \[/.test(await Bun.file(path).text()) }).toEqual({ path, list: true });
  }
});
