import { css } from 'lit';
import design from './tree.json';
import type { DesignEntry } from '../../../components/shared/design';
import { treeFrame } from '../../../components/views/tree/frame';
import { px } from '../../../components/shared/css';
import { icons } from '../icons';
import { iconRoles } from '../icon-roles';
import { color, font, tint } from '../css';

const d = design.sizes.default;
const { tree: v } = design.variants;
const c = design.colors;

export const tree: DesignEntry = {
  icons: { expand: icons.next, collapse: icons.chevronDown, ...iconRoles('check') },
  styles: [treeFrame(d), css`
    :host { width: 260px; font-family: ${font}; }
    [part="label"] { font-weight: 400; letter-spacing: .32px; color: ${color(c.label)}; }
    [part="tree"] {
      padding: ${px(d.treePadding)}; background: ${color(v.container)}; color: ${color(v.text)}; box-shadow: inset 0 0 0 1px ${color(v.outline)};
      font-size: ${px(d.fontSize)};
    }
    [part="tree"]:focus-visible { box-shadow: inset 0 0 0 2px ${color(c.focus)}; }
    [part="tree"].error { box-shadow: inset 0 0 0 1px ${color(c.error)}; }
    [part="tree"].error:focus-visible { box-shadow: inset 0 0 0 2px ${color(c.error)}; }
    [part="item"] {
      padding: ${px((d.height - d.lineHeight) / 2)} ${px(d.padding)}; padding-inline-start: calc(${px(d.padding)} + var(--level) * ${px(d.indent)});
      border-radius: ${px(d.itemRadius)};
    }
    [part="item"]:hover { background: ${tint('transparent', 6)}; }
    [part="tree"]:focus-visible [part="item"].active { background: ${color(v.active)}; }
    [aria-disabled="true"] > [part="item"] { opacity: .45; background: none; }
    [part="toggle"] svg { fill: ${color(v.toggle)}; }
    /* Check mark of the selected nodes. The others keep its place free. */
    [part="mark"] { flex: none; width: ${px(d.icon)}; height: ${px(d.icon)}; }
    [part="check"] { display: block; width: 100%; height: 100%; fill: ${color(v.check)}; visibility: hidden; }
    [aria-selected="true"] > [part="item"] [part="check"] { visibility: visible; }

    [part="support"] { color: ${color(c.supporting)}; }
    [part="support"].error { color: ${color(c.error)}; }
    :host([disabled]) { opacity: .45; }
    @media (forced-colors: active) {
      [part="tree"] { border: 1px solid CanvasText; }
      [part="tree"]:focus-visible [part="item"].active { outline: 2px solid Highlight; outline-offset: -2px; }
      [part="toggle"] svg, [part="check"] { fill: CanvasText; }
    }
  `],
};
