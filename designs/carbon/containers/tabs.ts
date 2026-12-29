import { css } from 'lit';
import design from './tabs.json';
import { TabsElement } from '../../../components/containers/tabs/element';
import { tabsFrame } from '../../../components/containers/tabs/frame';
import { px } from '../../../components/shared/css';
import { color, font } from '../css';

const d = design.sizes.default;
const { tabs } = design.variants;

export class H5Tabs extends TabsElement {
  static styles = [tabsFrame(d), css`
    :host { font-family: ${font}; }
    [part="list"] { box-shadow: inset 0 ${px(-d.divider)} ${color(tabs.divider)}; }
    button { border-radius: ${px(d.radius)} ${px(d.radius)} 0 0; color: ${color(tabs.inactive)}; }
    button[aria-selected="true"] { color: ${color(tabs.active)}; }
    /*
     * The line of Carbon below the tabs: stronger under the tab under the pointer, in the accent
     * color under the selected one.
     */
    button { letter-spacing: .16px; }
    button:not(:disabled):is(:hover, :active) { color: ${color(tabs.active)}; box-shadow: inset 0 ${px(-d.divider)} ${color('border-strong')}; }
    button[aria-selected="true"] { font-weight: 600; }
    button:disabled { color: ${color('text-disabled')}; }
    /* Inside, because the row cuts off what extends beyond it. */
    :is(button, [part="panel"]):focus-visible { outline: 2px solid ${color('focus')}; outline-offset: -2px; }
    [part="indicator"] { left: 0; right: 0; height: ${px(d.indicator)}; background: ${color(tabs.indicator)}; }
  `];
}

customElements.define('h5-tabs', H5Tabs);
