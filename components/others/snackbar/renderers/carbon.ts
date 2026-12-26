import { css, html } from 'lit';
import design from '../spec/design.carbon.json';
import { SnackbarElement } from '../element';
import { snackbarFrame } from '../frame';
import { color, font } from '../../../shared/carbon/css';
import { icons } from '../../../shared/carbon/icons';
import '../../../actions/button/renderers/carbon';
import '../../../actions/icon-button/renderers/carbon';

const { container, outline, text } = design.variants.message;

export class H5Snackbar extends SnackbarElement {
  protected actionButton() { return html`<h5-button part="action" variant="text">${this.action}</h5-button>`; }

  protected closeButton() {
    return html`<h5-icon-button part="close" aria-label=${this.texts.messages.close}>
      <svg viewBox="0 0 24 24" aria-hidden="true">${icons.close}</svg>
    </h5-icon-button>`;
  }

  static styles = [snackbarFrame(design.sizes.default), css`
    [part="container"] {
      background: ${color(container)}; color: ${color(text)}; font-family: ${font};
      /* The toast of Carbon: a bar in the accent color at the start. */
      box-shadow: inset 3px 0 0 ${color(outline)}, 0 2px 6px rgb(0 0 0 / .2); letter-spacing: .16px;
    }
    /* Buttons of the inverse background. */
    [part="action"]::part(button) { color: ${color(text)}; border-color: ${color(text)}; }
    [part="action"]::part(button):hover { color: ${color(text)}; }
    [part="close"]::part(container) { color: ${color(text)}; }
  `];
}

customElements.define('h5-snackbar', H5Snackbar);
