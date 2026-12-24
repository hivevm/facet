import { css, html, unsafeCSS } from 'lit';
import design from '../spec/design.json';
import { SwitchBehavior } from '../behavior';
import { ToggleElement, toggleStyles } from '../../shared/toggle-element';

const d = design.sizes.default;
const { off, on } = design.variants;
const color = (role: string) => unsafeCSS(`var(--md-sys-color-${role})`);
const px = (n: number) => unsafeCSS(`${n}px`);

export class H5Switch extends ToggleElement {
  protected behavior = new SwitchBehavior((reaction) => this.react(reaction));

  constructor() { super('switch'); }

  render() {
    return html`
      <div part="track" class=${this.checked ? 'on' : ''}>
        <span part="target"></span>
        <span class="position"><span part="state"></span><span part="handle"></span></span>
      </div>`;
  }

  static styles = [toggleStyles(d.stateLayer, design.minTouchTarget), css`
    [part="track"] {
      position: relative; box-sizing: border-box; width: ${px(d.width)}; height: ${px(d.height)};
      border-radius: ${px(d.height / 2)}; background: ${color(off.track)};
      box-shadow: inset 0 0 0 ${px(d.outline)} ${color(off.outline)}; transition: background .15s;
    }
    .on[part="track"] { background: ${color(on.track)}; box-shadow: none; }
    :host(:focus-visible) [part="track"] { outline: 3px solid var(--md-sys-color-secondary); outline-offset: 2px; }

    /* Square at the end of the track, the handle is centered in it. */
    .position {
      position: absolute; top: 0; left: 0; display: flex; align-items: center; justify-content: center;
      width: ${px(d.height)}; height: ${px(d.height)}; pointer-events: none; transition: left .15s;
    }
    .on .position { left: ${px(d.width - d.height)}; }
    [part="handle"] {
      position: relative; width: ${px(d.handle)}; height: ${px(d.handle)}; border-radius: 50%;
      background: ${color(off.handle)}; transition: width .15s, height .15s, background .15s;
    }
    .on [part="handle"] { width: ${px(d.handleSelected)}; height: ${px(d.handleSelected)}; background: ${color(on.handle)}; }
    :host(:hover) [part="handle"], :host(:focus-visible) [part="handle"] { background: var(--md-sys-color-on-surface-variant); }
    :host(:hover) .on [part="handle"], :host(:focus-visible) .on [part="handle"] { background: var(--md-sys-color-primary-container); }
    :host(:active:not([disabled])) [part="handle"] { width: ${px(d.handlePressed)}; height: ${px(d.handlePressed)}; }

    :host([disabled]) [part="track"] {
      background: color-mix(in srgb, var(--md-sys-color-surface-container-highest) 12%, transparent);
      box-shadow: inset 0 0 0 ${px(d.outline)} color-mix(in srgb, var(--md-sys-color-on-surface) 12%, transparent);
    }
    :host([disabled]) .on[part="track"] {
      background: color-mix(in srgb, var(--md-sys-color-on-surface) 12%, transparent); box-shadow: none;
    }
    :host([disabled]) [part="handle"] { background: color-mix(in srgb, var(--md-sys-color-on-surface) 38%, transparent); }
    :host([disabled]) .on [part="handle"] { background: var(--md-sys-color-surface); }
    @media (prefers-reduced-motion: reduce) { [part="track"], .position, [part="handle"] { transition: none; } }
  `];
}

customElements.define('h5-switch', H5Switch);
