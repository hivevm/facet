import { css } from 'lit';
import design from '../spec/design.carbon.json';
import { ListElement } from '../element';
import { px } from '../../../shared/css';
import { icons } from '../../../shared/carbon/icons';
import { color, font, tint } from '../../../shared/carbon/css';

const d = design.sizes.default;
const { list } = design.variants;
const c = design.colors;

export class H5List extends ListElement {
  protected readonly icons = { check: icons.check };

  static styles = [css`
    :host { display: inline-flex; flex-direction: column; width: 240px; vertical-align: top; font-family: ${font}; }
    [part="label"] {
      margin-bottom: ${px(d.labelGap)}; font-size: ${px(d.labelSize)}; line-height: ${px(d.labelLineHeight)}; font-weight: 400; letter-spacing: .32px; color: ${color(c.label)}; cursor: default;
    }
    [part="label"]:empty { display: none; }
    [part="list"] {
      flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: ${px(d.listPadding)}; border-radius: ${px(d.radius)};
      background: ${color(list.container)}; color: ${color(list.text)}; box-shadow: inset 0 0 0 1px ${color(list.outline)}; outline: none;
      font-size: ${px(d.fontSize)};
    }
    [part="list"]:focus-visible { box-shadow: inset 0 0 0 2px ${color(c.focus)}; }
    [part="list"].error { box-shadow: inset 0 0 0 1px ${color(c.error)}; }
    [part="list"].error:focus-visible { box-shadow: inset 0 0 0 2px ${color(c.error)}; }
    [part="group"] {
      display: flex; align-items: center; height: ${px(d.groupHeight)}; padding: 0 ${px(d.padding)};
      font-size: ${px(d.groupSize)}; font-weight: 600; color: ${color(c.group)};
    }
    [part="option"] {
      display: flex; align-items: center; gap: ${px(d.gap)}; box-sizing: border-box; min-height: ${px(d.height)};
      padding: ${px((d.height - d.lineHeight) / 2)} ${px(d.padding)}; border-radius: ${px(d.itemRadius)}; cursor: pointer;
    }
    [part="option"].two-line { min-height: ${px(d.twoLineHeight)}; }
    [part="option"]:hover { background: ${tint('transparent', 6)}; }
    [part="list"]:focus-visible [part="option"].active { background: ${color(list.active)}; }
    [part="option"][aria-disabled="true"] { cursor: default; opacity: .45; background: none; }
    [part="text"] { display: flex; flex-direction: column; flex: 1; min-width: 0; }
    [part="headline"] { line-height: ${px(d.lineHeight)}; }
    [part="supporting"] { font-size: ${px(d.supportingSize)}; line-height: ${px(d.supportingLineHeight)}; color: ${color(list.supporting)}; }
    /* Check mark of the selected items. The others keep its place free. */
    [part="mark"] { flex: none; width: ${px(d.icon)}; height: ${px(d.icon)}; }
    [part="check"] { display: block; width: 100%; height: 100%; fill: ${color(list.check)}; visibility: hidden; }
    [aria-selected="true"] [part="check"] { visibility: visible; }

    [part="support"] { padding-top: ${px(d.supportGap)}; font-size: ${px(d.supportSize)}; line-height: ${px(d.supportLineHeight)}; color: ${color(c.supporting)}; }
    [part="support"].error { color: ${color(c.error)}; }
    [part="support"].empty { display: none; }
    :host([disabled]) { opacity: .45; }
    :host([disabled]) [part="option"] { pointer-events: none; }
    @media (forced-colors: active) {
      [part="list"] { border: 1px solid CanvasText; }
      [part="list"]:focus-visible [part="option"].active { outline: 2px solid Highlight; outline-offset: -2px; }
      [part="check"] { fill: CanvasText; }
    }
  `];
}

customElements.define('h5-list', H5List);
