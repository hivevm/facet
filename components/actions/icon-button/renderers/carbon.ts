import { css, html } from 'lit';
import design from '../spec/design.carbon.json';
import { IconButtonElement } from '../element';
import { px } from '../../../shared/css';
import { color, focusRing, tint } from '../../../shared/carbon/css';

const d = design.sizes.default;

export class H5IconButton extends IconButtonElement {
  constructor() { super('standard'); }

  render() { return html`<span part="container"><span part="icon"><slot></slot></span></span>`; }

  static styles = [css`
    :host { display: inline-flex; flex: none; vertical-align: middle; cursor: pointer; outline: none; -webkit-tap-highlight-color: transparent; }
    [part="container"] { display: flex; box-sizing: border-box; width: ${px(d.height)}; height: ${px(d.height)}; padding: ${px(d.padding)};
      border-radius: ${px(d.radius)}; color: ${color(design.variants.standard.icon)}; }
    :host(:hover) [part="container"] { background: ${tint('transparent', 10)}; }
    :host(:active) [part="container"] { background: ${tint('transparent', 18)}; }
    :host(:focus-visible) [part="container"] { ${focusRing} }
    [part="icon"] { display: flex; width: ${px(d.icon)}; height: ${px(d.icon)}; }
    ::slotted(*) { width: 100%; height: 100%; fill: currentColor; pointer-events: none; }
    :host([disabled]) { cursor: default; }
    :host([disabled]) [part="container"] { color: ${color('text-disabled')}; }
    :host([disabled]) [part="container"] { background: none; }
  `];
}

customElements.define('h5-icon-button', H5IconButton);
