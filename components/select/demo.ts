import { H5Select } from './renderers/material';
import design from './spec/design.json';
import { fieldDemo } from '../../catalog/field-demo';

const $ = <T extends Element>(q: string) => document.querySelector<T>(q)!;
const d = design.sizes.default;
const px = (value: string) => parseFloat(value);

const field = new H5Select();
Object.assign(field, { label: 'Fruit', supporting: 'Type a letter to jump to an option' });
field.innerHTML = `
  <optgroup label="Berries"><option value="blueberry">Blueberry</option><option value="raspberry">Raspberry</option>
    <option value="strawberry" disabled>Strawberry (sold out)</option></optgroup>
  <optgroup label="Other"><option value="apple">Apple</option><option value="apricot">Apricot</option>
    <option value="banana">Banana</option><option value="cherry">Cherry</option><option value="mango">Mango</option>
    <option value="pear">Pear</option></optgroup>`;
$('#stage').append(field);

/** The closed menu has no size: opens it for the measurement, without a paint in between. */
function inMenu<T>(menu: HTMLElement, measure: () => T): T {
  const closed = !menu.matches(':popover-open');
  if (closed) menu.showPopover();
  const result = measure();
  if (closed) menu.hidePopover();
  return result;
}

fieldDemo({
  field,
  size: { height: d.height, radius: d.radius, left: d.padding, right: d.iconPadding },
  padding: (part) => ({
    left: px(getComputedStyle(part('control')).paddingLeft),
    right: part('field').getBoundingClientRect().right - part('icon').getBoundingClientRect().right,
  }),
  rows: (part) => inMenu(part('menu'), () => [
    ['Input font size', d.fontSize, px(getComputedStyle(part('control')).fontSize)],
    ['Icon', d.icon, part('icon').getBoundingClientRect().width],
    ['Menu item height', d.itemHeight, part('option').getBoundingClientRect().height],
    ['Menu item side padding', d.itemPadding, px(getComputedStyle(part('option')).paddingLeft)],
    ['Menu item font size', d.itemFontSize, px(getComputedStyle(part('option')).fontSize)],
    ['Menu padding, top and bottom', d.menuPadding, px(getComputedStyle(part('menu')).paddingTop)],
  ]),
  apply: () => {
    field.required = $<HTMLInputElement>('#required').checked;
    field.error = $<HTMLInputElement>('#error').checked ? 'This fruit is not in season' : '';
  },
});
