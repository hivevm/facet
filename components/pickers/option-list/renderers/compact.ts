import { css, unsafeCSS } from 'lit';
import design from '../spec/design.compact.json';
import { OptionListElement } from '../element';
import { optionListFrame } from '../frame';
import { px } from '../../../shared/css';
import { color, focusRing, font, tint } from '../../../shared/compact/css';

const d = design.sizes.default;
const c = design.variants.list;
/** Only on its own: in a field, the field gives the look. */
const own = unsafeCSS('h5-option-list:not([controlled])');

export class H5OptionList extends OptionListElement {
  static styles = [optionListFrame, css`
    ${own} {
      max-height: ${px(d.maxHeight)}; padding: ${px(d.padding)}; border-radius: ${px(d.radius)}; background: ${color(c.container)}; color: ${color(c.text)};
      box-shadow: inset 0 0 0 1px ${color(c.outline)}; font-family: ${font}; font-size: ${px(d.itemFontSize)};
    }
    ${own}:focus-visible { ${focusRing} }
    ${own} :is([part="option"], [part="group"]) { height: ${px(d.itemHeight)}; padding: 0 ${px(d.itemPadding)}; }
    ${own} [part="option"] { border-radius: ${px(d.itemRadius)}; }
    ${own} [part="group"] { font-size: ${px(d.groupSize)}; font-weight: 500; color: ${color(c.group)}; }
    ${own} [part="option"]:hover { background: ${tint('transparent', 6)}; }
    ${own}:focus-visible [part="option"].active { background: ${color(c.active)}; }
    /* Check mark of the chosen option. The others keep its place free. */
    ${own} [part="option"]::after {
      content: ""; box-sizing: border-box; width: 6px; height: 11px; margin: -3px 3px 0 auto; border: solid; border-width: 0 2px 2px 0;
      transform: rotate(45deg); visibility: hidden;
    }
    ${own} [part="option"][aria-selected="true"]::after { visibility: visible; }
    ${own} [part="option"][aria-disabled="true"] { opacity: .45; background: none; }
    @media (forced-colors: active) {
      ${own} { border: 1px solid CanvasText; }
      ${own}:focus-visible [part="option"].active { outline: 2px solid Highlight; outline-offset: -2px; }
    }
  `];
}

customElements.define('h5-option-list', H5OptionList);
