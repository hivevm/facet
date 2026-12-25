/** Icons of the compact design, in a box of 24 × 24, for now with the shapes of Material. Renderers hand them to the bindings, which name them by their meaning. */
import { svg, type SVGTemplateResult } from 'lit';

const icon = (path: string): SVGTemplateResult => svg`<path d=${path}></path>`;

export const icons = {
  arrowDown: icon('M7 10l5 5 5-5z'),
  arrowUp: icon('M7 14l5-5 5 5z'),
  previous: icon('M15.4 7.4 14 6l-6 6 6 6 1.4-1.4-4.6-4.6z'),
  next: icon('M8.6 16.6 10 18l6-6-6-6-1.4 1.4 4.6 4.6z'),
  check: icon('M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z'),
  close: icon('M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4l5.6 5.6L5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6z'),
  calendar: icon('M19 4h-1V2h-2v2H8V2H6v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 16H5V10h14v10zm0-12H5V6h14v2z'),
  clock: icon('M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16zm.5-13H11v6l5.2 3.2.8-1.3-4.5-2.7V7z'),
};
