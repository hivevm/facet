import { H5SegmentedButton } from './renderers/material';
import design from './spec/design.json';
import { fieldDemo } from '../../catalog/field-demo';

const d = design.sizes.default;
const px = (value: string) => parseFloat(value);
const field = new H5SegmentedButton();
Object.assign(field, { label: 'View', value: 'day' });
field.append(...['Day', 'Week', 'Month'].map((label) => new Option(label, label.toLowerCase())));
document.querySelector('#stage')!.append(field);

/** Measures the selected segment. */
fieldDemo({
  field,
  box: 'segment selected',
  size: { height: d.height, radius: 0, left: d.padding, right: d.padding },
  padding: (part) => {
    const { paddingLeft, paddingRight } = getComputedStyle(part('segment selected'));
    return { left: px(paddingLeft), right: px(paddingRight) };
  },
  rows: (part) => {
    const check = part('check').getBoundingClientRect();
    const label = part('segment selected').querySelector('[part="label"]')!.getBoundingClientRect();
    return [
      ['Check mark', d.icon, check.width],
      ['Gap', d.gap, label.left - check.right],
      ['Font size', d.fontSize, px(getComputedStyle(part('segment selected')).fontSize)],
    ];
  },
});
