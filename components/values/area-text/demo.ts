import type { AreaTextElement } from './element';
import { checked, create, demo } from '../../../catalog/demo';

const area = create<AreaTextElement>();
Object.assign(area, { label: 'Comment', value: 'It grows with the text.', supporting: 'Visible to everyone', rows: 2, maxRows: 5 });
demo(area, () => {
  area.error = checked('error') ? 'Links are not allowed here' : '';
  area.maxLength = checked('counter') ? 200 : 0;
});
