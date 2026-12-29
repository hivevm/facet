/**
 * Texts of a component in the language of its page, see messages.ts. Updates the component when the
 * texts change.
 */
import type { ReactiveController, ReactiveControllerHost } from 'lit';
import { describe, messagesFor, onMessages, type Messages } from './messages';
import type { Problem } from './problem';

export class Texts implements ReactiveController {
  private stop?: () => void;

  constructor(private host: ReactiveControllerHost & HTMLElement) { host.addController(this); }

  hostConnected() { this.stop = onMessages(() => this.host.requestUpdate()); }
  hostDisconnected() { this.stop?.(); }

  /**
   * lang of the component or of the closest element around it, also outside of a shadow root.
   * Otherwise the language of the browser.
   */
  get lang(): string {
    for (let node: Node | null = this.host; node; node = node instanceof ShadowRoot ? node.host : node.parentNode) {
      if (node instanceof HTMLElement && node.lang) return node.lang;
    }
    return navigator.language;
  }

  get messages(): Messages { return messagesFor(this.lang); }

  /** Text of a problem. example: of the format, for the code format. */
  problem(problem: Problem | null, example?: string): string { return describe(problem, this.messages, example); }
}
