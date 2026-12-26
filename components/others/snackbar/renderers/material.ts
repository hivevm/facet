import { css, html } from 'lit';
import design from '../spec/design.json';
import { SnackbarElement } from '../element';
import { snackbarFrame } from '../frame';
import { color } from '../../../shared/material/css';
import { icons } from '../../../shared/material/icons';
import '../../../controls/button/renderers/material';
import '../../../controls/icon-button/renderers/material';

const { container, text, action, icon } = design.variants.action;

export class H5Snackbar extends SnackbarElement {
  protected actionButton() { return html`<h5-button part="action" variant="text" size="s">${this.action}</h5-button>`; }

  protected closeButton() {
    return html`<h5-icon-button part="close" aria-label=${this.texts.messages.close}>
      <svg viewBox="0 0 24 24" aria-hidden="true">${icons.close}</svg>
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
