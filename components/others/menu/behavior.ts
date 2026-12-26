/** State, actions and reactions. Without Lit, without DOM. Opening, moving and searching: shared/list.ts. */
import { ListBehavior, type ListState } from '../../shared/list';

export type MenuState = ListState;
export type Reaction = 'action';

export class MenuBehavior extends ListBehavior<MenuState> {
  state: MenuState = { options: [], open: false, active: -1, disabled: false };

  constructor(private notify: (reaction?: Reaction, value?: string) => void = () => {}) { super(); }

  configure(patch: Partial<Pick<MenuState, 'options' | 'disabled'>>) {
    this.update(patch);
    this.settle();
  }

  /** Chooses an item: closes the menu, then reports it. Without an index: the active item. */
  choose(index = this.state.active) {
    const item = this.state.options[index];
    if (!this.state.open || !item || item.disabled) return;
    this.close();
    this.notify('action', item.value);
  }

  protected update(patch: Partial<MenuState>) {
    Object.assign(this.state, patch);
    this.notify();
  }
}
