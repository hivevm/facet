import { css } from 'lit';
import design from './area-file.json';
import type { DesignEntry } from '../../../components/shared/design';
import { areaFileFrame } from '../../../components/values/area-file/frame';
import { px } from '../../../components/shared/css';
import { icons } from '../icons';
import { iconRoles } from '../icon-roles';
import { color } from '../css';

const d = design.sizes.default;
const { zone, dragging, file } = design.variants;
const c = design.colors;

export const areaFile: DesignEntry = {
  icons: { upload: icons.upload, ...iconRoles('file') },
  styles: [areaFileFrame(d), css`
    :host { width: 360px; font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif); }
    [part="label"] { font-weight: 500; color: ${color(c.label)}; }
    .error [part="label"] { color: ${color(c.error)}; }

    [part="zone"] {
      --line: ${color(zone.outline)}; --layer: ${color(c.hover)}; --opacity: 0%;
      background: color-mix(in srgb, var(--layer) var(--opacity), transparent);
    }
    [part="zone"]:hover { --opacity: 8%; }
    .error [part="zone"] { --line: ${color(c.error)}; }
    .dragging [part="zone"] { --line: ${color(dragging.outline)}; --layer: ${color(dragging.layer)}; --opacity: 8%; }
    [part="icon"] { fill: ${color(zone.icon)}; }
    .error [part="icon"] { fill: ${color(c.error)}; }

    [part="button"] {
      position: relative; border-radius: ${px(d.buttonHeight / 2)};
      background: transparent; box-shadow: inset 0 0 0 ${px(d.outline)} ${color(zone.buttonOutline)}; color: ${color(zone.button)};
      font-weight: 500; letter-spacing: .1px;
    }
    /* The touch target is larger than the button. */
    [part="button"]::before { content: ""; position: absolute; inset: ${px((d.buttonHeight - design.minTouchTarget) / 2)} 0; }
    [part="button"]::after { content: ""; position: absolute; inset: 0; border-radius: inherit; background: currentColor; opacity: 0; pointer-events: none; }
    [part="button"]:hover::after { opacity: .08; }
    [part="button"]:is(:focus-visible, :active)::after { opacity: .1; }
    [part="button"]:focus-visible { outline: 3px solid ${color(c.focus)}; outline-offset: 2px; }
    [part="hint"] { color: ${color(zone.hint)}; }

    [part="file-icon"] { fill: ${color(file.icon)}; }
    [part="name"] { color: ${color(file.name)}; }
    [part="size"] { color: ${color(file.size)}; }

    [part="support"] { padding: ${px(d.supportGap)} ${px(d.supportPadding)} 0; color: ${color(c.supporting)}; }
    [part="support"].error { color: ${color(c.error)}; }
    :host([disabled]) { opacity: .38; }
    @media (forced-colors: active) {
      [part="zone"] { outline-color: CanvasText; }
      .dragging [part="zone"] { outline-color: Highlight; }
      [part="button"] { border: 1px solid ButtonText; }
      :is([part="icon"], [part="file-icon"]) { fill: CanvasText; }
    }
  `],
};
