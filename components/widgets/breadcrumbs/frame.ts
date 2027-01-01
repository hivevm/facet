import { css } from 'lit';
import { px } from '../../shared/css';

interface BreadcrumbsSize { height: number; padding: number; gap: number; separator: number; fontSize: number; lineHeight: number; radius: number }

/**
 * A row of parts with a separator before each but the first. The last part takes what is left of
 * the row and is cut with an ellipsis. While the parts are measured, none of them shrinks
 * (CMP-entry-list-and-breadcrumbs). The same in every design, only the sizes differ.
 */
export const breadcrumbsFrame = (d: BreadcrumbsSize) => css`
  :host { display: block; min-width: 0; }
  :host([hidden]) { display: none; }
  nav { min-width: 0; }
  [part="list"] {
    /* Room for the focus ring of the first and the last part, which the clipped row would cut. */
    display: flex; align-items: center; min-height: ${px(d.height)}; margin: 0 -4px; padding: 0 4px; list-style: none; overflow: hidden;
    font-size: ${px(d.fontSize)}; line-height: ${px(d.lineHeight)};
  }
  [part~="item"] { display: flex; align-items: center; flex: none; min-width: 0; white-space: nowrap; }
  [part~="last"] { flex: 0 1 auto; }
  .measuring [part~="item"] { flex: none; }
  [part~="separator"] { display: inline-flex; align-items: center; justify-content: center; margin: 0 ${px(d.gap)}; }
  [part~="separator"] svg { width: ${px(d.separator)}; height: ${px(d.separator)}; fill: currentColor; }
  [part~="part"] {
    display: inline-block; box-sizing: border-box; max-width: 100%; margin: 0; padding: 0 ${px(d.padding)}; border: 0; border-radius: ${px(d.radius)};
    background: transparent; color: inherit; font: inherit; text-align: start; text-decoration: none; overflow: hidden; text-overflow: ellipsis;
    white-space: nowrap; cursor: pointer;
  }
  [part~="current"] { cursor: default; }
  a[part~="part"], button[part~="part"] { -webkit-tap-highlight-color: transparent; }
  :is(a, button)[part~="part"]:focus { outline: none; }
  @media (forced-colors: active) {
    a[part~="part"] { color: LinkText !important; }
    button[part~="part"] { color: ButtonText !important; }
    [part~="current"] { color: CanvasText !important; }
    [part~="separator"] { color: CanvasText !important; }
    :is(a, button)[part~="part"]:focus-visible { outline: 2px solid Highlight !important; }
  }
`;

/**
 * The breadcrumbs without a design (ARCH-framework-and-designs §5): the parts that go back
 * underlined, 24 px high, "/" between them, the current one plain; the row as high as the button
 * with the folded parts, the headless icon button of icon-button/frame.ts, so that folding does not
 * change its height; the focus rings a part inside in Highlight, as the row cuts off what extends
 * beyond it.
 */
export const breadcrumbsHeadless = [breadcrumbsFrame({ height: 40, padding: 4, gap: 4, separator: 16, fontSize: 16, lineHeight: 24, radius: 0 }), css`
  :is(a, button)[part~="part"] { text-decoration: underline; }
  :is(a, button)[part~="part"]:focus-visible { outline: 2px solid Highlight; outline-offset: -2px; }
`];
