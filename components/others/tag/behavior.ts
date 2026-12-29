/**
 * State. Without Lit, without DOM. A tag only shows something, so it has no actions or reactions.
 */

/**
 * Tones by meaning, not by color: each design takes the colors of its theme
 * (DSGN-tones-by-meaning).
 */
export const TAG_TONES = ['neutral', 'accent', 'success', 'warning', 'error'] as const;
export type TagTone = (typeof TAG_TONES)[number];

export interface TagState {
  /** null: no dot, a plain label. */
  tone: TagTone | null;
  /** A state that is going on, for example running or waiting: the dot pulses. */
  active: boolean;
}

export class TagBehavior {
  state: TagState = { tone: null, active: false };

  /** An unknown tone is none, as an unknown value of a native attribute. */
  configure({ tone, active }: { tone: string | null; active: boolean }) {
    this.state.tone = (TAG_TONES as readonly string[]).includes(tone ?? '') ? tone as TagTone : null;
    this.state.active = active;
  }

  /** The variant of the design: a tone, or plain without one. */
  get variant(): TagTone | 'plain' { return this.state.tone ?? 'plain'; }

  get dot(): boolean { return this.state.tone !== null; }

  /** Only a dot can pulse. */
  get pulsing(): boolean { return this.dot && this.state.active; }
}
