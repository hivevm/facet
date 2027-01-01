import type { FieldFileElement } from './element';
import { checked, create, demo } from '../../../catalog/demo';

/** A file for the samples of the catalog, which cannot be written in HTML. */
const sample = () => new File([new Uint8Array(2_400_000)], 'Annual report.pdf', { type: 'application/pdf' });
for (const field of document.querySelectorAll<FieldFileElement>('h5-field-file[data-file]')) field.file = sample();

const field = create<FieldFileElement>();
Object.assign(field, { label: 'Contract', supporting: 'PDF, up to 5 MB', accept: '.pdf', maxSize: 5_000_000, file: sample() });
demo(field, () => {
  field.required = checked('required');
  field.error = checked('error') ? 'The upload is not available right now' : '';
});
