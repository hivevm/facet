import { expect, test } from 'bun:test';
import Ajv from 'ajv';
import behaviorSchema from '../spec-schema/behavior.schema.json';
import designSchema from '../spec-schema/design.schema.json';

const ajv = new Ajv({ allowUnionTypes: true, strictTypes: false });
for (const component of ['button', 'icon-button', 'segmented-button', 'text-field', 'select', 'color-field', 'snackbar', 'checkbox', 'switch']) {
  for (const [name, schema] of [['behavior', behaviorSchema], ['design', designSchema]] as const) {
    test(`${component}/${name}.json matches the schema`, async () => {
      const data = await Bun.file(`components/${component}/spec/${name}.json`).json();
      ajv.validate(schema, data);
      expect(ajv.errors).toBeNull();
    });
  }
}

test('every measurement refers to a specified size', async () => {
  for (const path of new Bun.Glob('components/*/spec/design.json').scanSync()) {
    const design = await Bun.file(path).json();
    for (const { size } of design.measurements) {
      for (const values of Object.values<Record<string, number>>(design.sizes)) expect(values[size] ?? design[size]).toBeNumber();
    }
  }
});
