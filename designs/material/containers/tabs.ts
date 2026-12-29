import { css, unsafeCSS } from 'lit';
import design from './tabs.json';
import { TabsElement } from '../../../components/containers/tabs/element';
import { tabsFrame } from '../../../components/containers/tabs/frame';
import { px } from '../../../components/shared/css';
import { color } from '../css';

const d = design.sizes.default;
const variantCss = Object.entries(design.variants).map(([name, v]) => `
  :host([variant="${name}"]) [part="list"] { box-shadow: inset 0 -${d.divider}px ${color(v.divider)}; }
  :host([variant="${name}"]) button { color: ${color(v.inactive)}; }
  :host([variant="${name}"]) button[aria-selected="true"] { color: ${color(v.active)}; }
  :host([variant="${name}"]) [part="indicator"] { background: ${color(v.indicator)}; }`).join('');

export class H5Tabs extends TabsElement {
  static styles = [tabsFrame(d), unsafeCSS(variantCss), css`
    :host { font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif); }
    [part="indicator"] { left: ${px(d.padding)}; right: ${px(d.padding)}; height: ${px(d.indicator)}; border-radius: ${px(d.indicator)} ${px(d.indicator)} 0 0; }
    :host([variant="secondary"]) [part="indicator"] { left: 0; right: 0; height: ${px(d.indicatorSecondary)}; border-radius: 0; }
    /* State layer */
    button::after { content: ""; position: absolute; inset: 0; background: currentColor; opacity: 0; pointer-events: none; }
    button:hover::after { opacity: .08; }
    button:focus-visible::after, button:active::after { opacity: .1; }
    /* Inside, because the row cuts off what extends beyond it. */
    :is(button, [part="panel"]):focus-visible { outline: 3px solid var(--md-sys-color-secondary); outline-offset: -3px; }
    button:disabled { opacity: .38; }
    button:disabled::after { display: none; }
  `];
}

customElements.define('h5-tabs', H5Tabs);
