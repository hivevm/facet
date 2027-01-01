import type { LitElement } from 'lit';
import { checked, create, demo, icon as find } from '../../../catalog/demo';

const button = create<LitElement & { tone: string | null; toggle: boolean }>();
const icon = find('#anatomy [slot="icon"]', 'icon');
button.append('Save');
demo(button, () => {
  if (checked('icon')) button.prepend(icon); else icon.remove();
  button.tone = checked('tone') ? 'error' : null;
  button.toggle = checked('toggle');
});
