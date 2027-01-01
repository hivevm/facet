/**
 * State, actions and reactions. Without Lit, without DOM. Opening, moving and searching:
 * shared/list.ts, for the menu and each open submenu. See spec/behavior.json,
 * CMP-menu-items-and-submenus, CMP-menu-items-and-submenus, CMP-menu-items-and-submenus and
 * CMP-menu-items-and-submenus.
 */
import { ListBehavior, type ListState } from '../../shared/list';
import type { Option } from '../../shared/option';

/**
 * single: one item of the group is checked (menuitemradio), multiple: any (menuitemcheckbox).
 * Empty: not checkable.
 */
export type Check = '' | 'single' | 'multiple';

export interface MenuItem extends Option {
  /** Second, muted line. */
  supporting: string;
  /** A short text at the end of the line (CMP-menu-items-and-submenus). Empty: none. */
  end: string;
  /**
   * One character whose key chooses the item while its list is open (CMP-menu-items-and-submenus).
   */
  shortcut: string;
  /**
   * Who it is across changes of the items, so that the keyboard stays on it
   * (CMP-menu-items-and-submenus).
   */
  key: string;
  /**
   * A line of text or a separator, no item (CMP-menu-items-and-submenus): disabled, so that the
   * keyboard, the search and the pointer pass over it. Not set: an item.
   */
  kind?: 'line' | 'separator';
  /**
   * A meaning, never a color (DSGN-tones-by-meaning): error for an action that destroys. Colors its
   * label and icon. Not set: none.
   */
  tone?: 'error';
  check: Check;
  /** Set by the page. The menu keeps no value: it reports the choice, the page checks the item. */
  checked: boolean;
  /**
   * Choosing it leaves the menu open, so that several items of its group can be checked in a row.
   */
  keepOpen: boolean;
  /** The items of its submenu. null: an item that is chosen. */
  items: MenuItem[] | null;
}

/** The index of the item of a key, or -1. */
const indexOf = (items: MenuItem[], key: string | undefined) => (key === undefined ? -1 : items.findIndex((o) => o.key === key));

/** The index of the first item whose shortcut is a character, letters in either case, or -1. */
export function shortcutOf(items: MenuItem[], char: string): number {
  const wanted = char.toLowerCase();
  return items.findIndex((o) => o.shortcut !== '' && o.shortcut.toLowerCase() === wanted);
}

/** An open submenu: its items and the active one. Without Lit, without DOM. */
export interface Submenu { options: MenuItem[]; active: number }

export interface MenuState extends ListState {
  options: MenuItem[];
  /**
   * The open submenus, from the outermost to the one that has the keyboard. Each belongs to the
   * active item of the level before it. The innermost one has no active item (-1) when the pointer
   * opened it: then the keyboard stays on its item (CMP-menu-items-and-submenus).
   */
  submenus: Submenu[];
}

type Point = { x: number; y: number };

/**
 * Whether a point is in the triangle from where the pointer left an item to the near edge of its
 * open submenu, a and b its ends: a pointer on its way to the submenu, that may cross other items
 * of the level (CMP-menu-items-and-submenus).
 */
export function towards(point: Point, from: Point, a: Point, b: Point): boolean {
  const side = (p: Point, q: Point, r: Point) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
  const d1 = side(from, a, point), d2 = side(a, b, point), d3 = side(b, from, point);
  return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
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
  /**
   * Keeps the active item selectable after a change of the items. A submenu that the pointer opened
   * keeps none.
   */
  settleLevel() { if (this.state.active >= 0 && !this.enabled.includes(this.state.active)) this.state.active = this.first; }
}

export class MenuBehavior extends ListBehavior<MenuState> {
  state: MenuState = { options: [], open: false, active: -1, disabled: false, submenus: [] };
  private levels: Level[] = [];

  constructor(private notify: (reaction?: Reaction, value?: string) => void = () => {}) { super(); }

  configure(patch: Partial<Pick<MenuState, 'options' | 'disabled'>>) {
    // The keys of the active items, from the menu inward, so that the keyboard stays on them.
    const keys = [this.state.options[this.state.active]?.key, ...this.levels.map((l) => l.state.options[l.state.active]?.key)];
    Object.assign(this.state, patch);
    // Its item gone: the first item has the keyboard (CMP-menu-items-and-submenus §23).
    if (patch.options && keys[0] !== undefined) this.state.active = indexOf(patch.options, keys[0]);
    this.settle();
    // The open submenus follow the new items as long as their items still have one, for example
    // after the page checked an item.
    let items = this.state.options, active = this.state.active;
    const kept: Level[] = [];
    for (const level of this.levels) {
      const sub = this.state.open ? items[active]?.items : null;
      if (!sub || !sub.some((o) => !o.disabled)) break;
      level.state.options = sub;
      const key = keys[kept.length + 1];
      if (key !== undefined) level.state.active = Math.max(indexOf(sub, key), 0);
      level.settleLevel();
      kept.push(level);
      items = sub;
      active = level.state.active;
    }
    this.levels = kept;
    this.update({});
  }

