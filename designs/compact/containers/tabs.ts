import { css } from 'lit';
import design from './tabs.json';
import type { DesignEntry } from '../../../components/shared/design';
import { tabsFrame } from '../../../components/containers/tabs/frame';
import { px } from '../../../components/shared/css';
import { color, font, tint } from '../css';

const d = design.sizes.default;
const { tabs: v } = design.variants;

export const tabs: DesignEntry = {
  styles: [tabsFrame(d), css`
    :host { font-family: ${font}; }
    [part="list"] { box-shadow: inset 0 ${px(-d.divider)} ${color(v.divider)}; }
    button { border-radius: ${px(d.radius)} ${px(d.radius)} 0 0; color: ${color(v.inactive)}; }
    button[aria-selected="true"] { color: ${color(v.active)}; }
    button:hover { background: ${tint('transparent', 6)}; }
    button:active { background: ${tint('transparent', 12)}; }
    button:disabled { opacity: .45; background: none; }
    /* Inside, because the row cuts off what extends beyond it. */
    :is(button, [part="panel"]):focus-visible { outline: 2px solid ${color('accent')}; outline-offset: -2px; }
    [part="indicator"] { left: 0; right: 0; height: ${px(d.indicator)}; background: ${color(v.indicator)}; }
  `],
};
