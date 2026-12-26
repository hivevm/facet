import type { FieldOptionElement } from './element';
import { checked, create, demo } from '../../../catalog/demo';

const COUNTRIES = ['Austria', 'Belgium', 'Croatia', 'Czechia', 'Denmark', 'Estonia', 'Finland', 'France', 'Germany', 'Greece', 'Hungary',
  'Iceland', 'Ireland', 'Italy', 'Latvia', 'Liechtenstein', 'Lithuania', 'Luxembourg', 'Malta', 'Netherlands', 'Norway', 'Poland',
  'Portugal', 'Romania', 'Slovakia', 'Slovenia', 'Spain', 'Sweden', 'Switzerland'];

const field = create<FieldOptionElement>();
Object.assign(field, { label: 'Country', value: 'Germany', supporting: 'Type to filter the countries' });
field.append(...COUNTRIES.map((name) => new Option(name, name)));
demo(field, () => {
  field.multiple = checked('multiple');
  field.free = checked('free');
  field.required = checked('required');
  field.error = checked('error') ? 'We do not deliver there yet' : '';
});
