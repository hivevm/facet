import { css, html } from 'lit';
import design from './switch.json';
import { SwitchElement } from '../../../components/values/switch/element';
import { px } from '../../../components/shared/css';
import { color } from '../css';

const d = design.sizes.default;
const { off, on } = design.variants;

export class H5Switch extends SwitchElement {
  render() {
    return html`<div part="track" class=${this.checked ? 'on' : ''}><span part="target"></span><span part="handle"></span></div>`;
  }

  static styles = [css`
    :host { display: inline-flex; flex: none; vertical-align: middle; cursor: pointer; outline: none; -webkit-tap-highlight-color: transparent; }
    [part="track"] { position: relative; box-sizing: border-box; width: ${px(d.width)}; height: ${px(d.height)};
      border-radius: ${px(d.height / 2)}; background: ${color(off.track)}; transition: background .15s; }
    [part="target"] { position: absolute; inset: 50% 0 auto; height: ${px(design.minTouchTarget)}; transform: translateY(-50%); }
    [part="handle"] { position: absolute; top: ${px(d.padding)}; left: ${px(d.padding)}; width: ${px(d.handle)}; height: ${px(d.handle)};
      border-radius: 50%; background: ${color(off.handle)}; transition: left .15s; }
    .on[part="track"] { background: ${color(on.track)}; }
    .on [part="handle"] { left: ${px(d.width - d.padding - d.handle)}; background: ${color(on.handle)}; }
    :host(:focus-visible) [part="track"] { box-shadow: 0 0 0 1px ${color('focus-inset')}, 0 0 0 3px ${color('focus')}; }
    :host([disabled]) { cursor: default; }
    :host([disabled]) [part="track"] { background: ${color('text-disabled')}; }
    :host([disabled]) [part="handle"] { background: ${color('background')}; }
    @media (forced-colors: active) {
      [part="track"] { outline: 1px solid; }
      [part="handle"] { forced-color-adjust: none; background: ButtonText; }
      .on [part="handle"] { background: Highlight; }
      /* Disabled: the system color for it, as the colors of the design are replaced there. */
      :host([disabled]) { color: GrayText; }
      :host([disabled]) [part="track"] { outline-color: GrayText; }
      :host([disabled]) [part="handle"] { background: GrayText; }
    }
    @media (prefers-reduced-motion: reduce) { [part="track"], [part="handle"] { transition: none; } }
  `];
}

customElements.define('h5-switch', H5Switch);
