import type { AreaTextElement } from './element';
import { checked, create, demo } from '../../../catalog/demo';

const COMMANDS = ['/clear', '/compact', '/config', '/cost', '/help'];

const area = create<AreaTextElement>();
Object.assign(area, { label: 'Comment', value: 'It grows with the text.', supporting: 'Visible to everyone', rows: 2, maxRows: 5 });
/** The commands that start with what follows a / at the start, as a chat's composer offers them. */
const offer = () => {
  const typed = area.completions && area.value.startsWith('/') && !area.value.includes(' ') ? area.value : '';
  area.replaceChildren(...COMMANDS.filter((c) => typed && c.startsWith(typed)).map((c) => new Option(c, `${c} `)));
};
area.addEventListener('input', offer);
demo(area, (changed) => {
  area.error = checked('error') ? 'Links are not allowed here' : '';
  area.maxLength = checked('counter') ? 200 : 0;
  const composer = checked('composer');
  if (changed && (changed as Element).id === 'composer') {
    Object.assign(area, composer ? { label: 'Prompt', value: '', suggestion: 'Summarize the diff' } : { label: 'Comment', value: 'It grows with the text.', suggestion: '' });
  }
  area.completions = composer;
  offer();
});
