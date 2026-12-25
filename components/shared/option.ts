/** Choice of a component, for example of a select. Without Lit, without DOM: options.ts reads it from the DOM. */
export interface Option { value: string; label: string; group: string; disabled: boolean }
