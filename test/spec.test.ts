import { expect, test } from 'bun:test';
import Ajv from 'ajv';
import behaviorSchema from '../spec-schema/behavior.schema.json';
import designSchema from '../spec-schema/design.schema.json';

const ajv = new Ajv({ allowUnionTypes: true, strictTypes: false });
for (const path of new Bun.Glob('components/*/spec/*.json').scanSync()) {
  test(`${path} matches the schema`, async () => {
    ajv.validate(path.endsWith('behavior.json') ? behaviorSchema : designSchema, await Bun.file(path).json());
    expect(ajv.errors).toBeNull();
  });
}

test('every measurement refers to a specified size', async () => {
  for (const path of new Bun.Glob('components/*/spec/design*.json').scanSync()) {
    const design = await Bun.file(path).json();
    for (const { size } of design.measurements) {
      for (const values of Object.values<Record<string, number>>(design.sizes)) expect(values[size] ?? design[size]).toBeNumber();
    }
  }
});

test('every design has a renderer with a tag of its own', async () => {
  const tags: string[] = [];
  for (const path of new Bun.Glob('components/*/spec/design*.json').scanSync()) {
    const [, component, look = 'material'] = path.match(/components\/(.*)\/spec\/design\.?(.*)\.json/)!;
    const source = await Bun.file(`components/${component}/renderers/${look || 'material'}.ts`).text();
    tags.push(source.match(/customElements\.define\('(.*?)'/)![1]!);
  }
  expect(new Set(tags).size).toBe(tags.length);
});
