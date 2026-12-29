/**
 * What is wrong with a value, as a code with its details. The binding turns it into text, see
 * messages.ts. Without Lit, without DOM.
 */
export type Problem =
  /** Set by the application. Shown as it is. */
  | { code: 'custom'; message: string }
  | { code: 'required' }
  /** More characters than allowed. */
  | { code: 'tooLong'; max: number }
  /**
   * The text does not match the pattern of the field. The binding adds what the title of the field
   * says of it.
   */
  | { code: 'pattern' }
  /** The text cannot be read as a value. The binding adds an example of the format. */
  | { code: 'format' }
  /** limit: the earliest or latest allowed value, written for the reader. */
  | { code: 'before'; limit: string }
  | { code: 'after'; limit: string }
  /** The end of a range is before its start. */
  | { code: 'order' }
  /** The text is none of the options, and the field takes options only. */
  | { code: 'notInList' }
  /** limit: the smallest or largest allowed number, written for the reader. */
  | { code: 'tooSmall'; limit: string }
  | { code: 'tooLarge'; limit: string }
  /**
   * The number is not a multiple of the step, counted from the minimum. step: written for the
   * reader.
   */
  | { code: 'step'; step: string }
  /** A file that accept does not allow. name: of the file. */
  | { code: 'fileType'; name: string }
  /** A file larger than allowed. limit: the largest size, written for the reader. */
  | { code: 'fileSize'; name: string; limit: string }
  /** Several files for a field that takes one. */
  | { code: 'oneFile' };

/** The own error of the application, if it set one. */
export const custom = (message: string): Problem | null => (message ? { code: 'custom', message } : null);
