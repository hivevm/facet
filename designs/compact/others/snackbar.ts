import { css, html } from 'lit';
import design from './snackbar.json';
import { SnackbarElement } from '../../../components/others/snackbar/element';
import { snackbarFrame } from '../../../components/others/snackbar/frame';
import { color, font } from '../css';
import { icons } from '../icons';
import '../plugin';

const { container, outline, text } = design.variants.message;

export class H5Snackbar extends SnackbarElement {
  protected actionButton() { return html`<h5-button part="action">${this.action}</h5-button>`; }

  protected closeButton() {
    return html`<h5-icon-button part="close" aria-label=${this.texts.messages.close}>
      <svg viewBox="0 0 24 24" aria-hidden="true">${icons.close}</svg>
    </h5-icon-button>`;
  }

  static styles = [snackbarFrame(design.sizes.default), css`
    [part="container"] {
      background: ${color(container)}; color: ${color(text)}; font-family: ${font};
      box-shadow: inset 0 0 0 1px ${color(outline)}, 0 4px 16px rgb(0 0 0 / .16);
    }
  `];
}

customElements.define('h5-snackbar', H5Snackbar);
