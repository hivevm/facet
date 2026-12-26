import { css, unsafeCSS } from 'lit';
import design from '../spec/design.json';
import { OptionListElement } from '../element';
import { optionListFrame } from '../frame';
import { px } from '../../../shared/css';
import { color } from '../../../shared/material/css';

const d = design.sizes.default;
const c = design.variants.list;
/** Only on its own: in a field, the field gives the look. */
const own = unsafeCSS('h5-option-list:not([controlled])');

export class H5OptionList extends OptionListElement {
  static styles = [optionListFrame, css`
    ${own} {
      max-height: ${px(d.maxHeight)}; padding: ${px(d.padding)} 0; border-radius: ${px(d.radius)}; background: ${color(c.container)}; color: ${color(c.text)};
      font-size: ${px(d.itemFontSize)}; font-weight: 500;
    }
    ${own}:focus-visible { outline: 3px solid ${color(c.focus)}; outline-offset: 2px; }
    ${own} :is([part="option"], [part="group"]) { padding: 0 ${px(d.itemPadding)}; }
    ${own} [part="option"] { height: ${px(d.itemHeight)}; }
    ${own} [part="group"] { height: ${px(d.groupHeight)}; font-size: ${px(d.groupSize)}; color: ${color(c.group)}; }
    ${own} [part="option"]::after { content: ""; position: absolute; inset: 0; background: currentColor; opacity: 0; }
    ${own} [part="option"]:not([aria-disabled="true"]):hover::after { opacity: .08; }
    ${own}:focus-visible [part="option"].active::after { opacity: .1; }
    ${own} [part="option"][aria-selected="true"] { background: ${color(c.selected)}; color: ${color(c.selectedText)}; }
    ${own} [part="option"][aria-disabled="true"] { opacity: .38; }
    @media (forced-colors: active) {
      ${own} { border: 1px solid CanvasText; }
      ${own}:focus-visible [part="option"].active { outline: 2px solid Highlight; outline-offset: -2px; }
    }
  `];
}

customElements.define('h5-option-list', H5OptionList);
