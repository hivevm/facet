import { css } from 'lit';
import design from './tree.json';
import type { DesignEntry } from '../../../components/shared/design';
import { treeFrame } from '../../../components/views/tree/frame';
import { px } from '../../../components/shared/css';
import { icons } from '../icons';
import { iconRoles } from '../icon-roles';
import { color } from '../css';

const d = design.sizes.default;
const { single, multiple } = design.variants;
const c = design.colors;

export const tree: DesignEntry = {
  icons: { expand: icons.next, collapse: icons.chevronDown, ...iconRoles('check') },
  styles: [treeFrame(d), css`
    :host { width: 320px; font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif); }
    [part="label"] { font-weight: 500; color: ${color(c.label)}; }
    [part="label"].error { color: ${color(c.error)}; }
    [part="tree"] { padding: ${px(d.paddingBlock)} 0; background: ${color(single.container)}; color: ${color(single.text)}; }
    [part="item"] {
      position: relative; padding: ${px(d.paddingBlock)} ${px(d.padding)}; padding-inline-start: calc(${px(d.padding)} + var(--level) * ${px(d.indent)});
      border-radius: ${px(d.itemRadius)};
    }
    [part="item"]::after { content: ""; position: absolute; inset: 0; background: currentColor; opacity: 0; pointer-events: none; border-radius: inherit; }
    [aria-disabled="false"] > [part="item"]:hover::after { opacity: .08; }
    [part="tree"]:focus-visible [part="item"].active::after { opacity: .1; }
    [part="tree"]:focus-visible [part="item"].active { outline: 3px solid ${color(c.focus)}; outline-offset: -3px; }
    [aria-disabled="true"] > [part="item"] { opacity: .38; }
    [part="toggle"] svg { fill: ${color(single.toggle)}; }
    [part="headline"] { font-size: ${px(d.fontSize)}; }

    /* One of them: the selected node in its container, without a mark. */
    [part="mark"] { display: none; }
    :host(:not([multiple])) [aria-selected="true"] > [part="item"] { background: ${color(single.selected)}; color: ${color(single.selectedText)}; }
    :host(:not([multiple])) [aria-selected="true"] > [part="item"] [part="toggle"] svg { fill: currentColor; }

    /* Several: a checkbox at the end. */
    :host([multiple]) [part="mark"] {
      display: block; position: relative; flex: none; box-sizing: border-box; width: ${px(d.box)}; height: ${px(d.box)};
      border: ${px(d.outline)} solid ${color(multiple.box)}; border-radius: ${px(d.boxRadius)};
    }
    [part="check"] { position: absolute; inset: ${px(-d.outline)}; width: ${px(d.icon)}; height: ${px(d.icon)}; fill: ${color(multiple.check)}; visibility: hidden; }
    :host([multiple]) [aria-selected="true"] > [part="item"] [part="mark"] { border-color: ${color(multiple.checked)}; background: ${color(multiple.checked)}; }
    :host([multiple]) [aria-selected="true"] > [part="item"] [part="check"] { visibility: visible; }
    .error [part="mark"] { border-color: ${color(c.error)} !important; }
    .error [aria-selected="true"] > [part="item"] [part="mark"] { background: ${color(c.error)} !important; }

    [part="support"] { color: ${color(c.supporting)}; }
    [part="support"].error { color: ${color(c.error)}; }
    :host([disabled]) { opacity: .38; }
    @media (forced-colors: active) {
      [part="tree"] { border: 1px solid CanvasText; }
      [aria-selected="true"] > [part="item"] { outline: 2px solid Highlight; outline-offset: -2px; }
      [part="tree"]:focus-visible [part="item"].active { outline-color: CanvasText; }
      [part="toggle"] svg { fill: CanvasText !important; }
      :host([multiple]) [part="mark"] { border-color: CanvasText !important; }
      [part="check"] { fill: CanvasText !important; }
    }
  `],
};
