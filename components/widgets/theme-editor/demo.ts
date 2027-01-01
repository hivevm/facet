import type { ThemeEditorElement } from './element';
import { checked, create, demo } from '../../../catalog/demo';

const editor = create<ThemeEditorElement>();
editor.label = 'Own theme';
const stage = document.querySelector<HTMLElement>('#stage')!;
// Components that show the own colors next to the editor.
const preview = document.createElement('div');
preview.className = 'controls';
preview.innerHTML = `<h5-button variant="filled">Save</h5-button><h5-button variant="outlined">Cancel</h5-button>
  <h5-switch aria-label="Notifications" checked></h5-switch><h5-checkbox aria-label="Remember me" checked></h5-checkbox>
  <h5-chip selected>Selected</h5-chip><h5-progress aria-label="Progress" value="60"></h5-progress>`;
const output = document.querySelector<HTMLElement>('#theme-css')!;
const show = () => { output.textContent = editor.css || '/* No own colors yet */'; };
editor.addEventListener('input', show);

demo(editor, () => {
  // On the stage only, unless the whole page is wanted. The editor removes its colors from the
  // previous target.
  editor.target = checked('page') ? document.documentElement : stage;
});
stage.append(preview);
show();
