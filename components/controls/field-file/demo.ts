import type { FieldFileElement } from './element';
import { checked, create, demo } from '../../../catalog/demo';
import { file } from '../../../catalog/samples';

const field = create<FieldFileElement>();
Object.assign(field, { label: 'Contract', supporting: 'PDF, up to 5 MB', accept: '.pdf', maxSize: 5_000_000, file: file() });
demo(field, () => {
  field.required = checked('required');
  field.error = checked('error') ? 'The upload is not available right now' : '';
});
