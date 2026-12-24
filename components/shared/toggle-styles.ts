import { css, unsafeCSS } from 'lit';

/** Touch target and state layer, centered on their parent. Material look of checkbox and switch. */
export const toggleStyles = (stateLayer: number, touchTarget: number) => css`
  :host { position: relative; display: inline-flex; flex: none; vertical-align: middle; cursor: pointer; outline: none;
    -webkit-tap-highlight-color: transparent; }
  :host([disabled]) { cursor: default; }
  [part="target"], [part="state"] { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); }
  [part="target"] { min-width: 100%; width: ${unsafeCSS(touchTarget)}px; height: ${unsafeCSS(touchTarget)}px; }
  [part="state"] {
    width: ${unsafeCSS(stateLayer)}px; height: ${unsafeCSS(stateLayer)}px; border-radius: 50%; pointer-events: none;
    background: var(--md-sys-color-on-surface); opacity: 0;
  }
  .on [part="state"] { background: var(--md-sys-color-primary); }
  :host(:hover) [part="state"] { opacity: .08; }
  :host(:focus-visible) [part="state"], :host(:active) [part="state"] { opacity: .1; }
  :host([disabled]) [part="state"] { opacity: 0; }
`;
