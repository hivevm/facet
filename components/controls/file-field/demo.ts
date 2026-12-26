import type { FileFieldElement } from './element';
import { checked, create, demo } from '../../../catalog/demo';

/** Files for the samples of the catalog, which cannot be written in HTML. */
const samples = () => [new File([new Uint8Array(2_400_000)], 'Annual report.pdf', { type: 'application/pdf' }), new File([new Uint8Array(86_000)], 'photo.jpg', { type: 'image/jpeg' })];
for (const sample of document.querySelectorAll<FileFieldElement>('h5-file-field[data-files]')) sample.files = samples();

const field = create<FileFieldElement>();
Object.assign(field, { label: 'Attachments', supporting: 'PDF or images, up to 5 MB each', accept: '.pdf, image/*', maxSize: 5_000_000 });
demo(field, () => {
  field.multiple = checked('multiple');
  field.required = checked('required');
  field.error = checked('error') ? 'The upload is not available right now' : '';
});
