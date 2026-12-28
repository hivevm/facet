/**
 * State, actions and reactions. Without Lit, without DOM. Opening, moving and searching: shared/list.ts, for the menu and each open submenu.
 * See spec/behavior.json and ADR 020.
 */
import { ListBehavior, type ListState } from '../../shared/list';
import type { Option } from '../../shared/option';

/** single: one item of the group is checked (menuitemradio), multiple: any (menuitemcheckbox). Empty: not checkable. */
export type Check = '' | 'single' | 'multiple';

export interface MenuItem extends Option {
  /** Second, muted line. */
  supporting: string;
  check: Check;
  /** Set by the page. The menu keeps no value: it reports the choice, the page checks the item. */
  checked: boolean;
  /** Choosing it leaves the menu open, so that several items of its group can be checked in a row. */
  keepOpen: boolean;
  /** The items of its submenu. null: an item that is chosen. */
  items: MenuItem[] | null;
}

/** An open submenu: its items and the active one. Without Lit, without DOM. */
export interface Submenu { options: MenuItem[]; active: number }

export interface MenuState extends ListState {
  options: MenuItem[];
  /** The open submenus, from the outermost to the one that has the keyboard. Each belongs to the active item of the level before it. */
  submenus: Submenu[];
}
export type Reaction = 'action';

/** One open submenu, with moving and searching of the list. */
interface LevelState extends ListState { options: MenuItem[] }

class Level extends ListBehavior<LevelState> {
  state: LevelState;
  constructor(options: MenuItem[], active: number, private changed: () => void) {
    super();
    this.state = { options, open: true, active, disabled: false };
  }
  protected update(patch: Partial<ListState>) { Object.assign(this.state, patch); this.changed(); }
  get first() { return this.enabled[0] ?? -1; }
  /** Keeps the active item selectable after a change of the items. */
  settleLevel() { if (!this.enabled.includes(this.state.active)) this.state.active = this.first; }
}

export class MenuBehavior extends ListBehavior<MenuState> {
  state: MenuState = { options: [], open: false, active: -1, disabled: false, submenus: [] };
  private levels: Level[] = [];

  constructor(private notify: (reaction?: Reaction, value?: string) => void = () => {}) { super(); }

  configure(patch: Partial<Pick<MenuState, 'options' | 'disabled'>>) {
    Object.assign(this.state, patch);
    this.settle();
    // The open submenus follow the new items as long as their items still have one, for example after the page checked an item.
    let items = this.state.options, active = this.state.active;
    const kept: Level[] = [];
    for (const level of this.levels) {
      const sub = this.state.open ? items[active]?.items : null;
      if (!sub || !sub.some((o) => !o.disabled)) break;
      level.state.options = sub;
      level.settleLevel();
      kept.push(level);
      items = sub;
      active = level.state.active;
    }
    this.levels = kept;
    this.update({});
  }

  /** The list that has the keyboard: the innermost open submenu, or the menu. */
  private get current(): ListBehavior<ListState> { return this.levels.at(-1) ?? this; }

  /** The item that has the keyboard. */
  get focused(): MenuItem | undefined {
    const { options, active } = this.levels.at(-1)?.state ?? this.state;
    return options[active];
  }

  close() {
    const had = this.levels.length > 0;
    this.levels = [];
    if (this.state.open) super.close();
    else if (had) this.update({});
  }

  move(steps: number) { if (this.state.open) this.current === this ? super.move(steps) : this.current.move(steps); }

  search(char: string, now = Date.now()) {
    if (this.levels.length) this.current.search(char, now);
    else super.search(char, now);
  }

  searching(now = Date.now()) { return this.levels.length ? this.current.searching(now) : super.searching(now); }

  /** Opens the submenu of the active item, at its first selectable item. depth: the level of the item, 0 for the menu itself. */
  expand(depth = this.levels.length) {
    if (!this.state.open || depth > this.levels.length) return;
    this.levels.length = depth;
    const item = this.focused;
    if (!item?.items || item.disabled) { this.update({}); return; }
    const level = new Level(item.items, -1, () => this.update({}));
    if (level.first < 0) { this.update({}); return; }
    level.state.active = level.first;
    this.levels.push(level);
    this.update({});
  }

  /** Closes the innermost submenu, the keyboard returns to its item. false: there was none. */
  collapse(): boolean {
    if (!this.levels.pop()) return false;
    this.update({});
    return true;
  }

  /**
   * Makes an item active, for example under the pointer, at its level, and closes the submenus below that level.
   * depth: 0 for the menu itself, 1 for the first submenu, …
   */
  focus(depth: number, index: number) {
    if (!this.state.open || depth > this.levels.length) return;
    const level = depth ? this.levels[depth - 1]! : this;
    const item = level.state.options[index];
    if (!item || item.disabled) return;
    this.levels.length = depth;
    level.state.active = index;
    this.update({});
  }

  /**
   * Chooses an item, by default the active one of the list that has the keyboard. An item with a submenu opens it.
   * Others close the menu, unless their group keeps it open, then report their value.
   */
  choose(index?: number, depth = this.levels.length) {
    if (!this.state.open) return;
    if (index !== undefined) {
      const level = depth ? this.levels[depth - 1] : this;
      if (!level?.state.options[index] || level.state.options[index]!.disabled) return;
      this.focus(depth, index);
    } else if (depth !== this.levels.length) return;
    const item = this.focused;
    if (!item || item.disabled) return;
    if (item.items) { this.expand(); return; }
    if (!item.keepOpen) this.close();
    this.notify('action', item.value);
  }

  protected update(patch: Partial<ListState>) {
    Object.assign(this.state, patch);
    this.state.submenus = this.levels.map((l) => ({ options: l.state.options, active: l.state.active }));
    this.notify();
  }
}
