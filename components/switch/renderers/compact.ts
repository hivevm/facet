import { css, html } from 'lit';
import design from '../spec/design.compact.json';
import { SwitchElement } from '../element';
import { px } from '../../shared/css';
import { color, focusRing } from '../../shared/compact';

const d = design.sizes.default;
const { off, on } = design.variants;

export class H5CompactSwitch extends SwitchElement {
  render() {
    return html`<div part="track" class=${this.checked ? 'on' : ''}><span part="target"></span><span part="handle"></span></div>`;
  }

  static styles = css`
    :host { display: inline-flex; flex: none; vertical-align: middle; cursor: pointer; outline: none; -webkit-tap-highlight-color: transparent; }
    [part="track"] { position: relative; box-sizing: border-box; width: ${px(d.width)}; height: ${px(d.height)};
      border-radius: ${px(d.height / 2)}; background: ${color(off.track)}; transition: background .15s; }
    [part="target"] { position: absolute; inset: 50% 0 auto; height: ${px(design.minTouchTarget)}; transform: translateY(-50%); }
    [part="handle"] { position: absolute; top: ${px(d.padding)}; left: ${px(d.padding)}; width: ${px(d.handle)}; height: ${px(d.handle)};
      border-radius: 50%; background: ${color(off.handle)}; transition: left .15s; }
    .on[part="track"] { background: ${color(on.track)}; }
    .on [part="handle"] { left: ${px(d.width - d.padding - d.handle)}; background: ${color(on.handle)}; }
    :host(:hover) [part="track"] { filter: brightness(.94); }
    :host(:active) [part="track"] { filter: brightness(.88); }
    :host(:focus-visible) [part="track"] { ${focusRing} }
    :host([disabled]) { cursor: default; opacity: .45; }
    :host([disabled]) [part="track"] { filter: none; }
    @media (forced-colors: active) {
      [part="track"] { outline: 1px solid; }
      [part="handle"] { forced-color-adjust: none; background: ButtonText; }
      .on [part="handle"] { background: Highlight; }
    }
    @media (prefers-reduced-motion: reduce) { [part="track"], [part="handle"] { transition: none; } }
  `;
}

customElements.define('h5-compact-switch', H5CompactSwitch);
