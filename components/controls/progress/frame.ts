import { css } from 'lit';
import { px } from '../../shared/css';

interface ProgressSize { thickness: number; gap: number; diameter: number; circleThickness: number }

/**
 * Bar and circle. The same in every design, only sizes and colors differ. The circle's diameter,
 * the width of its line and the gap are custom properties of the host, in pixels without the unit,
 * so that the binding draws the circle in the sizes of the design (ARCH-design-entry-shape §7).
 * They are the frame's: the binding reads them when it is connected, is placed in a slot or takes a
 * design, not later.
 */
export const progressFrame = (d: ProgressSize) => css`
  :host {
    display: block; min-width: 40px;
    --h5-progress-diameter: ${d.diameter}; --h5-progress-circle-thickness: ${d.circleThickness}; --h5-progress-gap: ${d.gap};
  }
  :host([variant="circular"]) { display: inline-block; min-width: 0; vertical-align: middle; }
  [part="bar"] { position: relative; display: flex; gap: ${px(d.gap)}; height: ${px(d.thickness)}; border-radius: ${px(d.thickness / 2)}; overflow: hidden; }
  [part="active"], [part="track"] { flex: 0 1 0; min-width: 0; border-radius: ${px(d.thickness / 2)}; }
  .empty [part="active"], .complete [part="track"] { display: none; }
  [part="circle"] {
    display: block; width: calc(var(--h5-progress-diameter) * 1px); height: calc(var(--h5-progress-diameter) * 1px); transform: rotate(-90deg);
  }
  @media (prefers-reduced-motion: no-preference) {
    [part="bar"]:not(.indeterminate) > * { transition: flex-grow .2s; }
    circle { transition: stroke-dasharray .2s, stroke-dashoffset .2s; }
  }

  /* Without a value: a part of the line moves over the whole track. */
  .indeterminate [part="track"] { position: absolute; inset: 0; }
  .indeterminate > div[part="active"] { position: relative; z-index: 1; flex: none; width: 40%; animation: slide 1.6s ease-in-out infinite; }
  svg.indeterminate { animation: turn 1.2s linear infinite; }
  @keyframes slide { from { translate: -100%; } to { translate: 250%; } }
  @keyframes turn { to { transform: rotate(270deg); } }
  @keyframes fade { 50% { opacity: .3; } }
  @media (prefers-reduced-motion: reduce) {
    .indeterminate > div[part="active"] { width: 100%; animation: fade 2s ease-in-out infinite; }
    svg.indeterminate { animation: none; }
    svg.indeterminate [part="active"] { animation: fade 2s ease-in-out infinite; }
  }
  @media (forced-colors: active) {
    [part="bar"] { outline: 1px solid CanvasText; outline-offset: -1px; }
    div[part="active"] { background: Highlight !important; }
    circle[part="active"] { stroke: Highlight !important; }
  }
`;

/** The sizes without a design, those of Material 3. */
export const headlessProgressSize = { thickness: 4, gap: 4, diameter: 40, circleThickness: 4 };

/**
 * The progress indicator without a design (ARCH-framework-and-designs §5): the part done in the
 * color of the text, the rest outlined.
 */
export const progressHeadless = [progressFrame(headlessProgressSize), css`
  div[part="active"] { background: currentColor; }
  div[part="track"] { box-sizing: border-box; border: 1px solid currentColor; }
  circle[part="active"] { stroke: currentColor; }
  circle[part="track"] { stroke: currentColor; stroke-opacity: .3; }
`];
