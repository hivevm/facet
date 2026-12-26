import { css } from 'lit';
import design from '../spec/design.carbon.json';
import { TreeElement } from '../element';
import { px } from '../../../shared/css';
import { icons } from '../../../shared/carbon/icons';
import { color, font, tint } from '../../../shared/carbon/css';

const d = design.sizes.default;
const { tree } = design.variants;
const c = design.colors;

export class H5Tree extends TreeElement {
  protected readonly icons = { expand: icons.next, collapse: icons.chevronDown, check: icons.check };

  static styles = [css`
    :host { display: inline-flex; flex-direction: column; width: 260px; vertical-align: top; font-family: ${font}; }
    [part="label"] {
      margin-bottom: ${px(d.labelGap)}; font-size: ${px(d.labelSize)}; line-height: ${px(d.labelLineHeight)}; font-weight: 400; letter-spacing: .32px; color: ${color(c.label)}; cursor: default;
    }
    [part="label"]:empty { display: none; }
    [part="tree"] {
      position: relative; flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: ${px(d.treePadding)}; border-radius: ${px(d.radius)};
      background: ${color(tree.container)}; color: ${color(tree.text)}; box-shadow: inset 0 0 0 1px ${color(tree.outline)}; outline: none;
      font-size: ${px(d.fontSize)};
    }
    [part="tree"]:focus-visible { box-shadow: inset 0 0 0 2px ${color(c.focus)}; }
    [part="tree"].error { box-shadow: inset 0 0 0 1px ${color(c.error)}; }
    [part="tree"].error:focus-visible { box-shadow: inset 0 0 0 2px ${color(c.error)}; }
    [part="item"] {
      display: flex; align-items: center; gap: ${px(d.gap)}; box-sizing: border-box; min-height: ${px(d.height)};
      padding: ${px((d.height - d.lineHeight) / 2)} ${px(d.padding)}; padding-inline-start: calc(${px(d.padding)} + var(--level) * ${px(d.indent)});
      border-radius: ${px(d.itemRadius)}; cursor: pointer;
    }
    [part="item"]:hover { background: ${tint('transparent', 6)}; }
    [part="tree"]:focus-visible [part="item"].active { background: ${color(tree.active)}; }
    [aria-disabled="true"] > [part="item"] { cursor: default; opacity: .45; background: none; }
    [part="toggle"] { flex: none; display: flex; width: ${px(d.toggle)}; height: ${px(d.toggle)}; }
    [part="toggle"] svg { width: 100%; height: 100%; fill: ${color(tree.toggle)}; }
    [part="headline"] { flex: 1; min-width: 0; line-height: ${px(d.lineHeight)}; }
    /* Check mark of the selected nodes. The others keep its place free. */
    [part="mark"] { flex: none; width: ${px(d.icon)}; height: ${px(d.icon)}; }
    [part="check"] { display: block; width: 100%; height: 100%; fill: ${color(tree.check)}; visibility: hidden; }
    [aria-selected="true"] > [part="item"] [part="check"] { visibility: visible; }

    [part="support"] { padding-top: ${px(d.supportGap)}; font-size: ${px(d.supportSize)}; line-height: ${px(d.supportLineHeight)}; color: ${color(c.supporting)}; }
    [part="support"].error { color: ${color(c.error)}; }
    [part="support"].empty { display: none; }
    :host([disabled]) { opacity: .45; }
    :host([disabled]) [part="item"] { pointer-events: none; }
    @media (forced-colors: active) {
      [part="tree"] { border: 1px solid CanvasText; }
      [part="tree"]:focus-visible [part="item"].active { outline: 2px solid Highlight; outline-offset: -2px; }
      [part="toggle"] svg, [part="check"] { fill: CanvasText; }
    }
  `];
}

customElements.define('h5-tree', H5Tree);
