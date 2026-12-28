/**
 * Choice of a component, for example of a select. Without Lit, without DOM: options.ts reads it
 * from the DOM.
 */
export interface Option { value: string; label: string; group: string; disabled: boolean }

/**
 * Values without duplicates, in the order of the options. Values without an option stay at the end.
 */
export function inOrder(options: readonly Option[], values: Iterable<string>): string[] {
  const on = new Set(values), known = options.map((o) => o.value);
  return [...new Set([...known.filter((v) => on.has(v)), ...[...on].filter((v) => !known.includes(v))])];
}

/** The values with one of them added or removed. */
export function toggled(options: readonly Option[], values: readonly string[], value: string): string[] {
  return inOrder(options, values.includes(value) ? values.filter((v) => v !== value) : [...values, value]);
}

/** For comparing texts: without case and accents, so that "e" also finds "É". */
export const fold = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** Indices of the options whose label contains a text, in their order. Empty text: all. */
export function matching(options: readonly Option[], query: string): number[] {
  const text = fold(query.trim());
  return options.flatMap((o, i) => (fold(o.label).includes(text) ? [i] : []));
}
