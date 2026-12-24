import { css, html } from 'lit';
import design from '../spec/design.compact.json';
import { SnackbarElement } from '../element';
import { snackbarFrame } from '../frame';
import { color, font } from '../../shared/compact';
import '../../button/renderers/compact';
import '../../icon-button/renderers/compact';

const { container, outline, text } = design.variants.message;

export class H5CompactSnackbar extends SnackbarElement {
  protected actionButton() { return html`<h5-compact-button part="action">${this.action}</h5-compact-button>`; }

  protected closeButton() {
    return html`<h5-compact-icon-button part="close" aria-label="Close">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12z"></path></svg>
    </h5-compact-icon-button>`;
  }

  static styles = [snackbarFrame(design.sizes.default), css`
    [part="container"] {
      background: ${color(container)}; color: ${color(text)}; font-family: ${font};
      box-shadow: inset 0 0 0 1px ${color(outline)}, 0 4px 16px rgb(0 0 0 / .16);
    }
  `];
}

customElements.define('h5-compact-snackbar', H5CompactSnackbar);