  /**
   * Whether the innermost submenu was opened by the pointer: it is shown, the keyboard stays on its
   * item.
   */
  private get shown() { return this.levels.at(-1)?.state.active === -1; }

  /** The levels that have an active item: the menu is level 0. */
  private get depth() { return this.levels.length - (this.shown ? 1 : 0); }

  /**
   * The list that has the keyboard: the innermost open submenu with an active item, or the menu.
   */
  private get current(): ListBehavior<ListState> { return this.depth ? this.levels[this.depth - 1]! : this; }

  /** The item that has the keyboard. */
  get focused(): MenuItem | undefined {
    const { options, active } = this.current.state as MenuState;
    return options[active];
  }

  /**
   * Opens also with lines of text alone, such as "Reading…" (CMP-menu-items-and-submenus): then no
   * item has the keyboard.
   */
  open() {
    if (this.state.disabled || this.state.open || !this.shows) return;
    this.update({ open: true, active: this.start });
  }

  /** Whether there is something to show: an item that can be chosen, or a line. */
  private get shows() { return this.enabled.length > 0 || this.state.options.some((o) => o.kind === 'line'); }

  /** After a change of the items: closes a menu with nothing to show, keeps the active item. */
  protected settle() {
    if (this.state.disabled || !this.shows) this.close();
    else if (this.state.open && !this.enabled.includes(this.state.active)) this.update({ active: this.start });
  }

  close() {
    const had = this.levels.length > 0;
    this.levels = [];
    if (this.state.open) super.close();
    else if (had) this.update({});
  }

  /** The keyboard moves on in its list: a submenu that the pointer opened closes first. */
  private leaveShown() { if (this.shown) this.levels.pop(); }

  move(steps: number) {
    if (!this.state.open) return;
    this.leaveShown();
    if (this.current === this) super.move(steps);
    else this.current.move(steps);
  }

  search(char: string, now = Date.now()) {
    this.leaveShown();
    if (this.levels.length) this.current.search(char, now);
    else super.search(char, now);
  }

  /**
   * The key of a character chooses the item whose shortcut it is, in the list that has the keyboard
   * (CMP-menu-items-and-submenus). That of a disabled item does nothing, as choose does with it.
   * false: no item has it, the key searches.
   */
  shortcut(char: string): boolean {
    if (!this.state.open) return false;
    this.leaveShown();
    const depth = this.depth, items = this.current.state.options as MenuItem[], at = shortcutOf(items, char);
    if (at < 0) return false;
    this.choose(at, depth);
    return true;
  }

  searching(now = Date.now()): boolean { return this.current === this ? super.searching(now) : this.current.searching(now); }

  /**
   * Opens the submenu of the active item, at its first selectable item. depth: the level of the
   * item, 0 for the menu itself.
   */
  expand(depth = this.depth) {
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
   * Makes an item active, for example under the pointer, at its level, and closes the submenus
   * below that level. depth: 0 for the menu itself, 1 for the first submenu, …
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
   * The pointer is on an item (CMP-menu-items-and-submenus): it becomes active, as with the arrow
   * keys. Submenus below its level close, but that of the item itself stays open, shown, when the
   * pointer comes back to it from there.
   */
  point(depth: number, index: number) {
    if (!this.state.open || depth > this.levels.length) return;
    const level = depth ? this.levels[depth - 1]! : this;
    if (level.state.active === index && this.levels.length > depth) {
      if (this.depth === depth) return;
      this.levels.length = depth + 1;
      this.levels[depth]!.state.active = -1;
      this.update({});
      return;
    }
    this.focus(depth, index);
  }

  /**
   * Shows the submenu of the active item of a level, after the pointer rested on it: the keyboard
   * stays on the item, a click, Enter, Space or the arrow moves it into the submenu
   * (CMP-menu-items-and-submenus). Nothing when it is open already.
   */
  peek(depth: number) {
    if (!this.state.open || depth !== this.depth || this.levels.length > depth) return;
    const item = this.focused;
    if (!item?.items || item.disabled) return;
    const level = new Level(item.items, -1, () => this.update({}));
    if (level.first < 0) return;
    this.levels.push(level);
    this.update({});
  }

  /**
   * Chooses an item, by default the active one of the list that has the keyboard. An item with a
   * submenu opens it. Others close the menu, unless their group keeps it open, then report their
   * value.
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
