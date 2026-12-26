import { css } from 'lit';
import design from '../spec/design.json';
import { ListElement } from '../element';
import { px } from '../../../shared/css';
import { icons } from '../../../shared/material/icons';
import { color } from '../../../shared/material/css';

const d = design.sizes.default;
const { single, multiple } = design.variants;
const c = design.colors;

export class H5List extends ListElement {
  protected readonly icons = { check: icons.check };

  static styles = [css`
    :host { display: inline-flex; flex-direction: column; width: 280px; vertical-align: top; font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif); }
    [part="label"] {
      margin-bottom: ${px(d.labelGap)}; font-size: ${px(d.labelSize)}; line-height: ${px(d.labelLineHeight)}; font-weight: 500; color: ${color(c.label)}; cursor: default;
    }
    [part="label"]:empty { display: none; }
    [part="label"].error { color: ${color(c.error)}; }
    [part="list"] {
      flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: ${px(d.paddingBlock)} 0; border-radius: ${px(d.radius)};
      background: ${color(single.container)}; color: ${color(single.text)}; outline: none;
    }
    [part="group"] {
      display: flex; align-items: center; height: ${px(d.groupHeight)}; padding: 0 ${px(d.padding)};
      font-size: ${px(d.groupSize)}; font-weight: 500; color: ${color(c.group)};
    }
    [part="option"] {
      position: relative; display: flex; align-items: center; gap: ${px(d.gap)}; box-sizing: border-box; min-height: ${px(d.height)};
      padding: ${px(d.paddingBlock)} ${px(d.padding)}; cursor: pointer;
    }
    [part="option"].two-line { min-height: ${px(d.twoLineHeight)}; }
    [part="option"]::after { content: ""; position: absolute; inset: 0; background: currentColor; opacity: 0; pointer-events: none; }
    [part="option"]:not([aria-disabled="true"]):hover::after { opacity: .08; }
    [part="list"]:focus-visible [part="option"].active::after { opacity: .1; }
    [part="list"]:focus-visible [part="option"].active { outline: 3px solid ${color(c.focus)}; outline-offset: -3px; }
    [part="option"][aria-disabled="true"] { cursor: default; opacity: .38; }
    [part="text"] { display: flex; flex-direction: column; flex: 1; min-width: 0; }
    [part="headline"] { font-size: ${px(d.fontSize)}; line-height: ${px(d.lineHeight)}; }
    [part="supporting"] { font-size: ${px(d.supportingSize)}; line-height: ${px(d.supportingLineHeight)}; color: ${color(single.supporting)}; }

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

    [part="support"] { padding-top: ${px(d.supportGap)}; font-size: ${px(d.supportSize)}; line-height: ${px(d.supportLineHeight)}; color: ${color(c.supporting)}; }
    [part="support"].error { color: ${color(c.error)}; }
    [part="support"].empty { display: none; }
    :host([disabled]) { opacity: .38; }
    :host([disabled]) [part="option"] { pointer-events: none; }
    @media (forced-colors: active) {
      [part="list"] { border: 1px solid CanvasText; }
      [part="option"][aria-selected="true"] { outline: 2px solid Highlight; outline-offset: -2px; }
      [part="list"]:focus-visible [part="option"].active { outline-color: CanvasText; }
      :host([multiple]) [part="mark"] { border-color: CanvasText !important; }
      [part="check"] { fill: CanvasText !important; }
    }
  `];
}

customElements.define('h5-list', H5List);
