import { css } from 'lit';
import design from '../spec/design.compact.json';
import { TabsElement } from '../element';
import { tabsFrame } from '../frame';
import { px } from '../../shared/css';
import { color, font, tint } from '../../shared/compact';

const d = design.sizes.default;
const { tabs } = design.variants;

export class H5CompactTabs extends TabsElement {
  static styles = [tabsFrame(d), css`
    :host { font-family: ${font}; }
    [part="list"] { box-shadow: inset 0 ${px(-d.divider)} ${color(tabs.divider)}; }
    button { border-radius: ${px(d.radius)} ${px(d.radius)} 0 0; color: ${color(tabs.inactive)}; }
    button[aria-selected="true"] { color: ${color(tabs.active)}; }
    button:hover { background: ${tint('transparent', 6)}; }
    button:active { background: ${tint('transparent', 12)}; }
    button:disabled { opacity: .45; background: none; }
    /* Inside, because the row cuts off what extends beyond it. */
    :is(button, [part="panel"]):focus-visible { outline: 2px solid ${color('accent')}; outline-offset: -2px; }
    [part="indicator"] { left: 0; right: 0; height: ${px(d.indicator)}; background: ${color(tabs.indicator)}; }
  `];
}

customElements.define('h5-compact-tabs', H5CompactTabs);
