/**
 * Texts of the components: English, and the table of further languages. Without Lit, without DOM:
 * shared/texts.ts picks the language.
 */
import type { DateFields } from './picker';
import type { Problem } from './problem';

/**
 * Every text that a component shows or gives to screen readers. Functions receive the details that
 * the text contains.
 */
export interface Messages {
  /** Errors, see Problem. */
  required: string;
  tooLong: (max: number) => string;
  /** hint: the title of the field, which explains the format. Empty without one. */
  pattern: (hint: string) => string;
  /** example: a value in the expected format, for example 9:30 AM or DD/MM/YYYY. */
  format: (example: string) => string;
  before: (limit: string) => string;
  after: (limit: string) => string;
  /** The end of a range is before its start. */
  order: string;
  notInList: string;
  tooSmall: (limit: string) => string;
  tooLarge: (limit: string) => string;
  step: (step: string) => string;
  fileType: (name: string) => string;
  fileSize: (name: string, limit: string) => string;
  oneFile: string;
  /**
   * Placeholders of day, month and year in the format of a date field. The order and separators
   * come from the locale.
   */
  dateFields: DateFields;

  /** Buttons of several components. */
  clear: string;
  close: string;
  cancel: string;
  ok: string;
  /** Button that removes a chip, with its label. */
  remove: (label: string) => string;
  /** The chosen values of an option field with multiple, as a list, for screen readers. */
  chosen: (labels: string) => string;
  /**
   * The suggestion of an empty text field or area, for screen readers
   * (CMP-text-completions-and-suggestion).
   */
  suggestion: (text: string) => string;
  /** Name of the group of chips of a chip area, the chosen values. */
  chosenValues: string;

  chooseDate: string;
  selectDate: string;
  /** Headline of the date dialog while no day is chosen. */
  selectedDate: string;
  previousMonth: string;
  nextMonth: string;
  previousYear: string;
  nextYear: string;
  month: string;
  year: string;
  /** Button of a date range field that opens the calendar. */
  chooseDates: string;
  /** Names of the two inputs of a date range field. */
  startDate: string;
  endDate: string;

  /** Button of a time field that opens the time picker, and its name. */
  chooseTime: string;
  selectTime: string;
  enterTime: string;
  /** Name of the list of times, if the field has no label. */
  time: string;
  hour: string;
  minute: string;
  /** Group of the buttons for AM and PM. */
  halfOfDay: string;
  useClock: string;
  typeTime: string;

  chooseColor: string;
  /** Name of the color panel, if the field has no label. */
  color: string;
  /**
   * Name of the switch between the color models HSV, RGB, HSL and CMYK, and the values of the
   * models.
   */
  colorModel: string;
  hue: string;
  saturation: string;
  brightness: string;
  red: string;
  green: string;
  blue: string;
  lightness: string;
  cyan: string;
  magenta: string;
  yellow: string;
  black: string;

  /** Handles of a range slider, with its label if it has one. */
  rangeStart: (label: string) => string;
  rangeEnd: (label: string) => string;

  /** Button of a file area that opens the choice of files, with one file or several. */
  chooseFile: string;
  chooseFiles: string;
  /** Beside that button, in the area that takes dropped files. */
  dropFile: string;
  dropFiles: string;
  /** Name of the list of chosen files. */
  chosenFiles: string;

  /**
   * Tonal palettes of the theme editor, by their name in the design. Without a text, the name
   * itself.
   */
  palettes: Record<string, string>;
  /** Supporting text of a palette with an own color, and of one with the color of the theme. */
  ownColor: string;
  themeColor: string;
  /** Button that gives a palette the colors of the theme again, with its name. */
  resetColor: (palette: string) => string;
  resetColors: string;
  /** Field of the source color that the palettes are derived from, with its supporting text. */
  sourceColor: string;
  sourceSupporting: string;
  /**
   * Button that takes colors from an image, the group of these colors, and what reading the image
   * gave.
   */
  fromImage: string;
  imageColors: string;
  imageColorsFound: (count: number) => string;
  imageFailed: string;

  /**
   * Data table: checkbox in the header, shown without rows, pages. rowRange: the rows on the page,
   * already written as numbers.
   */
  selectAll: string;
  noRows: string;
  rowRange: (first: string, last: string, total: string) => string;
  previousPage: string;
  nextPage: string;

  /**
   * Breadcrumbs: the name of the navigation without a label, and the button that shows the folded
   * parts of the path.
   */
  breadcrumbs: string;
  morePath: string;
}

