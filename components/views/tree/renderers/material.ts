import { css } from 'lit';
import design from '../spec/design.json';
import { TreeElement } from '../element';
import { px } from '../../../shared/css';
import { icons } from '../../../shared/material/icons';
import { color } from '../../../shared/material/css';

const d = design.sizes.default;
const { single, multiple } = design.variants;
const c = design.colors;

export class H5Tree extends TreeElement {
  protected readonly icons = { expand: icons.next, collapse: icons.chevronDown, check: icons.check };

  static styles = [css`
    :host { display: inline-flex; flex-direction: column; width: 320px; vertical-align: top; font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif); }
    [part="label"] {
      margin-bottom: ${px(d.labelGap)}; font-size: ${px(d.labelSize)}; line-height: ${px(d.labelLineHeight)}; font-weight: 500; color: ${color(c.label)}; cursor: default;
    }
    [part="label"]:empty { display: none; }
    [part="label"].error { color: ${color(c.error)}; }
    [part="tree"] {
      position: relative; flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: ${px(d.paddingBlock)} 0; border-radius: ${px(d.radius)};
      background: ${color(single.container)}; color: ${color(single.text)}; outline: none;
    }
    [part="item"] {
      position: relative; display: flex; align-items: center; gap: ${px(d.gap)}; box-sizing: border-box; min-height: ${px(d.height)};
      padding: ${px(d.paddingBlock)} ${px(d.padding)}; padding-inline-start: calc(${px(d.padding)} + var(--level) * ${px(d.indent)});
      border-radius: ${px(d.itemRadius)}; cursor: pointer;
    }
    [part="item"]::after { content: ""; position: absolute; inset: 0; background: currentColor; opacity: 0; pointer-events: none; border-radius: inherit; }
    [aria-disabled="false"] > [part="item"]:hover::after { opacity: .08; }
    [part="tree"]:focus-visible [part="item"].active::after { opacity: .1; }
    [part="tree"]:focus-visible [part="item"].active { outline: 3px solid ${color(c.focus)}; outline-offset: -3px; }
    [aria-disabled="true"] > [part="item"] { cursor: default; opacity: .38; }
    [part="toggle"] { flex: none; display: flex; width: ${px(d.toggle)}; height: ${px(d.toggle)}; }
    [part="toggle"] svg { width: 100%; height: 100%; fill: ${color(single.toggle)}; }
    [part="headline"] { flex: 1; min-width: 0; font-size: ${px(d.fontSize)}; line-height: ${px(d.lineHeight)}; }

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

    [part="support"] { padding-top: ${px(d.supportGap)}; font-size: ${px(d.supportSize)}; line-height: ${px(d.supportLineHeight)}; color: ${color(c.supporting)}; }
    [part="support"].error { color: ${color(c.error)}; }
    [part="support"].empty { display: none; }
    :host([disabled]) { opacity: .38; }
    :host([disabled]) [part="item"] { pointer-events: none; }
    @media (forced-colors: active) {
      [part="tree"] { border: 1px solid CanvasText; }
      [aria-selected="true"] > [part="item"] { outline: 2px solid Highlight; outline-offset: -2px; }
      [part="tree"]:focus-visible [part="item"].active { outline-color: CanvasText; }
      [part="toggle"] svg { fill: CanvasText !important; }
      :host([multiple]) [part="mark"] { border-color: CanvasText !important; }
      [part="check"] { fill: CanvasText !important; }
    }
  `];
}

customElements.define('h5-tree', H5Tree);
