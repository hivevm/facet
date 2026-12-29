/**
 * State. Without Lit, without DOM. A badge only shows something, so it has no actions or reactions.
 */
export interface BadgeState {
  /** null: no badge. Empty: a dot. */
  value: string | null;
  max: number;
}

export class BadgeBehavior {
  state: BadgeState = { value: null, max: 999 };

  configure(patch: Partial<BadgeState>) { Object.assign(this.state, patch); }

  get size(): 'none' | 'small' | 'large' {
    const { value } = this.state;
    return value === null ? 'none' : value === '' ? 'small' : 'large';
  }

  /** What the badge shows. A number above the maximum is shortened, for example to 999+. */
  get text(): string {
    const { value, max } = this.state;
    return value && Number(value) > max ? `${max}+` : value ?? '';
  }
}
