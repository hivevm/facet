import { css } from 'lit';
import design from './area-file.json';
import type { DesignEntry } from '../../../components/shared/design';
import { areaFileFrame } from '../../../components/values/area-file/frame';
import { px } from '../../../components/shared/css';
import { icons } from '../icons';
import { iconRoles } from '../icon-roles';
import { color, font, shade, tint } from '../css';

const d = design.sizes.default;
const { zone, dragging, file } = design.variants;
const c = design.colors;

export const areaFile: DesignEntry = {
  icons: { upload: icons.upload, ...iconRoles('file') },
  styles: [areaFileFrame(d), css`
    :host { width: 320px; font-family: ${font}; }
    [part="label"] { font-weight: 400; letter-spacing: .32px; color: ${color(c.label)}; }

    [part="zone"] { --line: ${color(zone.outline)}; background: ${color(zone.container)}; }
    [part="zone"]:hover { --line: ${color(c.hover)}; background: ${tint(color(zone.container).cssText, 4)}; }
    .error [part="zone"] { --line: ${color(c.error)}; }
    .dragging [part="zone"] { --line: ${color(dragging.outline)}; background: ${color(dragging.container)}; }
    [part="icon"] { fill: ${color(zone.icon)}; }

    [part="button"] {
      border-radius: ${px(d.buttonRadius)};
      --container: ${color(zone.buttonContainer)}; background: var(--container); box-shadow: inset 0 0 0 ${px(d.outline)} ${color(zone.buttonOutline)}; color: ${color(zone.button)};
    }
    [part="button"]:hover { background: ${shade('var(--container)', 12)}; }
    [part="button"]:active { background: ${shade('var(--container)', 24)}; }
    [part="button"]:focus-visible { box-shadow: inset 0 0 0 1px ${color('focus')}, inset 0 0 0 2px ${color('background')}; }
    [part="hint"] { color: ${color(zone.hint)}; }

    [part="file-icon"] { fill: ${color(file.icon)}; }
    [part="name"] { color: ${color(file.name)}; }
    [part="size"] { color: ${color(file.size)}; }

    [part="support"] { padding-top: ${px(d.supportGap)}; color: ${color(c.supporting)}; }
    [part="support"].error { color: ${color(c.error)}; }
    :host([disabled]) { opacity: .45; }
    @media (forced-colors: active) {
      [part="zone"] { outline-color: CanvasText; }
      .dragging [part="zone"] { outline-color: Highlight; }
      [part="button"] { border: 1px solid ButtonText; }
      :is([part="icon"], [part="file-icon"]) { fill: CanvasText; }
    }
  `],
};
