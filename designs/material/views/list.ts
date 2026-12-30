import { css } from 'lit';
import design from './list.json';
import type { DesignEntry } from '../../../components/shared/design';
import { listFrame } from '../../../components/views/list/frame';
import { px } from '../../../components/shared/css';
import { iconRoles } from '../icon-roles';
import { color } from '../css';

const d = design.sizes.default;
const { single, multiple } = design.variants;
const c = design.colors;

export const list: DesignEntry = {
  icons: iconRoles('check'),
  styles: [listFrame(d), css`
    :host { width: 280px; font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif); }
    [part="label"] { font-weight: 500; color: ${color(c.label)}; }
    [part="label"].error { color: ${color(c.error)}; }
    [part="list"] { padding: ${px(d.paddingBlock)} 0; background: ${color(single.container)}; color: ${color(single.text)}; }
    [part="group"] { font-weight: 500; color: ${color(c.group)}; }
    [part="option"] { position: relative; padding: ${px(d.paddingBlock)} ${px(d.padding)}; }
    [part="option"]::after { content: ""; position: absolute; inset: 0; background: currentColor; opacity: 0; pointer-events: none; }
    [part="option"]:not([aria-disabled="true"]):hover::after { opacity: .08; }
    [part="list"]:focus-visible [part="option"].active::after { opacity: .1; }
    [part="list"]:focus-visible [part="option"].active { outline: 3px solid ${color(c.focus)}; outline-offset: -3px; }
    [part="option"][aria-disabled="true"] { opacity: .38; }
    [part="headline"] { font-size: ${px(d.fontSize)}; }
    [part="supporting"] { color: ${color(single.supporting)}; }

    /* One of them: the selected item in its container, without a mark. */
    [part="mark"] { display: none; }
    :host(:not([multiple])) [part="option"][aria-selected="true"] { background: ${color(single.selected)}; color: ${color(single.selectedText)}; }
    :host(:not([multiple])) [aria-selected="true"] [part="supporting"] { color: inherit; }

    /* Several: a checkbox at the end. */
    :host([multiple]) [part="mark"] {
      display: block; position: relative; flex: none; box-sizing: border-box; width: ${px(d.box)}; height: ${px(d.box)};
      border: ${px(d.outline)} solid ${color(multiple.box)}; border-radius: ${px(d.boxRadius)};
    }
    [part="check"] { position: absolute; inset: ${px(-d.outline)}; width: ${px(d.icon)}; height: ${px(d.icon)}; fill: ${color(multiple.check)}; visibility: hidden; }
    :host([multiple]) [aria-selected="true"] [part="mark"] { border-color: ${color(multiple.checked)}; background: ${color(multiple.checked)}; }
    :host([multiple]) [aria-selected="true"] [part="check"] { visibility: visible; }
    .error [part="mark"] { border-color: ${color(c.error)} !important; }
    .error [aria-selected="true"] [part="mark"] { background: ${color(c.error)} !important; }

    [part="support"] { color: ${color(c.supporting)}; }
    [part="support"].error { color: ${color(c.error)}; }
    :host([disabled]) { opacity: .38; }
    @media (forced-colors: active) {
      [part="list"] { border: 1px solid CanvasText; }
      [part="option"][aria-selected="true"] { outline: 2px solid Highlight; outline-offset: -2px; }
      [part="list"]:focus-visible [part="option"].active { outline-color: CanvasText; }
      :host([multiple]) [part="mark"] { border-color: CanvasText !important; }
      [part="check"] { fill: CanvasText !important; }
    }
  `],
};
