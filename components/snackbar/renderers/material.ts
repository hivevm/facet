import { css, html } from 'lit';
import design from '../spec/design.json';
import { SnackbarElement } from '../element';
import { snackbarFrame } from '../frame';
import { color } from '../../shared/material/css';
import '../../button/renderers/material';
import '../../icon-button/renderers/material';

const { container, text, action, icon } = design.variants.action;

export class H5Snackbar extends SnackbarElement {
  protected actionButton() { return html`<h5-button part="action" variant="text" size="s">${this.action}</h5-button>`; }

  protected closeButton() {
    return html`<h5-icon-button part="close" aria-label="Close">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12z"></path></svg>
    </h5-icon-button>`;
  }

  static styles = [snackbarFrame(design.sizes.default), css`
    [part="container"] {
      background: ${color(container)}; color: ${color(text)};
      box-shadow: 0 1px 3px rgb(0 0 0 / .3), 0 4px 8px 3px rgb(0 0 0 / .15);
      font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif);
      /* The buttons use these roles. On the inverse surface they need the inverse colors. */
      --md-sys-color-primary: ${color(action)}; --md-sys-color-secondary: ${color(action)}; --md-sys-color-on-surface-variant: ${color(icon)};
    }
  `];
}

customElements.define('h5-snackbar', H5Snackbar);
