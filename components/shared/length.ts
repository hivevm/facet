/**
 * Reads a length or a percentage of CSS, or a calculation of them, from a text of the page. What it
 * returns is CSS and nothing else, whatever the text holds. Without Lit, without DOM.
 */

const NUMBER = String.raw`[+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?`;
/** The units of a length, relative to a font, the window or a container, and absolute. */
const UNITS = 'r?em|r?ex|r?cap|r?ch|r?ic|r?lh|[sld]?v(?:w|h|i|b|min|max)|cq(?:w|h|i|b|min|max)|cm|mm|q|in|pt|pc|px|%';
const VALUE = new RegExp(`(${NUMBER})(${UNITS})?(?![\\w.%])`, 'iy');

/** A plain number, or a length as CSS. A calculated one stands in parentheses. */
type Term = number | string;
/** Undefined for a number that CSS cannot write, such as one divided by zero. */
const finite = (number: number) => (Number.isFinite(number) ? number : undefined);
/** A number that stands for a length means pixels. */
const px = (term: Term) => (typeof term === 'number' ? `${term}px` : term);

/**
 * The length as CSS: a number, which means pixels, a length, a percentage, or a calculation of them
 * with + - * / and parentheses, such as `10%+5px`. The word calc before a parenthesis may be there
 * or not. Undefined for what is none, also where CSS does not allow it, as in `2px*3px`.
 */
export function cssLength(text: string): string | undefined {
  let at = 0;
  /** Takes the pattern, which is sticky, after any spaces. */
  const take = (pattern: RegExp) => {
    while (/\s/.test(text[at] ?? '')) at++;
    pattern.lastIndex = at;
    const match = pattern.exec(text);
    if (match) at = pattern.lastIndex;
    return match;
  };

  function factor(): Term | undefined {
    if (take(/(?:calc)?\(/iy)) {
      const term = sum();
      return take(/\)/y) ? term : undefined;
    }
    const [, number, unit] = take(VALUE) ?? [];
    return number === undefined ? undefined : unit ? `${number}${unit}` : finite(Number(number));
  }

  function product(): Term | undefined {
    let left = factor();
    for (let sign; left !== undefined && (sign = take(/[*/]/y)?.[0]);) {
      const right = factor();
      if (right === undefined) return undefined;
      // A length is multiplied or divided by a number, and nothing by a length or by zero.
      if (sign === '/' && !(typeof right === 'number' && right !== 0)) return undefined;
      if (typeof left === 'string' && typeof right === 'string') return undefined;
      if (typeof left === 'number' && typeof right === 'number') left = finite(sign === '*' ? left * right : left / right);
      else left = `(${left} ${sign} ${right})`;
    }
    return left;
  }

  function sum(): Term | undefined {
    let left = product();
    for (let sign; left !== undefined && (sign = take(/[+-]/y)?.[0]);) {
      const right = product();
      if (right === undefined) return undefined;
      if (typeof left === 'number' && typeof right === 'number') left = finite(sign === '+' ? left + right : left - right);
      else left = `(${px(left)} ${sign} ${px(right)})`;
    }
    return left;
  }

  const term = sum();
  if (term === undefined || text.slice(at).trim()) return undefined;
  return typeof term === 'string' && term.startsWith('(') ? `calc${term}` : px(term);
}

/** The same for a size or a gap: undefined also without a text, and for a negative value. */
export function positive(text: string | null | undefined): string | undefined {
  const css = cssLength(text ?? '');
  return css?.startsWith('-') ? undefined : css;
}
