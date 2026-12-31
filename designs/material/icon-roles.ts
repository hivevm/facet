import { icons } from './icons';

/**
 * The icons that several entries of this design draw for the same role, mapped once. An entry
 * picks the roles it draws, `icons: { ...iconRoles('expand', 'collapse') }`, and names the others
 * itself.
 */
const roles = {
  /** The button that empties a field or an area. */
  clear: icons.cancel,
  /** The mark of a chosen option, node, item or segment. */
  check: icons.check,
  /** The button that removes a chosen value. */
  remove: icons.close,
  /** The button that opens a list of options. */
  expand: icons.arrowDown,
  /** The button that closes it. */
  collapse: icons.arrowUp,
  /** A chosen file. */
  file: icons.file,
};

/** The icons of the given roles. */
export const iconRoles = <K extends keyof typeof roles>(...names: K[]): Pick<typeof roles, K> =>
  Object.fromEntries(names.map((name) => [name, roles[name]])) as Pick<typeof roles, K>;