export const en: Messages = {
  required: 'Required field',
  tooLong: (max) => `At most ${max} characters`,
  pattern: (hint) => (hint ? `Match the requested format: ${hint}` : 'Match the requested format'),
  format: (example) => `Format: ${example}`,
  before: (limit) => `Not before ${limit}`,
  after: (limit) => `Not after ${limit}`,
  order: 'The end is before the start',
  notInList: 'Choose one of the options',
  tooSmall: (limit) => `At least ${limit}`,
  tooLarge: (limit) => `At most ${limit}`,
  step: (step) => `In steps of ${step}`,
  fileType: (name) => `${name}: this type of file is not accepted`,
  fileSize: (name, limit) => `${name} is larger than ${limit}`,
  oneFile: 'Choose only one file',
  dateFields: { day: 'DD', month: 'MM', year: 'YYYY' },

  clear: 'Clear',
  close: 'Close',
  cancel: 'Cancel',
  ok: 'OK',
  remove: (label) => `Remove ${label}`,
  chosen: (labels) => `Chosen: ${labels}`,
  suggestion: (text) => `Suggestion: ${text}. Tab takes it.`,
  chosenValues: 'Chosen values',

  chooseDate: 'Choose date',
  selectDate: 'Select date',
  selectedDate: 'Selected date',
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  previousYear: 'Previous year',
  nextYear: 'Next year',
  month: 'Month',
  year: 'Year',
  chooseDates: 'Choose dates',
  startDate: 'Start date',
  endDate: 'End date',

  chooseTime: 'Choose time',
  selectTime: 'Select time',
  enterTime: 'Enter time',
  time: 'Time',
  hour: 'Hour',
  minute: 'Minute',
  halfOfDay: 'Half of the day',
  useClock: 'Use the clock',
  typeTime: 'Type the time',

  chooseColor: 'Choose color',
  color: 'Color',
  colorModel: 'Color model',
  hue: 'Hue',
  saturation: 'Saturation',
  brightness: 'Brightness',
  red: 'Red',
  green: 'Green',
  blue: 'Blue',
  lightness: 'Lightness',
  cyan: 'Cyan',
  magenta: 'Magenta',
  yellow: 'Yellow',
  black: 'Black',

  rangeStart: (label) => (label ? `${label}, minimum` : 'Minimum'),
  rangeEnd: (label) => (label ? `${label}, maximum` : 'Maximum'),

  chooseFile: 'Choose file',
  chooseFiles: 'Choose files',
  dropFile: 'or drop it here',
  dropFiles: 'or drop them here',
  chosenFiles: 'Chosen files',

  palettes: {
    primary: 'Primary', secondary: 'Secondary', tertiary: 'Tertiary', error: 'Error', neutral: 'Neutral', 'neutral-variant': 'Neutral variant',
    accent: 'Accent',
  },
  ownColor: 'Own color',
  themeColor: 'Color of the theme',
  resetColor: (palette) => `Reset ${palette}`,
  resetColors: 'Reset all colors',
  sourceColor: 'Source color',
  sourceSupporting: 'Derives the palettes',
  fromImage: 'From image',
  imageColors: 'Colors of the image',
  imageColorsFound: (count) => (count === 1 ? '1 color found in the image' : `${count} colors found in the image`),
  imageFailed: 'The image could not be read',

  selectAll: 'Select all rows',
  noRows: 'No data',
  rowRange: (first, last, total) => `${first}–${last} of ${total}`,
  previousPage: 'Previous page',
  nextPage: 'Next page',
  breadcrumbs: 'Breadcrumbs',
  morePath: 'Show more of the path',
};

/** Texts per language, in lowercase: de, de-at. */
const tables = new Map<string, Partial<Messages>>();
const merged = new Map<string, Messages>();
const listeners = new Set<() => void>();

/**
 * Adds or changes the texts of a language, for example 'de' or 'de-AT'. Missing texts come from the
 * base language (de for de-AT), then from English. Components on the page show the new texts at
 * once.
 */
export function defineMessages(lang: string, messages: Partial<Messages>) {
  const key = lang.toLowerCase();
  tables.set(key, { ...tables.get(key), ...messages });
  merged.clear();
  for (const listener of listeners) listener();
}

/** All texts of a language, see defineMessages. */
export function messagesFor(lang: string): Messages {
  const key = lang.toLowerCase();
  let messages = merged.get(key);
  if (!messages) merged.set(key, messages = { ...en, ...tables.get('en'), ...tables.get(key.split('-')[0]!), ...tables.get(key) });
  return messages;
}

/** Calls listener after every change of the texts. Returns the function that stops it. */
export function onMessages(listener: () => void): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

/** Text of a problem, empty without one. example: of the format, for the code format. */
export function describe(problem: Problem | null, messages: Messages, example = ''): string {
  switch (problem?.code) {
    case undefined: return '';
    case 'custom': return problem.message;
    case 'required': return messages.required;
    case 'tooLong': return messages.tooLong(problem.max);
    case 'pattern': return messages.pattern(example);
    case 'format': return messages.format(example);
    case 'before': return messages.before(problem.limit);
    case 'after': return messages.after(problem.limit);
    case 'order': return messages.order;
    case 'notInList': return messages.notInList;
    case 'tooSmall': return messages.tooSmall(problem.limit);
    case 'tooLarge': return messages.tooLarge(problem.limit);
    case 'step': return messages.step(problem.step);
    case 'fileType': return messages.fileType(problem.name);
    case 'fileSize': return messages.fileSize(problem.name, problem.limit);
    case 'oneFile': return messages.oneFile;
  }
}
