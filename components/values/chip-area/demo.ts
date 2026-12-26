import type { ChipAreaElement } from './element';
import { checked, create, demo } from '../../../catalog/demo';

const LANGUAGES = ['Czech', 'Danish', 'Dutch', 'English', 'Finnish', 'French', 'German', 'Greek', 'Hungarian', 'Italian', 'Norwegian', 'Polish',
  'Portuguese', 'Romanian', 'Spanish', 'Swedish', 'Turkish'];

const area = create<ChipAreaElement>();
Object.assign(area, { label: 'Languages', values: ['English', 'German'], supporting: 'Type to filter the languages, Enter adds one' });
area.append(...LANGUAGES.map((name) => new Option(name, name)));
demo(area, () => {
  area.free = checked('free');
  area.required = checked('required');
  area.error = checked('error') ? 'Choose at most five languages' : '';
});
