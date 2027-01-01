import type { AreaFileElement } from './element';
import { checked, create, demo } from '../../../catalog/demo';
import '../../../catalog/samples';

const field = create<AreaFileElement>();
Object.assign(field, { label: 'Attachments', supporting: 'PDF or images, up to 5 MB each', accept: '.pdf, image/*', maxSize: 5_000_000 });
demo(field, () => {
  field.multiple = checked('multiple');
  field.required = checked('required');
  field.error = checked('error') ? 'The upload is not available right now' : '';
});
