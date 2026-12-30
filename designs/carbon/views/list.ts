import { css } from 'lit';
import design from './list.json';
import type { DesignEntry } from '../../../components/shared/design';
import { listFrame } from '../../../components/views/list/frame';
import { px } from '../../../components/shared/css';
import { iconRoles } from '../icon-roles';
import { color, font, tint } from '../css';

const d = design.sizes.default;
const { list: v } = design.variants;
const c = design.colors;

export const list: DesignEntry = {
  icons: iconRoles('check'),
  styles: [listFrame(d), css`
    :host { width: 240px; font-family: ${font}; }
    [part="label"] { font-weight: 400; letter-spacing: .32px; color: ${color(c.label)}; }
    [part="list"] {
      padding: ${px(d.listPadding)}; background: ${color(v.container)}; color: ${color(v.text)}; box-shadow: inset 0 0 0 1px ${color(v.outline)};
      font-size: ${px(d.fontSize)};
    }
    [part="list"]:focus-visible { box-shadow: inset 0 0 0 2px ${color(c.focus)}; }
    [part="list"].error { box-shadow: inset 0 0 0 1px ${color(c.error)}; }
    [part="list"].error:focus-visible { box-shadow: inset 0 0 0 2px ${color(c.error)}; }
    [part="group"] { font-weight: 600; color: ${color(c.group)}; }
    [part="option"] { padding: ${px((d.height - d.lineHeight) / 2)} ${px(d.padding)}; border-radius: ${px(d.itemRadius)}; }
    [part="option"]:hover { background: ${tint('transparent', 6)}; }
    [part="list"]:focus-visible [part="option"].active { background: ${color(v.active)}; }
    [part="option"][aria-disabled="true"] { opacity: .45; background: none; }
    [part="supporting"] { color: ${color(v.supporting)}; }
    /* Check mark of the selected items. The others keep its place free. */
    [part="mark"] { flex: none; width: ${px(d.icon)}; height: ${px(d.icon)}; }
    [part="check"] { display: block; width: 100%; height: 100%; fill: ${color(v.check)}; visibility: hidden; }
    [aria-selected="true"] [part="check"] { visibility: visible; }

    [part="support"] { color: ${color(c.supporting)}; }
    [part="support"].error { color: ${color(c.error)}; }
    :host([disabled]) { opacity: .45; }
    @media (forced-colors: active) {
      [part="list"] { border: 1px solid CanvasText; }
      [part="list"]:focus-visible [part="option"].active { outline: 2px solid Highlight; outline-offset: -2px; }
      [part="check"] { fill: CanvasText; }
    }
  `],
};
