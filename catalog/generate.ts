/** Generates the catalog pages. Structure modeled after https://material-web.dev */
import { rm } from 'node:fs/promises';
import buttonDesign from '../designs/material/controls/button.json';
import buttonCompact from '../designs/compact/controls/button.json';
import buttonBehavior from '../components/controls/button/spec/behavior.json';
import fieldDesign from '../designs/material/controls/field-text.json';
import fieldCompact from '../designs/compact/controls/field-text.json';
import fieldBehavior from '../components/controls/field-text/spec/behavior.json';
import checkboxDesign from '../designs/material/controls/checkbox.json';
import checkboxCompact from '../designs/compact/controls/checkbox.json';
import checkboxBehavior from '../components/controls/checkbox/spec/behavior.json';
import switchDesign from '../designs/material/controls/switch.json';
import switchCompact from '../designs/compact/controls/switch.json';
import switchBehavior from '../components/controls/switch/spec/behavior.json';
import selectDesign from '../designs/material/controls/select.json';
import selectCompact from '../designs/compact/controls/select.json';
import selectBehavior from '../components/controls/select/spec/behavior.json';
import iconDesign from '../designs/material/controls/icon-button.json';
import iconCompact from '../designs/compact/controls/icon-button.json';
import iconBehavior from '../components/controls/icon-button/spec/behavior.json';
import segmentedDesign from '../designs/material/controls/segmented-button.json';
import segmentedCompact from '../designs/compact/controls/segmented-button.json';
import segmentedBehavior from '../components/controls/segmented-button/spec/behavior.json';
import colorDesign from '../designs/material/controls/field-color.json';
import colorCompact from '../designs/compact/controls/field-color.json';
import colorBehavior from '../components/controls/field-color/spec/behavior.json';
import calendarDesign from '../designs/material/pickers/calendar.json';
import calendarCompact from '../designs/compact/pickers/calendar.json';
import calendarBehavior from '../components/shared/pickers/calendar/spec/behavior.json';
import dateRangePickerDesign from '../designs/material/pickers/date-range.json';
import dateRangePickerCompact from '../designs/compact/pickers/date-range.json';
import dateRangePickerBehavior from '../components/shared/pickers/date-range/spec/behavior.json';
import timePickerDesign from '../designs/material/pickers/time-picker.json';
import timePickerCompact from '../designs/compact/pickers/time-picker.json';
import timePickerBehavior from '../components/shared/pickers/time-picker/spec/behavior.json';
import colorPickerDesign from '../designs/material/pickers/color-picker.json';
import colorPickerCompact from '../designs/compact/pickers/color-picker.json';
import colorPickerBehavior from '../components/shared/pickers/color-picker/spec/behavior.json';
import optionListDesign from '../designs/material/pickers/option-list.json';
import optionListCompact from '../designs/compact/pickers/option-list.json';
import optionListBehavior from '../components/shared/pickers/option-list/spec/behavior.json';
import snackbarDesign from '../designs/material/widgets/snackbar.json';
import snackbarCompact from '../designs/compact/widgets/snackbar.json';
import snackbarBehavior from '../components/widgets/snackbar/spec/behavior.json';
import dialogDesign from '../designs/material/containers/dialog.json';
import dialogCompact from '../designs/compact/containers/dialog.json';
import dialogBehavior from '../components/containers/dialog/spec/behavior.json';
import menuDesign from '../designs/material/widgets/menu.json';
import menuCompact from '../designs/compact/widgets/menu.json';
import menuBehavior from '../components/widgets/menu/spec/behavior.json';
import radioDesign from '../designs/material/controls/area-radio.json';
import radioCompact from '../designs/compact/controls/area-radio.json';
import radioBehavior from '../components/controls/area-radio/spec/behavior.json';
import areaDesign from '../designs/material/controls/area-text.json';
import areaCompact from '../designs/compact/controls/area-text.json';
import areaBehavior from '../components/controls/area-text/spec/behavior.json';
import tabsDesign from '../designs/material/containers/tabs.json';
import tabsCompact from '../designs/compact/containers/tabs.json';
import tabsBehavior from '../components/containers/tabs/spec/behavior.json';
import breadcrumbsDesign from '../designs/material/widgets/breadcrumbs.json';
import breadcrumbsCompact from '../designs/compact/widgets/breadcrumbs.json';
import breadcrumbsBehavior from '../components/widgets/breadcrumbs/spec/behavior.json';
import entryListDesign from '../designs/material/widgets/entry-list.json';
import entryListCompact from '../designs/compact/widgets/entry-list.json';
import entryListBehavior from '../components/widgets/entry-list/spec/behavior.json';
import tooltipDesign from '../designs/material/widgets/tooltip.json';
import tooltipCompact from '../designs/compact/widgets/tooltip.json';
import tooltipBehavior from '../components/widgets/tooltip/spec/behavior.json';
import progressDesign from '../designs/material/controls/progress.json';
import progressCompact from '../designs/compact/controls/progress.json';
import progressBehavior from '../components/controls/progress/spec/behavior.json';
import badgeDesign from '../designs/material/controls/badge.json';
import badgeCompact from '../designs/compact/controls/badge.json';
import badgeBehavior from '../components/controls/badge/spec/behavior.json';
import tagDesign from '../designs/material/controls/tag.json';
import tagCompact from '../designs/compact/controls/tag.json';
import tagBehavior from '../components/controls/tag/spec/behavior.json';
import { TAG_TONES } from '../components/controls/tag/behavior';
import sliderDesign from '../designs/material/controls/slider.json';
import sliderCompact from '../designs/compact/controls/slider.json';
import sliderBehavior from '../components/controls/slider/spec/behavior.json';
import rangeSliderDesign from '../designs/material/controls/range-slider.json';
import rangeSliderCompact from '../designs/compact/controls/range-slider.json';
import rangeSliderBehavior from '../components/controls/range-slider/spec/behavior.json';
import chipDesign from '../designs/material/controls/chip.json';
import chipCompact from '../designs/compact/controls/chip.json';
import chipBehavior from '../components/controls/chip/spec/behavior.json';
import dateDesign from '../designs/material/controls/field-date.json';
import dateCompact from '../designs/compact/controls/field-date.json';
import dateBehavior from '../components/controls/field-date/spec/behavior.json';
import dateRangeDesign from '../designs/material/controls/field-date-range.json';
import dateRangeCompact from '../designs/compact/controls/field-date-range.json';
import dateRangeBehavior from '../components/controls/field-date-range/spec/behavior.json';
import timeDesign from '../designs/material/controls/field-time.json';
import timeCompact from '../designs/compact/controls/field-time.json';
import timeBehavior from '../components/controls/field-time/spec/behavior.json';
import fieldOptionDesign from '../designs/material/controls/field-option.json';
import fieldOptionCompact from '../designs/compact/controls/field-option.json';
import fieldOptionBehavior from '../components/controls/field-option/spec/behavior.json';
import numberDesign from '../designs/material/controls/field-number.json';
import numberCompact from '../designs/compact/controls/field-number.json';
import numberBehavior from '../components/controls/field-number/spec/behavior.json';
import areaCheckboxDesign from '../designs/material/controls/area-checkbox.json';
import areaCheckboxCompact from '../designs/compact/controls/area-checkbox.json';
import areaCheckboxBehavior from '../components/controls/area-checkbox/spec/behavior.json';
import areaChipDesign from '../designs/material/controls/area-chip.json';
import areaChipCompact from '../designs/compact/controls/area-chip.json';
import areaChipBehavior from '../components/controls/area-chip/spec/behavior.json';
import fieldFileDesign from '../designs/material/controls/field-file.json';
import fieldFileCompact from '../designs/compact/controls/field-file.json';
import fieldFileBehavior from '../components/controls/field-file/spec/behavior.json';
import fileDesign from '../designs/material/controls/area-file.json';
import fileCompact from '../designs/compact/controls/area-file.json';
import fileBehavior from '../components/controls/area-file/spec/behavior.json';
import listDesign from '../designs/material/views/list.json';
import listCompact from '../designs/compact/views/list.json';
import listBehavior from '../components/views/list/spec/behavior.json';
import treeDesign from '../designs/material/views/tree.json';
import treeCompact from '../designs/compact/views/tree.json';
import treeBehavior from '../components/views/tree/spec/behavior.json';
import tableDesign from '../designs/material/views/data-table.json';
import tableCompact from '../designs/compact/views/data-table.json';
import tableBehavior from '../components/views/data-table/spec/behavior.json';
import themeEditorDesign from '../designs/material/widgets/theme-editor.json';
import themeEditorCompact from '../designs/compact/widgets/theme-editor.json';
import themeEditorBehavior from '../components/widgets/theme-editor/spec/behavior.json';
import carbonButton from '../designs/carbon/controls/button.json';
import carbonIconButton from '../designs/carbon/controls/icon-button.json';
import carbonDialog from '../designs/carbon/containers/dialog.json';
import carbonChip from '../designs/carbon/controls/chip.json';
import carbonMenu from '../designs/carbon/widgets/menu.json';
import carbonSnackbar from '../designs/carbon/widgets/snackbar.json';
import carbonTooltip from '../designs/carbon/widgets/tooltip.json';
import carbonAreaCheckbox from '../designs/carbon/controls/area-checkbox.json';
import carbonAreaChip from '../designs/carbon/controls/area-chip.json';
import carbonAreaFile from '../designs/carbon/controls/area-file.json';
import carbonAreaRadio from '../designs/carbon/controls/area-radio.json';
import carbonAreaText from '../designs/carbon/controls/area-text.json';
import carbonCheckbox from '../designs/carbon/controls/checkbox.json';
import carbonFieldColor from '../designs/carbon/controls/field-color.json';
import carbonFieldDateRange from '../designs/carbon/controls/field-date-range.json';
import carbonFieldDate from '../designs/carbon/controls/field-date.json';
import carbonFieldFile from '../designs/carbon/controls/field-file.json';
import carbonFieldNumber from '../designs/carbon/controls/field-number.json';
import carbonFieldOption from '../designs/carbon/controls/field-option.json';
import carbonFieldText from '../designs/carbon/controls/field-text.json';
import carbonFieldTime from '../designs/carbon/controls/field-time.json';
import carbonSegmentedButton from '../designs/carbon/controls/segmented-button.json';
import carbonSelect from '../designs/carbon/controls/select.json';
import carbonSwitch from '../designs/carbon/controls/switch.json';
import carbonCalendarPicker from '../designs/carbon/pickers/calendar.json';
import carbonColorPickerPicker from '../designs/carbon/pickers/color-picker.json';
import carbonDateRangePicker from '../designs/carbon/pickers/date-range.json';
import carbonOptionListPicker from '../designs/carbon/pickers/option-list.json';
import carbonTimePickerPicker from '../designs/carbon/pickers/time-picker.json';
import carbonBadge from '../designs/carbon/controls/badge.json';
import carbonTag from '../designs/carbon/controls/tag.json';
import carbonDataTable from '../designs/carbon/views/data-table.json';
import carbonList from '../designs/carbon/views/list.json';
import carbonProgress from '../designs/carbon/controls/progress.json';
import carbonRangeSlider from '../designs/carbon/controls/range-slider.json';
import carbonSlider from '../designs/carbon/controls/slider.json';
import carbonTabs from '../designs/carbon/containers/tabs.json';
import carbonBreadcrumbs from '../designs/carbon/widgets/breadcrumbs.json';
import carbonEntryList from '../designs/carbon/widgets/entry-list.json';
import layoutAnchorBehavior from '../components/layouts/layout-anchor/spec/behavior.json';
import layoutColumnBehavior from '../components/layouts/layout-column/spec/behavior.json';
import generalFieldBehavior from '../components/controls/field/spec/behavior.json';
import { TYPES } from '../components/controls/field/behavior';
import rowBehavior from '../components/layouts/row/spec/behavior.json';
import carbonThemeEditor from '../designs/carbon/widgets/theme-editor.json';
import carbonTree from '../designs/carbon/views/tree.json';
import { CONTRASTS, OVERRIDES, PALETTES, ROLES, STYLES } from './themes/material';
import { ACCENTS, CARBON_PALETTES, PAIRINGS, carbonThemes } from './themes/carbon';
import { COMPACT_PALETTES, NEUTRALS } from './themes/compact';
import { label } from './themes/common';
import { drawingFile, themeFile } from '../build/places';

interface Behavior {
  state: Record<string, string>;
  actions: Record<string, string>;
  reactions: Record<string, string>;
  keyboard: Record<string, string>;
  rules: string[];
}
interface Design {
  variants: Record<string, Record<string, unknown>>;
  /** The least size of its target, where the design sets one. */
  minTouchTarget?: number;
  colors?: Record<string, string>;
  /** Colors of a toggle, on and off, by variant (CMP-buttons-and-icon-buttons). */
  pressed?: Record<string, Record<string, unknown>>;
  unpressed?: Record<string, Record<string, unknown>>;
  anatomy: { name: string }[];
  states: Record<string, string>;
  /** The picker of a field, see ARCH-views-render-into-host. */
  picker?: string;
}
/** The decisions on GitHub, where a link of a description to `docs/adr/` leads. */
const ADR_URL = 'https://github.com/hivevm/facet/blob/main/docs/adr/';

/**
 * Markdown to HTML. A link to a decision leads to it on GitHub. A link to the source of another
 * page, `…/<page>.md` beside a component or in a design, leads to that page of the catalog in the
 * same design. An image of docs/ is taken from there, seen from catalog/.out/.
 */
const markdown = (text: string, look: Face) =>
  Bun.markdown.html(text)
    .replace(/src="(?:\.\.\/)+docs\//g, 'src="../../docs/').replace(/href="(?:\.\.\/)+docs\/adr\/([A-Z]+-[a-z0-9-]+\.md)"/g, `href="${ADR_URL}$1"`)
    .replace(/href="(?:[^"]*\/)?([a-z-]+?)\.md(#[^"]*)?"/g, (_m, page: string, hash = '') => `href="${prefixed(look, `${page}.html`)}${hash}"`);

const LOOKS = ['material', 'compact', 'carbon'] as const;
type Look = (typeof LOOKS)[number];
/**
 * The pages without a design: every component headless (ARCH-framework-and-designs §5), in the
 * colors and controls of the system. They show what the framework decides, and have no theme and no
 * specification of a look.
 */
const HEADLESS = 'headless';
/** A design, or none. */
type Face = Look | typeof HEADLESS;
const FACES = [...LOOKS, HEADLESS] as const;
/** Pages of Material have no prefix, those of the other designs and headless their name. */
const prefixed = (look: Face, file: string) => (look === 'material' ? file : `${look}-${file}`);
/** The titles of the categories of components/<category>/<name>, in the order of the navigation. */
const TITLES = { controls: 'Controls', views: 'Views', widgets: 'Widgets', containers: 'Containers', layouts: 'Layouts' };
type Category = keyof typeof TITLES;
/**
 * Groups within a category, only for the catalog: the folders stay components/<category>/<name>
 * (CMP-control-groups). Each one is described in components/<category>/<id>.md. In a category with
 * groups, every component stands in exactly one.
 */
interface Group { id: string; title: string; components: string[] }
const GROUPS: Partial<Record<Category, Group[]>> = {
  controls: [
    { id: 'actions', title: 'Actions', components: ['button', 'icon-button', 'chip'] },
    { id: 'fields', title: 'Fields', components: ['field', 'field-text', 'field-number', 'field-option', 'field-date', 'field-date-range', 'field-time', 'field-color', 'field-file'] },
    { id: 'areas', title: 'Areas', components: ['area-text', 'area-file', 'area-chip', 'area-checkbox', 'area-radio'] },
    { id: 'choices', title: 'Choices', components: ['checkbox', 'switch', 'segmented-button', 'select', 'slider', 'range-slider'] },
    { id: 'indicators', title: 'Indicators', components: ['progress', 'badge', 'tag'] },
  ],
};
const ROOT = new URL('..', import.meta.url).pathname;
const CATEGORY: Record<string, Category> = Object.fromEntries([...new Bun.Glob('components/*/*/{element,layout}.ts').scanSync({ cwd: ROOT })]
  .map((path) => path.split('/')).map(([, category, component]) => [component, category as Category]));
/** The categories with a component: one without has no page and no entry in the navigation. */
const CATEGORIES = Object.fromEntries(Object.entries(TITLES).filter(([c]) => Object.values(CATEGORY).includes(c as Category))) as Partial<typeof TITLES>;
/** What is wrong with the groups: a component outside its category, in no group, or in several. */
export function groupFaults(groups: Partial<Record<string, Group[]>>, categories: Record<string, string>): string[] {
  return Object.entries(groups).flatMap(([category, list = []]) => {
    const named = list.flatMap((group) => group.components), own = Object.keys(categories).filter((c) => categories[c] === category);
    return [
      ...[...new Set(named)].filter((c) => categories[c] !== category).map((c) => `${c} is not in ${category}`),
      ...own.map((c) => [c, named.filter((n) => n === c).length] as const).filter(([, times]) => times !== 1).map(([c, times]) => `${c} is in ${times} groups of ${category}`),
    ];
  });
}
const faults = groupFaults(GROUPS, CATEGORY);
if (faults.length) throw new Error(`Groups: ${faults.join(', ')}`);
/** The pages of a category in a design, by group. Without groups they are one list. */
function grouped<P extends { component: string }>(list: P[], category: Category): { group?: Group; pages: P[] }[] {
  const groups = GROUPS[category];
  if (!groups) return [{ pages: list.filter((p) => CATEGORY[p.component] === category) }];
  return groups.map((group) => ({ group, pages: group.components.flatMap((c) => list.filter((p) => p.component === c)) }));
}
/** Page of a group in a design. */
const groupFile = (look: Face, group: Group) => prefixed(look, `${group.id}.html`);
/** Page of a category in a design. */
const categoryFile = (look: Face, category: Category) => prefixed(look, `${category}.html`);
/** Start page of a design, or without one. */
const startFile = (look: Face) => prefixed(look, 'overview.html');
/** Folder of a component, from the root. */
const folder = (component: string) => `components/${CATEGORY[component]}/${component}`;
/** The faces in the order of the design switch. */
const NAMES = { compact: 'Compact', material: 'Material', carbon: 'Carbon', headless: 'No design' };
const COLORS = { material: '--md-sys-color-', compact: '--h5-compact-', carbon: '--h5-carbon-' };

interface Section { id: string; title: string; html: string }
/** Who decides what a section shows: the framework, the same in every design, or the design. */
const PARTS = ['framework', 'design'] as const;
type Part = (typeof PARTS)[number];
interface Drawing { variant: string; html: string }
interface Page {
  file: string;
  component: string;
  title: string;
  tag: string;
  /** Which design the page shows. */
  look: Look;
  design: Design;
  behavior: Behavior;
  /** Sample of a variant for the "Types" section. Empty: not shown there. */
  sample: (variant: string) => string;
  /** What the anatomy is drawn on. */
  anatomy: Drawing[];
  /** What the measurements are drawn on, if not the same. */
  measured?: Drawing[];
  /** Enlarges small components in both. */
  zoom?: number;
  /** More room for every sample. */
  wide?: boolean;
  controls: string;
  accessibility: string;
  /** More of what the framework decides. */
  extra?: Section[];
  /** More samples. They show a look, so they stand among what the design decides. */
  samples?: Section[];
}

const esc = (value: unknown) => Bun.escapeHTML(String(value));
const code = (value: unknown) => `<code>${esc(value)}</code>`;
const table = (head: string[], rows: string[][]) => `<div class="scroll"><table>
<thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead>
<tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('\n')}</tbody></table></div>`;
const entries = (head: string[], data: Record<string, string>, format: (v: unknown) => string = esc) =>
  (Object.keys(data).length ? table(head, Object.entries(data).map(([k, v]) => [code(k), format(v)])) : '<p>None.</p>');

/** Label with one of our own controls. */
const toggle = (tag: 'h5-checkbox' | 'h5-switch', id: string, label: string, attributes = '') =>
  `<label class="toggle"><${tag} id="${id}" ${attributes}></${tag}>${label}</label>`;

/** Our own select. options: value and label. */
const select = (id: string, label: string, options: (readonly [string, string])[], attributes = '') =>
  `<h5-select id="${id}" label="${label}" ${attributes}>${options.map(([value, text]) =>
    `<option value="${esc(value)}">${esc(text)}</option>`).join('')}</h5-select>`;
const variants = (names: string[]) => select('variant', 'Variant', names.map((v) => [v, v] as const), `value="${names[0]}"`);

/** Texts of the samples of a tag, by tone. */
/** A path of folders, as options: the catalog follows no link. */
const PATH = ['/', 'home', 'dev', 'brood', 'src', 'components'].map((p) => `<option value="${p}">${p}</option>`).join('');
/** Entries of workspaces, as in a sidebar: a tag, a second line, figures and an action. */
const STOP = '<h5-icon-button slot="actions" aria-label="Stop"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6h12v12H6z"/></svg></h5-icon-button>';
/** The icon of a workspace, before its title. */
const FOLDER = '<svg slot="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8z"/></svg>';
const ENTRIES = `<h5-entry-group label="Workspaces" foldable open><span slot="count">1/2 running</span>
  <h5-entry value="brood" current>${FOLDER}brood<h5-tag slot="tag" tone="success" active>Running</h5-tag><span slot="supporting">~/dev/brood</span><span slot="figures">CPU 3 % · 412 MB</span>${STOP}</h5-entry>
  <h5-entry value="facet">${FOLDER}facet<h5-tag slot="tag" tone="neutral">Stopped</h5-tag><span slot="supporting">~/dev/facet</span></h5-entry>
</h5-entry-group>
<h5-entry-group label="README"><h5-entry value="usage" level="1">Usage</h5-entry><h5-entry value="install" level="2">Install</h5-entry><h5-entry value="themes" level="2">Themes</h5-entry></h5-entry-group>`;
const TAG_SAMPLES: Record<string, string> = { neutral: 'Stopped', accent: 'Running', success: 'Done', warning: 'Waiting', error: 'Failed' };

const MENU_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18h18v-2H3zm0-5h18v-2H3zm0-7v2h18V6z"/></svg>';

const PEN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 17.25V21h3.75L17.8 9.94l-3.75-3.75L3 17.25zM20.7 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75z"/></svg>';

/** A data table with three rows. Columns and rows are JSON in its attributes. */
const dataTable = (attributes: string) => `<h5-data-table ${attributes} sort-key="name"
  columns='[{"key": "name", "label": "Name"}, {"key": "origin", "label": "Origin", "sortable": false}, {"key": "price", "label": "Price", "type": "number"}]'
  rows='[{"id": "1", "name": "Apple", "origin": "Austria", "price": 1.2}, {"id": "2", "name": "Banana", "origin": "Ecuador", "price": 0.9}, {"id": "3", "name": "Cherry", "origin": "Italy", "price": 4.5}]'></h5-data-table>`;

/** Icons of the segments of a view: a list and a grid. */
const LIST = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 13h2v-2H3v2zm0 4h2v-2H3v2zm0-8h2V7H3v2zm4 4h14v-2H7v2zm0 4h14v-2H7v2zM7 7v2h14V7H7z"/></svg>';
const GRID = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3v8h8V3H3zm6 6H5V5h4v4zm-6 4v8h8v-8H3zm6 6H5v-4h4v4zm4-16v8h8V3h-8zm6 6h-4V5h4v4zm-6 4v8h8v-8h-8zm6 6h-4v-4h4v4z"/></svg>';
const SEARCH = '<svg slot="leading-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M15.5 14h-.8l-.3-.3a6.5 6.5 0 1 0-.7.7l.3.3v.8l5 5 1.5-1.5zm-6 0a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9z"/></svg>';

const F = ['filled', 'outlined'];
const LOCALES: (readonly [string, string])[] = [['en-US', 'English (US)'], ['en-GB', 'English (UK)'], ['de', 'German'], ['ja', 'Japanese']];
const iconButton = (size: string) => ({ variant: size.toUpperCase(), html: `<h5-button size="${size}" variant="tonal">${PEN.replace('<svg', '<svg slot="icon"')}Label</h5-button>` });

const material: Page[] = ([
  {
    file: 'button.html', component: 'button', title: 'Button', tag: 'h5-button',
    design: buttonDesign, behavior: buttonBehavior,
    sample: (v) => `<h5-button variant="${v}">Save</h5-button>`,
    anatomy: [iconButton('m')], measured: Object.keys(buttonDesign.sizes).map(iconButton),
    controls: `${select('size', 'Size', Object.keys(buttonDesign.sizes).map((s) => [s, s.toUpperCase()] as const), 'value="m"')}
  ${variants(Object.keys(buttonDesign.variants))}
  ${toggle('h5-checkbox', 'icon', 'Icon', 'checked')}
  ${toggle('h5-checkbox', 'tone', 'Destroys')}
  ${toggle('h5-checkbox', 'toggle', 'Toggle')}`,
    accessibility: '',
  },
  {
    file: 'icon-button.html', component: 'icon-button', title: 'Icon button', tag: 'h5-icon-button',
    design: iconDesign, behavior: iconBehavior,
    anatomy: [{ variant: 'tonal', html: `<h5-icon-button variant="tonal" aria-label="Menu">${MENU_ICON}</h5-icon-button>` }], zoom: 2,
    measured: Object.keys(iconDesign.sizes).map((size) => ({ variant: size.toUpperCase(), html: `<h5-icon-button size="${size}" variant="tonal" aria-label="Menu">${MENU_ICON}</h5-icon-button>` })),
    sample: (v) => `<h5-icon-button variant="${v}" aria-label="${v}">${MENU_ICON}</h5-icon-button>`,
    controls: `${select('size', 'Size', Object.keys(iconDesign.sizes).map((s) => [s, s.toUpperCase()] as const), 'value="s"')}
  ${variants(Object.keys(iconDesign.variants))}
  ${toggle('h5-checkbox', 'tone', 'Destroys')}
  ${toggle('h5-checkbox', 'toggle', 'Toggle')}`,
    accessibility: `<p>Needs an <code>aria-label</code>.</p>`,
  },
  {
    file: 'segmented-button.html', component: 'segmented-button', title: 'Segmented button', tag: 'h5-segmented-button',
    design: segmentedDesign, behavior: segmentedBehavior,
    anatomy: [{ variant: 'selected', html: '<h5-segmented-button label="Example" value="1"><option value="1">Label</option><option value="2">Label</option></h5-segmented-button>' }], zoom: 1.5,
    sample: (v) => `<h5-segmented-button label="Size, ${v}" ${v === 'selected' ? 'value="s"' : ''}>
  <option value="s">S</option><option value="m">M</option></h5-segmented-button>`,
    controls: '',
    accessibility: `<p>Announced as a group of radio buttons.
A segment with an icon alone is named by the <code>label</code> of its option, which is also its tooltip.</p>`,
    samples: [{
      id: 'with-icons', title: 'With icons',
      html: `<div class="types wide">${[
        ['icon and text', `<h5-segmented-button label="View" value="list"><option value="list">${LIST}List</option><option value="grid">${GRID}Grid</option></h5-segmented-button>`],
        ['icon alone', `<h5-segmented-button label="View" value="grid"><option value="list" label="List">${LIST}</option><option value="grid" label="Grid">${GRID}</option></h5-segmented-button>`],
      ].map(([name, field]) => `<figure>${field}<figcaption>${name}</figcaption></figure>`).join('\n')}</div>`,
    }],
  },
  {
    file: 'field-text.html', component: 'field-text', title: 'Text field', tag: 'h5-field-text',
    design: fieldDesign, behavior: fieldBehavior,
    sample: (v) => `<h5-field-text variant="${v}" label="Name"></h5-field-text>`,
    anatomy: F.map((v) => ({ variant: v, html: `<h5-field-text variant="${v}" label="Label" value="Input" supporting="Supporting text"></h5-field-text>` })).concat(
      { variant: 'with icons', html: `<h5-field-text label="Label" value="Input" supporting="Supporting text">${SEARCH}</h5-field-text>` },
      { variant: 'with prefix and suffix', html: '<h5-field-text label="Label" value="Input" prefix-text="$" suffix-text="/kg" maxlength="20"></h5-field-text>' }), wide: true,
    controls: `${variants(Object.keys(fieldDesign.variants))}
  ${toggle('h5-checkbox', 'icon', 'Leading icon', 'checked')}
  ${toggle('h5-checkbox', 'required', 'Required, without clear button', 'checked')}
  ${toggle('h5-checkbox', 'affixes', 'Prefix and suffix')}
  ${toggle('h5-checkbox', 'counter', 'Character counter', 'checked')}
  ${toggle('h5-checkbox', 'error', 'Own error')}`,
    accessibility: '<p>Prefix, suffix, supporting text and character counter are read with the field. The counter is not announced while typing.</p>',
    samples: [{
      id: 'additions', title: 'Icons, prefix, suffix and counter',
      html: `<div class="types wide">${[
        ['icon and clear button', `<h5-field-text label="Search" value="Facet">${SEARCH}</h5-field-text>`],
        ['prefix', '<h5-field-text variant="outlined" label="Price" value="12.50" prefix-text="$"></h5-field-text>'],
        ['suffix', '<h5-field-text variant="outlined" label="Weight" value="3" suffix-text="kg"></h5-field-text>'],
        ['character counter', '<h5-field-text label="Title" value="Hello" maxlength="20"></h5-field-text>'],
      ].map(([name, field]) => `<figure>${field}<figcaption>${name}</figcaption></figure>`).join('\n')}</div>`,
    }],
    extra: [{
      id: 'combination', title: 'Interplay',
      html: `<p>Created from metadata. The button appears as soon as a name is entered.</p>
<div id="interplay" class="controls"></div>`,
    }],
  },
  {
    file: 'area-text.html', component: 'area-text', title: 'Text area', tag: 'h5-area-text',
    design: areaDesign, behavior: areaBehavior, wide: true,
    sample: (v) => `<h5-area-text variant="${v}" label="Comment" rows="2"></h5-area-text>`,
    anatomy: F.map((v) => ({ variant: v, html: `<h5-area-text variant="${v}" label="Label" value="Input" supporting="Supporting text" maxlength="99"></h5-area-text>` })),
    controls: `${variants(Object.keys(areaDesign.variants))}
  ${toggle('h5-checkbox', 'counter', 'Character counter')}
  ${toggle('h5-checkbox', 'error', 'Own error')}
  ${toggle('h5-checkbox', 'composer', 'Suggestion and commands')}`,
    accessibility: '<p>Supporting text and character counter are read with the field. The counter is not announced while typing. A suggestion is read as a description; Tab takes it. The commands after a / are a list the focus stays beside: the option marked is announced through the text, Enter or Tab takes it, Escape closes the list.</p>',
  },
  {
    file: 'select.html', component: 'select', title: 'Select', tag: 'h5-select',
    design: selectDesign, behavior: selectBehavior,
    sample: (v) => `<h5-select variant="${v}" label="Size" value="m">
  <option value="s">Small</option><option value="m">Medium</option><option value="l">Large</option></h5-select>`,
    anatomy: F.map((v) => ({ variant: v, html: `<h5-select variant="${v}" label="Label" value="1" supporting="Supporting text"><option value="1">Input</option></h5-select>` })), wide: true,
    controls: `${variants(['filled', 'outlined'])}
  ${toggle('h5-checkbox', 'multiple', 'Several options')}
  ${toggle('h5-checkbox', 'required', 'Required')}
  ${toggle('h5-checkbox', 'error', 'Own error')}`,
    accessibility: '<p>The focus stays on the field, the active option is announced through it. The menu closes when the select loses the focus.</p>',
  },
  {
    file: 'field-option.html', component: 'field-option', title: 'Option field', tag: 'h5-field-option',
    design: fieldOptionDesign, behavior: fieldOptionBehavior,
    sample: (v) => `<h5-field-option variant="${v}" label="Fruit" value="mango">
  <option value="apple">Apple</option><option value="mango">Mango</option><option value="pear">Pear</option></h5-field-option>`,
    anatomy: [...F.map((v) => ({ variant: v, html: `<h5-field-option variant="${v}" label="Label" value="1" supporting="Supporting text"><option value="1">Input</option></h5-field-option>` })),
      { variant: 'multiple', html: '<h5-field-option label="Label" multiple><option value="1" selected>Value</option><option value="2" selected>Value</option></h5-field-option>' }], wide: true,
    controls: `${variants(['filled', 'outlined'])}
  ${toggle('h5-checkbox', 'multiple', 'Several values')}
  ${toggle('h5-checkbox', 'free', 'Free text')}
  ${toggle('h5-checkbox', 'required', 'Required')}
  ${toggle('h5-checkbox', 'error', 'Own error')}`,
    accessibility: '<p>The focus stays in the input, the active option is announced through it. Screen readers announce that the input has a list and whether it is open.</p>',
  },
  {
    file: 'field-number.html', component: 'field-number', title: 'Number field', tag: 'h5-field-number',
    design: numberDesign, behavior: numberBehavior,
    sample: (v) => `<h5-field-number variant="${v}" label="Quantity" value="3" min="1"></h5-field-number>`,
    anatomy: F.map((v) => ({ variant: v, html: `<h5-field-number variant="${v}" label="Label" value="1234.5" step="any" supporting="Supporting text"></h5-field-number>` })), wide: true,
    controls: `${variants(['filled', 'outlined'])}
  ${select('locale', 'Language', LOCALES, 'value="en-US"')}
  ${toggle('h5-checkbox', 'cents', 'Steps of 0.01', 'checked')}
  ${toggle('h5-checkbox', 'limits', 'Limits 0 to 5,000')}
  ${toggle('h5-checkbox', 'required', 'Required')}
  ${toggle('h5-checkbox', 'error', 'Own error')}`,
    accessibility: '<p>Announced as a spin button with its value, and with its limits if there are any. The arrow keys change the value without a pointer.</p>',
  },
  {
    file: 'field-date.html', component: 'field-date', title: 'Date field', tag: 'h5-field-date',
    design: dateDesign, behavior: dateBehavior, wide: true,
    sample: (v) => `<h5-field-date variant="${v}" label="Date" value="2025-05-14"></h5-field-date>`,
    anatomy: F.map((v) => ({ variant: v, html: `<h5-field-date variant="${v}" label="Label" value="2025-05-14" supporting="Supporting text"></h5-field-date>` })),
    controls: `${variants(['filled', 'outlined'])}
  ${select('locale', 'Language', LOCALES, 'value="en-US"')}
  ${toggle('h5-checkbox', 'limits', 'Limits')}
  ${toggle('h5-checkbox', 'error', 'Own error')}`,
    accessibility: '<p>The calendar opens in a panel with the role dialog and takes the focus. Every day is announced with weekday, month and year.</p>',
  },
  {
    file: 'field-date-range.html', component: 'field-date-range', title: 'Date range field', tag: 'h5-field-date-range',
    design: dateRangeDesign, behavior: dateRangeBehavior, wide: true,
    sample: (v) => `<h5-field-date-range variant="${v}" label="Stay" start="2025-05-14" end="2025-05-18"></h5-field-date-range>`,
    anatomy: F.map((v) => ({ variant: v, html: `<h5-field-date-range variant="${v}" label="Label" start="2025-05-14" end="2025-05-18" supporting="Supporting text"></h5-field-date-range>` })),
    controls: `${variants(['filled', 'outlined'])}
  ${select('locale', 'Language', LOCALES, 'value="en-US"')}
  ${toggle('h5-checkbox', 'limits', 'Limits')}
  ${toggle('h5-checkbox', 'required', 'Required')}
  ${toggle('h5-checkbox', 'error', 'Own error')}`,
    accessibility: '<p>Both inputs are announced with the label, as start date and end date. The calendar takes the focus and announces whether the start or the end is chosen next. Every day is announced with weekday, month and year.</p>',
  },
  {
    file: 'field-time.html', component: 'field-time', title: 'Time field', tag: 'h5-field-time',
    design: timeDesign, behavior: timeBehavior, wide: true,
    sample: (v) => `<h5-field-time variant="${v}" label="Time" value="14:30"></h5-field-time>`,
    anatomy: F.map((v) => ({ variant: v, html: `<h5-field-time variant="${v}" label="Label" value="14:30" supporting="Supporting text"></h5-field-time>` })),
    controls: `${variants(['filled', 'outlined'])}
  ${select('locale', 'Language', LOCALES, 'value="en-US"')}
  ${toggle('h5-checkbox', 'limits', 'Limits')}
  ${toggle('h5-checkbox', 'error', 'Own error')}`,
    accessibility: '<p>The time can be typed in the field, or chosen on the time picker, which opens with the role dialog and takes the focus. Its dial is announced as a slider for hours, then minutes.</p>',
  },
  {
    file: 'field-color.html', component: 'field-color', title: 'Color field', tag: 'h5-field-color',
    design: colorDesign, behavior: colorBehavior, wide: true,
    sample: (v) => `<h5-field-color variant="${v}" label="Color" value="#6750a4"></h5-field-color>`,
    anatomy: F.map((v) => ({ variant: v, html: `<h5-field-color variant="${v}" label="Label" value="#6750a4" supporting="Supporting text"></h5-field-color>` })),
    controls: `${variants(['filled', 'outlined'])}
  ${toggle('h5-checkbox', 'error', 'Own error')}`,
    accessibility: '<p>The color picker opens in a panel with the role dialog and takes the focus. Each slider announces its name and value.</p>',
  },
  {
    file: 'field-file.html', component: 'field-file', title: 'File field', tag: 'h5-field-file',
    design: fieldFileDesign, behavior: fieldFileBehavior, wide: true,
    // demo.ts adds a file to the fields with data-file, it cannot be written in HTML.
    sample: (v) => `<h5-field-file variant="${v}" label="Contract" data-file></h5-field-file>`,
    anatomy: F.map((v) => ({ variant: v, html: `<h5-field-file variant="${v}" label="Label" supporting="Supporting text" data-file></h5-field-file>` })),
    controls: `${variants(F)}
  ${toggle('h5-checkbox', 'required', 'Required, without clear button')}
  ${toggle('h5-checkbox', 'error', 'Own error')}`,
    accessibility: '<p>The button is announced with the label of the field and what it does, and described by the chosen file. A file can be chosen without dragging, with the button. After clearing, the focus is on the button.</p>',
  },
  {
    file: 'snackbar.html', component: 'snackbar', title: 'Snackbar', tag: 'h5-snackbar',
    design: snackbarDesign, behavior: snackbarBehavior, wide: true,
    sample: (v) => (v === 'action' ? '<h5-snackbar message="Theme deleted" action="Undo"></h5-snackbar>' : '<h5-snackbar message="Color copied"></h5-snackbar>'),
    anatomy: [{ variant: 'action', html: '<h5-snackbar message="Supporting text" action="Action"></h5-snackbar>' }],
    measured: [{ variant: 'message', html: '<h5-snackbar message="Supporting text"></h5-snackbar>' }, { variant: 'action', html: '<h5-snackbar message="Supporting text" action="Action"></h5-snackbar>' }],
    controls: `<h5-button id="show-snackbar">Show snackbar</h5-button>
  ${toggle('h5-checkbox', 'action', 'With action')}`,
    accessibility: '<p>The message is announced without moving the focus. People who use the keyboard reach the buttons at the position of the element in the page.</p>',
  },
  {
    file: 'slider.html', component: 'slider', title: 'Slider', tag: 'h5-slider',
    design: sliderDesign, behavior: sliderBehavior, wide: true,
    // The class "open" shows the value, see style.css.
    anatomy: [{ variant: 'slider', html: '<h5-slider label="Label" value="40"></h5-slider>' }, { variant: 'with value', html: '<h5-slider class="open" label="Label" value="40"></h5-slider>' }],
    sample: () => '<h5-slider label="Volume" value="40"></h5-slider>',
    controls: toggle('h5-checkbox', 'steps', 'Steps of 10'),
    accessibility: `<p>Announced with label, value and unit.</p>`,
  },
  {
    file: 'range-slider.html', component: 'range-slider', title: 'Range slider', tag: 'h5-range-slider',
    design: rangeSliderDesign, behavior: rangeSliderBehavior, wide: true,
    // The class "open" shows the values, see style.css.
    anatomy: [{ variant: 'slider', html: '<h5-range-slider label="Label" start="20" end="70"></h5-range-slider>' },
      { variant: 'with value', html: '<h5-range-slider class="open" label="Label" start="20" end="70"></h5-range-slider>' }],
    sample: () => '<h5-range-slider label="Price" start="20" end="70"></h5-range-slider>',
    controls: toggle('h5-checkbox', 'steps', 'Steps of 10'),
    accessibility: `<p>Each handle is a slider of its own, announced with label, minimum or maximum, value and unit.</p>`,
  },
  {
    file: 'chip.html', component: 'chip', title: 'Chip', tag: 'h5-chip',
    design: chipDesign, behavior: chipBehavior, zoom: 1.5,
    anatomy: [{ variant: 'plain', html: '<h5-chip>Label</h5-chip>' }, { variant: 'with icon and remove button', html: `<h5-chip removable>${PEN.replace('<svg', '<svg slot="icon"')}Label</h5-chip>` }],
    sample: (v) => `<h5-chip variant="${v}" selectable>Vegan</h5-chip>`,
    controls: `${variants(Object.keys(chipDesign.variants))}
  ${toggle('h5-checkbox', 'selectable', 'Selectable', 'checked')}
  ${toggle('h5-checkbox', 'removable', 'Removable')}
  ${toggle('h5-checkbox', 'icon', 'Icon')}`,
    accessibility: `<p>A selectable chip is announced as pressed or not pressed.</p>`,
    samples: [{
      id: 'kinds', title: 'Kinds',
      html: `<div class="types">${[
        ['action', '<h5-chip>Add to calendar</h5-chip>'],
        ['filter', '<h5-chip selectable selected>Vegan</h5-chip>'],
        ['input', '<h5-chip removable>anna@example.com</h5-chip>'],
      ].map(([name, chip]) => `<figure>${chip}<figcaption>${name}</figcaption></figure>`).join('\n')}</div>`,
    }],
  },
  {
    file: 'checkbox.html', component: 'checkbox', title: 'Checkbox', tag: 'h5-checkbox',
    design: checkboxDesign, behavior: checkboxBehavior,
    anatomy: [{ variant: 'selected', html: '<h5-checkbox checked aria-label="Checkbox"></h5-checkbox>' }], zoom: 3,
    sample: (v) => {
      const attributes = ({ unselected: '', selected: 'checked', indeterminate: 'indeterminate' } as Record<string, string>)[v];
      return attributes === undefined ? '' : `<h5-checkbox aria-label="${v}" ${attributes}></h5-checkbox>`;
    },
    controls: `${toggle('h5-checkbox', 'indeterminate', 'Indeterminate')}
  ${toggle('h5-checkbox', 'required', 'Required')}`,
    accessibility: '',
  },
  {
    file: 'area-checkbox.html', component: 'area-checkbox', title: 'Checkbox area', tag: 'h5-area-checkbox',
    design: areaCheckboxDesign, behavior: areaCheckboxBehavior, wide: true,
    anatomy: [{ variant: 'selected', html: '<h5-area-checkbox label="Group label" supporting="Supporting text"><option value="1" selected>Label</option><option value="2">Label</option></h5-area-checkbox>' }], zoom: 1.5,
    sample: (v) => (v === 'error' ? '' : `<h5-area-checkbox label="Extras, ${v}">
  <option value="a" ${v === 'selected' ? 'selected' : ''}>Breakfast</option><option value="b">Parking</option></h5-area-checkbox>`),
    controls: `${variants(F)}
  ${toggle('h5-checkbox', 'required', 'Required')}
  ${toggle('h5-checkbox', 'error', 'Own error')}`,
    accessibility: `<p>The group is announced with its label, every checkbox with its own.</p>`,
  },
  {
    file: 'area-file.html', component: 'area-file', title: 'File area', tag: 'h5-area-file',
    design: fileDesign, behavior: fileBehavior, wide: true,
    // demo.ts adds files to the fields with data-files, they cannot be written in HTML.
    anatomy: [{ variant: 'zone', html: '<h5-area-file label="Label" supporting="Supporting text" multiple></h5-area-file>' },
      { variant: 'file', html: '<h5-area-file data-files label="Label" multiple></h5-area-file>' }],
    sample: (v) => (v === 'dragging' ? '' : `<h5-area-file label="Attachments" multiple ${v === 'file' ? 'data-files' : ''}></h5-area-file>`),
    controls: `${toggle('h5-checkbox', 'multiple', 'Several files', 'checked')}
  ${toggle('h5-checkbox', 'required', 'Required')}
  ${toggle('h5-checkbox', 'error', 'Own error')}`,
    accessibility: `<p>Files can also be chosen without dragging, with the button. The files are a group of chips, every remove button names its file, and the focus stays among the files after removing one.</p>`,
  },
  {
    file: 'area-chip.html', component: 'area-chip', title: 'Chip area', tag: 'h5-area-chip',
    design: areaChipDesign, behavior: areaChipBehavior, wide: true,
    sample: (v) => `<h5-area-chip variant="${v}" label="Languages"><option value="de" selected>German</option><option value="en" selected>English</option><option value="fr">French</option><option value="it">Italian</option></h5-area-chip>`,
    anatomy: F.map((v) => ({ variant: v, html: `<h5-area-chip variant="${v}" label="Label" supporting="Supporting text"><option value="de" selected>German</option><option value="en" selected>English</option><option value="fr">French</option><option value="it">Italian</option></h5-area-chip>` })),
    controls: `${variants(F)}
  ${toggle('h5-checkbox', 'free', 'Values of their own')}
  ${toggle('h5-checkbox', 'required', 'Required')}
  ${toggle('h5-checkbox', 'error', 'Own error')}`,
    accessibility: '<p>The input has the role combobox, with a list of several values. The chips are a group named "Chosen values", every remove button names its value, and after removing one the focus stays among the chips. Values can be removed without a pointer, with Delete or Backspace.</p>',
  },
  {
    file: 'switch.html', component: 'switch', title: 'Switch', tag: 'h5-switch',
    design: switchDesign, behavior: switchBehavior,
    anatomy: ['off', 'on'].map((v) => ({ variant: v, html: `<h5-switch aria-label="${v}" ${v === 'on' ? 'checked' : ''}></h5-switch>` })), zoom: 2,
    sample: (v) => `<h5-switch aria-label="${v}" ${v === 'on' ? 'checked' : ''}></h5-switch>`,
    controls: '',
    accessibility: '',
  },
  {
    file: 'area-radio.html', component: 'area-radio', title: 'Radio area', tag: 'h5-area-radio',
    design: radioDesign, behavior: radioBehavior, wide: true,
    anatomy: [{ variant: 'selected', html: '<h5-area-radio label="Group label" value="1" supporting="Supporting text"><option value="1">Label</option><option value="2">Label</option></h5-area-radio>' }], zoom: 1.5,
    sample: (v) => (v === 'error' ? '' : `<h5-area-radio label="Size" ${v === 'selected' ? 'value="s"' : ''}>
  <option value="s">Small</option><option value="m">Medium</option></h5-area-radio>`),
    controls: `${variants(F)}
  ${toggle('h5-checkbox', 'required', 'Required')}
  ${toggle('h5-checkbox', 'error', 'Own error')}`,
    accessibility: `<p>The group is announced with its label and the supporting text.</p>`,
  },
  {
    file: 'list.html', component: 'list', title: 'List', tag: 'h5-list',
    design: listDesign, behavior: listBehavior, wide: true,
    anatomy: ['single', 'multiple'].map((v) => ({ variant: v, html: `<h5-list label="Label" ${v === 'multiple' ? 'multiple' : ''} supporting="Supporting text"><optgroup label="Subheader">
  <option value="1" selected>Headline</option><option value="2" data-supporting="Supporting text">Headline</option></optgroup></h5-list>` })),
    sample: (v) => `<h5-list aria-label="Plan, ${v}" ${v === 'multiple' ? 'multiple' : ''}>
  <option value="free" selected>Free</option><option value="team" data-supporting="Up to 10 people">Team</option></h5-list>`,
    controls: `${toggle('h5-checkbox', 'multiple', 'Multiple')}
  ${toggle('h5-checkbox', 'required', 'Required')}
  ${toggle('h5-checkbox', 'error', 'Own error')}`,
    accessibility: `<p>The focus stays on the list, the active option is announced through it, with its second line.</p>`,
  },
  {
    file: 'tree.html', component: 'tree', title: 'Tree', tag: 'h5-tree',
    design: treeDesign, behavior: treeBehavior, wide: true,
    // demo.ts gives the nodes to the trees with data-sample, they cannot be written in HTML.
    anatomy: ['single', 'multiple'].map((v) => ({ variant: v, html: `<h5-tree data-sample label="Label" ${v === 'multiple' ? 'multiple' : ''} supporting="Supporting text"></h5-tree>` })),
    sample: (v) => `<h5-tree data-sample aria-label="Folders, ${v}" ${v === 'multiple' ? 'multiple' : ''}></h5-tree>`,
    controls: `${toggle('h5-checkbox', 'multiple', 'Multiple')}
  ${toggle('h5-checkbox', 'required', 'Required')}
  ${toggle('h5-checkbox', 'error', 'Own error')}`,
    accessibility: `<p>The focus stays on the tree, the active node is announced through it, with its level, its position among its siblings and whether it is expanded.</p>`,
  },
  {
    file: 'data-table.html', component: 'data-table', title: 'Data table', tag: 'h5-data-table',
    design: tableDesign, behavior: tableBehavior, wide: true,
    anatomy: ['single', 'multiple'].map((v) => ({ variant: v, html: dataTable(`label="Label" selectable="${v}" value="1" page-size="2"`) })),
    sample: (v) => dataTable(`aria-label="Fruit, ${v}" selectable="${v}" value="1"`),
    controls: `${toggle('h5-checkbox', 'single', 'Single selection')}
  ${toggle('h5-checkbox', 'multiple', 'Multiple selection')}
  ${toggle('h5-checkbox', 'pages', 'Pages')}`,
    accessibility: `<p>The table is a grid: Tab leads to one cell, the arrow keys move between cells.
Headers announce their sort order, rows whether they are selected.</p>`,
  },
  {
    file: 'tabs.html', component: 'tabs', title: 'Tabs', tag: 'h5-tabs',
    design: tabsDesign, behavior: tabsBehavior, wide: true,
    anatomy: Object.keys(tabsDesign.variants).map((v) => ({ variant: v, html: `<h5-tabs variant="${v}" label="Example"><option value="1">Label</option><option value="2">Label</option></h5-tabs>` })), zoom: 1.5,
    sample: (v) => `<h5-tabs variant="${v}" label="Example, ${v}"><option value="day">Day</option><option value="week">Week</option></h5-tabs>`,
    controls: variants(Object.keys(tabsDesign.variants)),
    accessibility: `<p>Every tab names its content.</p>`,
  },
  {
    file: 'breadcrumbs.html', component: 'breadcrumbs', title: 'Breadcrumbs', tag: 'h5-breadcrumbs',
    design: breadcrumbsDesign, behavior: breadcrumbsBehavior, wide: true,
    // The second one is too narrow for its path, so that it folds.
    anatomy: [{ variant: 'breadcrumbs', html: `<h5-breadcrumbs label="Path" style="width: 300px">${PATH}</h5-breadcrumbs>` }], zoom: 1.5,
    sample: () => `<h5-breadcrumbs label="Path">${PATH}</h5-breadcrumbs>
  <h5-breadcrumbs label="Path, folded" style="width: 280px">${PATH}</h5-breadcrumbs>`,
    controls: toggle('h5-checkbox', 'narrow', 'Narrow row'),
    accessibility: `<p>A navigation with a list of its parts; the current part is announced as the current page, the separators are not read. The folded parts are in a menu behind a button with a name.</p>`,
  },
  {
    file: 'entry-list.html', component: 'entry-list', title: 'Entry list', tag: 'h5-entry-list',
    design: entryListDesign, behavior: entryListBehavior, wide: true,
    anatomy: [{ variant: 'entry', html: `<h5-entry-list label="Workspaces" style="width: 360px">${ENTRIES}</h5-entry-list>` }],
    sample: () => `<h5-entry-list label="Workspaces" style="max-width: 360px">${ENTRIES}</h5-entry-list>`,
    controls: `${toggle('h5-checkbox', 'links', 'Links')}
  ${toggle('h5-checkbox', 'groups', 'Groups', 'checked')}
  ${toggle('h5-checkbox', 'roving', 'Roving')}`,
    accessibility: `<p>A list: each entry is a link or a button, named by its title and tag and described by its second line and figures; the current one is announced as current. Its actions are buttons of their own. The arrow keys move between the entries, Tab also to their actions. With roving the list is one stop of Tab, at the entry focused last or the current one.</p>`,
  },
  {
    file: 'tooltip.html', component: 'tooltip', title: 'Tooltip', tag: 'h5-tooltip',
    design: tooltipDesign, behavior: tooltipBehavior,
    // The class "open" shows a tooltip without an element in place, see style.css.
    anatomy: [{ variant: 'plain', html: '<h5-tooltip class="open" text="Supporting text"></h5-tooltip>' }], zoom: 2,
    sample: () => '<h5-tooltip class="open" text="Edit"></h5-tooltip>',
    controls: '',
    accessibility: '<p>Its text is the description of the element. It can be closed without moving pointer or focus.</p>',
  },
  {
    file: 'badge.html', component: 'badge', title: 'Badge', tag: 'h5-badge',
    design: badgeDesign, behavior: badgeBehavior,
    anatomy: [{ variant: 'small', html: '<h5-badge value=""></h5-badge>' }, { variant: 'large', html: '<h5-badge value="99"></h5-badge>' }], zoom: 3,
    sample: (v) => `<h5-icon-button aria-label="Menu, ${v}"><h5-badge value="${v === 'small' ? '' : '3'}">${MENU_ICON}</h5-badge></h5-icon-button>`,
    controls: '<h5-field-text id="value" label="Value" value="3" supporting="Empty: a dot"></h5-field-text>',
    accessibility: '<p>Color alone does not say what is new. Describe it in the label.</p>',
  },
  {
    file: 'tag.html', component: 'tag', title: 'Tag', tag: 'h5-tag',
    design: tagDesign, behavior: tagBehavior,
    anatomy: [{ variant: 'neutral', html: '<h5-tag tone="neutral">Label</h5-tag>' }], zoom: 3,
    sample: (v) => (v === 'plain' ? '<h5-tag>Draft</h5-tag>' : `<h5-tag tone="${v}"${v === 'accent' ? ' active' : ''}>${TAG_SAMPLES[v]}</h5-tag>`),
    controls: `${select('tone', 'Tone', [['', 'none'], ...TAG_TONES.map((t) => [t, t] as const)], 'value="success"')}
  <h5-field-text id="text" label="Text" value="Running"></h5-field-text>
  ${toggle('h5-checkbox', 'active', 'Active', 'checked')}`,
    accessibility: `<p>Not a control: no focus and no role. A screen reader reads the text, the dot is not announced, so the text has to say the state
(WCAG 1.4.1). Where it does not, give a <code>label</code> that is read instead. The pulse of an active dot stops under reduced motion.</p>`,
  },
  {
    file: 'progress.html', component: 'progress', title: 'Progress', tag: 'h5-progress',
    design: progressDesign, behavior: progressBehavior,
    anatomy: [{ variant: 'linear', html: '<h5-progress aria-label="Example" value="40"></h5-progress>' }, { variant: 'circular', html: '<h5-progress variant="circular" aria-label="Example" value="40"></h5-progress>' }], zoom: 2,
    sample: (v) => `<h5-progress variant="${v}" aria-label="${v}" value="40"></h5-progress>`,
    controls: `${variants(Object.keys(progressDesign.variants))}
  <h5-slider id="value" label="Value" value="40" unit=" %"></h5-slider>
  ${toggle('h5-checkbox', 'unknown', 'Without a value')}`,
    accessibility: '<p>Announced as a progress bar with its value in percent.</p>',
    samples: [{
      id: 'indeterminate', title: 'Without a value',
      html: `<div class="types">${['linear', 'circular'].map((v) => `<figure><h5-progress variant="${v}" aria-label="Loading, ${v}"></h5-progress><figcaption>${v}</figcaption></figure>`).join('\n')}</div>`,
    }],
  },
  {
    file: 'menu.html', component: 'menu', title: 'Menu', tag: 'h5-menu',
    design: menuDesign, behavior: menuBehavior, wide: true,
    // The class "open" shows a menu without a trigger in place, see style.css.
    anatomy: [{ variant: 'menu', html: `<h5-menu class="open"><p>Line of text</p><optgroup label="Group label"><option data-end="End text" data-shortcut="M">Menu item</option><option data-supporting="Supporting text">${PEN}Menu item</option></optgroup>
      <hr><optgroup data-check="single"><option selected>Checked item</option></optgroup><h5-menu label="Submenu"><option>Menu item</option></h5-menu></h5-menu>` }],
    sample: () => '<h5-menu class="open"><option>Cut</option><option>Copy</option><option disabled>Paste</option></h5-menu>',
    controls: '',
    accessibility: `<p>The focus moves into the menu and returns to the trigger. The trigger announces that it opens a menu and whether it is open.
An item with a submenu announces that it opens one, and whether it is open. Checkable items are announced with their state, as radio or checkbox items of a menu.
Resting the pointer on an item opens its submenu, the focus stays on the item; keyboard and pointer share one current item.
An item announces its shortcut and, after its second line, its end text as its description. The lines of text describe the menu, and a line that changes while it is open is announced.</p>`,
  },
  {
    file: 'dialog.html', component: 'dialog', title: 'Dialog', tag: 'h5-dialog',
    design: dialogDesign, behavior: dialogBehavior, wide: true,
    anatomy: [{ variant: 'dialog', html: '<h5-dialog headline="Headline"><p>Supporting text</p><h5-button slot="actions" variant="text">Action</h5-button><h5-button slot="actions" variant="text">Action</h5-button></h5-dialog>' }],
    sample: () => '<h5-dialog headline="Discard draft?"><p>Your changes are lost.</p><h5-button slot="actions" variant="text">Cancel</h5-button><h5-button slot="actions" variant="text">Discard</h5-button></h5-dialog>',
    controls: `<h5-button id="show-dialog">Open dialog</h5-button>
  ${toggle('h5-checkbox', 'alert', 'Alert')}`,
    accessibility: '<p>Announced with its headline, with <code>alert</code> also with its content. The focus stays inside and returns when it closes.</p>',
  },
  {
    file: 'theme-editor.html', component: 'theme-editor', title: 'Theme editor', tag: 'h5-theme-editor',
    design: themeEditorDesign, behavior: themeEditorBehavior, wide: true,
    // Without own colors, the samples change nothing on the page.
    anatomy: [{ variant: 'editor', html: '<h5-theme-editor label="Headline"></h5-theme-editor>' }],
    sample: () => '<h5-theme-editor data-sample aria-label="Theme"></h5-theme-editor>',
    controls: toggle('h5-checkbox', 'page', 'Apply to the whole page'),
    accessibility: `<p>The palettes are a group named by the headline, every field and button names its palette.
Own colors keep the tones of the theme, so the contrasts of the theme stay. A color that is hard to tell from its neighbors is still possible: try the result.</p>`,
    samples: [{
      id: 'css', title: 'CSS of the own colors',
      html: '<p>Changes in the demo give this CSS. Load it after the theme file of the design, or store <code>value</code> and set it again.</p>\n<pre id="own-css" tabindex="0"></pre>',
    }],
  },
] satisfies Omit<Page, 'look'>[]).map((page) => ({ ...page, look: 'material' }));

const CLOSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4l5.6 5.6L5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6z"/></svg>';

const page = (component: string) => material.find((p) => p.component === component)!;
/** Page of the compact design. Tag, behavior and markup are those of the Material page. */
function compact(component: string, design: Design, patch: Partial<Page> = {}): Page {
  const base = page(component);
  const drawn = (list?: Drawing[]) => list?.filter((d) => d.variant !== 'filled');
  return {
    ...base, look: 'compact', file: `compact-${component}.html`, design,
    anatomy: drawn(base.anatomy)!, measured: drawn(base.measured),
    controls: base.controls.replace(/<h5-select id="variant".*?<\/h5-select>/, ''),
    ...patch,
  };
}

const compacts: Page[] = [
  compact('button', buttonCompact, {
    anatomy: [{ variant: 'outlined', html: `<h5-button>${PEN.replace('<svg', '<svg slot="icon"')}Label</h5-button>` }], measured: undefined, zoom: 2,
    controls: `${variants(Object.keys(buttonCompact.variants))}\n  ${toggle('h5-checkbox', 'icon', 'Icon')}\n  ${toggle('h5-checkbox', 'tone', 'Destroys')}\n  ${toggle('h5-checkbox', 'toggle', 'Toggle')}`,
  }),
  compact('icon-button', iconCompact, {
    sample: () => `<h5-icon-button aria-label="Close">${CLOSE}</h5-icon-button>`,
    anatomy: [{ variant: 'standard', html: `<h5-icon-button aria-label="Close">${CLOSE}</h5-icon-button>` }], zoom: 3,
    controls: `${variants(Object.keys(iconCompact.variants))}\n  ${toggle('h5-checkbox', 'tone', 'Destroys')}\n  ${toggle('h5-checkbox', 'toggle', 'Toggle')}`,
  }),
  compact('segmented-button', segmentedCompact, { zoom: 2 }),
  compact('field-text', fieldCompact),
  compact('area-text', areaCompact),
  compact('select', selectCompact),
  compact('field-option', fieldOptionCompact),
  compact('field-number', numberCompact),
  compact('field-date', dateCompact),
  compact('field-date-range', dateRangeCompact),
  compact('field-time', timeCompact),
  compact('field-color', colorCompact),
  compact('field-file', fieldFileCompact),
  compact('snackbar', snackbarCompact),
  compact('slider', sliderCompact),
  compact('range-slider', rangeSliderCompact),
  compact('chip', chipCompact, { zoom: 2 }),
  compact('checkbox', checkboxCompact, { zoom: 4 }),
  compact('area-checkbox', areaCheckboxCompact, { zoom: 2 }),
  compact('area-file', fileCompact),
  compact('area-chip', areaChipCompact),
  compact('switch', switchCompact, { zoom: 3 }),
  compact('area-radio', radioCompact, { zoom: 2 }),
  compact('list', listCompact, { anatomy: [{ variant: 'list', html: page('list').anatomy[1]!.html }] }),
  compact('tree', treeCompact, { anatomy: [{ variant: 'tree', html: page('tree').anatomy[1]!.html }] }),
  compact('data-table', tableCompact),
  compact('tabs', tabsCompact, {
    zoom: 2, anatomy: [{ variant: 'tabs', html: '<h5-tabs label="Example"><option value="1">Label</option><option value="2">Label</option></h5-tabs>' }],
  }),
  compact('breadcrumbs', breadcrumbsCompact),
  compact('entry-list', entryListCompact),
  compact('tooltip', tooltipCompact),
  compact('badge', badgeCompact),
  compact('tag', tagCompact),
  compact('progress', progressCompact, { controls: page('progress').controls }),
  compact('menu', menuCompact),
  compact('dialog', dialogCompact),
  compact('theme-editor', themeEditorCompact),
];
/** Specifications of the Carbon design, by component. */
const CARBON: Record<string, Design> = { 'badge': carbonBadge, 'tag': carbonTag, 'data-table': carbonDataTable, 'list': carbonList, 'progress': carbonProgress, 'range-slider': carbonRangeSlider, 'slider': carbonSlider, 'tabs': carbonTabs, 'breadcrumbs': carbonBreadcrumbs, 'entry-list': carbonEntryList, 'theme-editor': carbonThemeEditor, 'tree': carbonTree, 'button': carbonButton, 'icon-button': carbonIconButton, 'dialog': carbonDialog, 'chip': carbonChip, 'menu': carbonMenu, 'snackbar': carbonSnackbar, 'tooltip': carbonTooltip, 'area-checkbox': carbonAreaCheckbox, 'area-chip': carbonAreaChip, 'area-file': carbonAreaFile, 'area-radio': carbonAreaRadio, 'area-text': carbonAreaText, 'checkbox': carbonCheckbox, 'field-color': carbonFieldColor, 'field-date-range': carbonFieldDateRange, 'field-date': carbonFieldDate, 'field-file': carbonFieldFile, 'field-number': carbonFieldNumber, 'field-option': carbonFieldOption, 'field-text': carbonFieldText, 'field-time': carbonFieldTime, 'segmented-button': carbonSegmentedButton, 'select': carbonSelect, 'switch': carbonSwitch };
/** Page of the Carbon design: that of compact, with the Carbon specification. */
const carbons: Page[] = compacts.filter((p) => p.component in CARBON).map((p) => ({
  ...p, look: 'carbon', file: `carbon-${p.component}.html`, design: CARBON[p.component]!,
  controls: p.component === 'button' ? `${variants(Object.keys(carbonButton.variants))}\n  ${toggle('h5-checkbox', 'icon', 'Icon')}\n  ${toggle('h5-checkbox', 'tone', 'Destroys')}\n  ${toggle('h5-checkbox', 'toggle', 'Toggle')}` : p.controls,
  anatomy: p.component === 'button' ? [{ ...p.anatomy[0]!, variant: Object.keys(carbonButton.variants)[0]! }] : p.anatomy,
}));
const pages: Record<Look, Page[]> = { material, compact: compacts, carbon: carbons };
/**
 * The page of a component without a design: the markup and controls of Compact, which hold no
 * variant of Material, without what a design specifies.
 */
const headless = compacts.map((p) => ({ ...p, file: prefixed(HEADLESS, `${p.component}.html`) }));
/** The page of a component without a design. */
const headlessOf = (component: string) => headless.find((p) => p.component === component)!.file;
/**
 * A layout is a manager that any element takes (CMP-layout-by-attribute), or a component, the row
 * (CMP-row-with-offsets). No design decides anything of it, so its page is the same in
 * each, but for the theme. So is that of the general field, which holds another component
 * (CMP-field-by-type).
 */
interface UndrawnPage {
  file: string; component: string; title: string; behavior: Behavior;
  /** The tag of one that is a component. */
  tag?: string;
  /** It in use, for the start page. */
  sample: string;
  controls: string; accessibility: string;
}
const field = (id: string, label: string, value = '') => `<h5-field-text id="${id}" label="${label}"${value && ` value="${value}"`}></h5-field-text>`;
const UNDRAWN: Omit<UndrawnPage, 'file'>[] = [
  {
    component: 'field', title: 'General field', tag: 'h5-field', behavior: generalFieldBehavior,
    sample: `<h5-field style="width: 220px" label="A text"></h5-field><h5-field style="width: 220px" type="number" label="A number" value="3"></h5-field><h5-field style="width: 220px" type="date" label="A date"></h5-field>`,
    controls: [
      select('field-type', 'type', Object.keys(TYPES).map((type) => [type, type] as const), 'value="text"'),
      field('field-supporting', 'supporting', 'Supporting text'), toggle('h5-checkbox', 'field-required', 'Required'), toggle('h5-checkbox', 'field-disabled', 'Disabled'),
    ].join('\n  '),
    accessibility: `<p>No role and no focus of its own: screen readers and the keyboard meet the component inside, as if it stood there alone.
Give every field a <code>label</code>. An <code>aria-label</code> on the general field does not reach the component.</p>`,
  },
  {
    component: 'layout-anchor', title: 'Anchor layout', behavior: layoutAnchorBehavior,
    sample: `<div layout="anchor" class="anchored"><div class="item" anchor="top left right">Bar</div>
  <div class="item" anchor="top:48 left bottom">Navigation</div><div class="item" anchor="bottom:8 right:8">Corner</div></div>`,
    controls: ['anchor', 'top', 'right', 'bottom', 'left', 'width', 'height'].map((name) => field(`anchor-${name}`, name, name === 'anchor' ? 'top:16 right:16' : '')).join('\n  '),
    accessibility: `<p>Not a control: no focus and no role. The keyboard and screen readers follow the order of the items in the page, wherever they stand.
An item that scrolls by itself has to be reached with the keyboard: give it <code>tabindex="0"</code> where nothing in it takes the focus.</p>`,
  },
  {
    component: 'layout-column', title: 'Column layout', behavior: layoutColumnBehavior,
    sample: `<div layout="column" class="stacked" gap="8"><div class="item">First</div>
  <div class="item" height="48">48 px high</div><div class="item">Third</div></div>`,
    controls: [field('column-gap', 'gap', '8'), field('column-height', 'height', '160'), field('column-item', 'height of the second item', '48'), toggle('h5-checkbox', 'column-hidden', 'Second item hidden')].join('\n  '),
    accessibility: `<p>No role. The keyboard and screen readers follow the order of the items. While its items are higher than the column, it is a stop of the
Tab key, and the arrow keys scroll it. Nothing scrolls to the side: an item that is wider, such as a table, needs a scroll bar of its own (WCAG 1.4.10).</p>`,
  },
  {
    component: 'row', title: 'Row', tag: 'h5-row', behavior: rowBehavior,
    sample: `<h5-row class="rowed" gap="8"><div class="item" columns="12 sm:8">columns="12 sm:8"</div><div class="item" columns="12 sm:4">columns="12 sm:4"</div>
  <div class="item">Equal</div><div class="item">parts</div><div class="item">without</div><div class="item">columns</div>
  <div class="item" columns="4" offset="8">offset="8"</div></h5-row>`,
    controls: [
      select('row-width', 'Width of the row', [['400', '400 px'], ['600', '600 px, sm'], ['800', '800 px, md'], ['1100', '1100 px, lg']], 'value="600"'),
      field('row-first', 'columns of the first', '12 lg:6'), field('row-others', 'columns of the others', '12 sm:6 lg:3'), field('row-offset', 'offset of the last'), field('row-gap', 'gap', '16'),
      select('row-align', 'align', [['', 'none'], ...['start', 'center', 'end'].map((v) => [v, v] as const)], 'value=""'),
      select('row-justify', 'justify', [['', 'none'], ...['start', 'center', 'end', 'around', 'between', 'evenly'].map((v) => [v, v] as const)], 'value=""'),
    ].join('\n  '),
    accessibility: `<p>No focus and no role. The keyboard and screen readers follow the order of the children in the page, line by line.
In a window enlarged to 400% the row is narrow, so children with <code>columns="12 md:6"</code> stand one below the other (WCAG 1.4.10).</p>`,
  },
];
const undrawnPages = (face: Face): UndrawnPage[] => UNDRAWN.map((l) => ({ ...l, file: prefixed(face, `${l.component}.html`) }));
/** How it is written, such as layout="anchor" or <h5-row>. */
const written = ({ tag, component }: UndrawnPage) => (tag ? `<${tag}>` : `layout="${component.slice('layout-'.length)}"`);

/** The component pages of a design, or those without one. */
const componentPages = (face: Face): Page[] => (face === HEADLESS ? headless : pages[face]);
/** The same with the pages of what no design draws. */
const listed = (face: Face): (Page | UndrawnPage)[] => [...componentPages(face), ...undrawnPages(face)];

/**
 * A picker is a part of the fields, not a component (ARCH-views-render-into-host). Its page
 * shows a field that opens it as its demo, and has no types.
 */
interface PickerPage {
  file: string; picker: string; title: string; look: Look;
  design: Design; behavior: Behavior;
  /** Open fields with the picker. */
  anatomy: Drawing[];
  accessibility: string;
}
const pickersFile = (look: Face) => prefixed(look, 'pickers.html');
const pickerFolder = (picker: string) => `components/shared/pickers/${picker}`;
const OPTIONS = '<optgroup label="Group"><option value="1">Option</option><option value="2">Chosen option with a long text</option></optgroup><option value="3">Option</option>';
const pickerPages: Record<Look, PickerPage[]> = {
  material: [
    {
      file: 'calendar.html', picker: 'calendar', title: 'Calendar', look: 'material', design: calendarDesign, behavior: calendarBehavior,
      anatomy: [{ variant: 'confirm', html: '<h5-field-date class="open" label="Label" value="2025-05-14"></h5-field-date>' }],
      accessibility: '<p>A grid of days. Every day is announced with weekday, month and year, the arrow keys move by day and week. The focus goes to the day that the keyboard is on.</p>',
    },
    {
      file: 'date-range.html', picker: 'date-range', title: 'Date range', look: 'material', design: dateRangePickerDesign, behavior: dateRangePickerBehavior,
      anatomy: [{ variant: 'range', html: '<h5-field-date-range class="open" label="Label" start="2025-05-14" end="2025-05-18"></h5-field-date-range>' }],
      accessibility: '<p>A grid of days, like the calendar. It announces whether the start or the end is chosen next. Every day is announced with weekday, month and year, the arrow keys move by day and week. The focus goes to the day that the keyboard is on.</p>',
    },
    {
      file: 'time-picker.html', picker: 'time-picker', title: 'Time picker', look: 'material', design: timePickerDesign, behavior: timePickerBehavior,
      anatomy: [{ variant: 'dial', html: '<h5-field-time class="open" label="Label" value="14:30" locale="en-US"></h5-field-time>' },
        { variant: 'input', html: '<h5-field-time class="open" mode="input" label="Label" value="14:30" locale="en-US"></h5-field-time>' }],
      accessibility: '<p>The dial is a slider for hours, then minutes: the arrow keys move it by one, Page Up and Page Down by three hours or five minutes. The inputs have their names below them. The focus goes to the dial, or to the hour. The time is a draft until OK.</p>',
    },
    {
      file: 'color-picker.html', picker: 'color-picker', title: 'Color picker', look: 'material', design: colorPickerDesign, behavior: colorPickerBehavior,
      anatomy: [{ variant: 'picker', html: '<h5-field-color class="open" label="Label" value="#6750a4"></h5-field-color>' }],
      accessibility: '<p>The models are radio buttons, the arrow keys choose one. Every value has a native slider and a number with the same name; the slider announces its value with the unit. The focus goes to the first slider, Enter takes the color like OK.</p>',
    },
    {
      file: 'option-list.html', picker: 'option-list', title: 'Option list', look: 'material', design: optionListDesign, behavior: optionListBehavior,
      anatomy: [{ variant: 'list', html: `<h5-select class="open" label="Label" value="2">${OPTIONS}</h5-select>` }],
      accessibility: '<p>A listbox. The focus stays in the input of the field, which names the active option with <code>aria-activedescendant</code>; the screen reader announces it. Groups are named groups of options.</p>',
    },
  ],
  compact: [],
  carbon: [],
};
/** The same pages in the compact design, with its specifications. */
const compactPicker = (picker: string, design: Design, patch: Partial<PickerPage> = {}): PickerPage =>
  ({ ...pickerPages.material.find((p) => p.picker === picker)!, file: `compact-${picker}.html`, look: 'compact', design, ...patch });
pickerPages.compact = [
  compactPicker('calendar', calendarCompact, { anatomy: [{ variant: 'single', html: '<h5-field-date class="open" label="Label" value="2025-05-14"></h5-field-date>' }] }),
  compactPicker('date-range', dateRangePickerCompact),
  compactPicker('time-picker', timePickerCompact),
  compactPicker('color-picker', colorPickerCompact),
  compactPicker('option-list', optionListCompact),
];
const CARBON_PICKERS: Record<string, Design> = { 'calendar': carbonCalendarPicker, 'color-picker': carbonColorPickerPicker, 'date-range': carbonDateRangePicker, 'option-list': carbonOptionListPicker, 'time-picker': carbonTimePickerPicker };
pickerPages.carbon = pickerPages.compact.map((p) => ({ ...p, file: `carbon-${p.picker}.html`, look: 'carbon', design: CARBON_PICKERS[p.picker]! }));
/** The pages of the pickers without a design. */
const headlessPickers = pickerPages.compact.map((p) => ({ ...p, file: prefixed(HEADLESS, `${p.picker}.html`) }));
/** The pages of the pickers of a design, or those without one. */
const pickersOf = (face: Face): PickerPage[] => (face === HEADLESS ? headlessPickers : pickerPages[face]);
/** The fields that open a picker, from their design. */
const usedBy = (face: Face, picker: string) => componentPages(face).filter((p) => p.design.picker === picker);
const THEME_FILES = { material: 'theme.html', compact: 'compact-theme.html', carbon: 'carbon-theme.html' };

/**
 * What a design says of its drawing of a component or a picker, beside the description of the
 * framework: its sections, none where it has no description.
 */
async function drawn(look: Look, category: string, name: string): Promise<Section[]> {
  const own = drawingFile(ROOT, look, category, name);
  if (!own) return [];
  const { intro, sections } = split(`## Intro\n\n${await Bun.file(`${ROOT}${own}`).text()}`, look);
  const all = intro.trim() ? [{ id: 'look', title: 'Look', html: intro }, ...sections] : sections;
  return all.map((x) => ({ ...x, id: `${look}-${x.id}` }));
}

/**
 * A description in Markdown: the first section becomes the introduction, the others remain
 * sections.
 */
function split(text: string, look: Face): { intro: string; sections: Section[] } {
  const [before, ...parts] = text.split(/^## +/m);
  const sections = parts.map((part) => {
    const [title = '', ...body] = part.split('\n');
    const id = title.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-');
    return { id, title: title.trim(), html: markdown(body.join('\n'), look) };
  });
  return { intro: markdown(before ?? '', look) + (sections[0]?.html ?? ''), sections: sections.slice(1) };
}

/** Every class of the components to the class it extends. */
const PARENTS = new Map<string, string>();
for (const path of new Bun.Glob('{components,designs}/**/*.ts').scanSync({ cwd: ROOT })) {
  for (const [, name, base] of (await Bun.file(`${ROOT}${path}`).text()).matchAll(/class (\w+)(?:<[^>{]*>)? extends (\w+)/g)) PARENTS.set(name!, base!);
}

/**
 * What the binding of a component builds on, up to FacetElement. Read from the sources, so it is
 * always right.
 */
async function bases(component: string): Promise<string[]> {
  const [, name] = /export abstract class (\w+)/.exec(await Bun.file(`${ROOT}${folder(component)}/element.ts`).text()) ?? [];
  const chain: string[] = [];
  for (let at = PARENTS.get(name!); at && at !== 'LitElement'; at = PARENTS.get(at)) chain.push(at);
  return chain;
}

/** The first paragraph of "Purpose" in the description of a component. */
async function purpose(component: string, look: Face): Promise<string> {
  const text = await Bun.file(`${ROOT}${folder(component)}/${component}.md`).text();
  const [, first = ''] = /^## +Purpose\n+([\s\S]*?)(?:\n\s*\n|$(?![\s\S]))/m.exec(text) ?? [];
  return markdown(first, look).replace(/^<p>|<\/p>\s*$/g, '');
}

/** Table of components, with what they build on. */
const componentTable = async (list: (Page | UndrawnPage)[], look: Face) => table(['Component', 'Tag', 'Purpose', 'Builds on'], await Promise.all(list.map(async (p) => [
  `<a href="${p.file}">${esc(p.title)}</a>`, code(`<${p.tag}>`), await purpose(p.component, look), (await bases(p.component)).map(code).join(' → '),
])));
/** Table of the layouts. */
const layoutTable = async (list: UndrawnPage[], look: Face) => table(['Layout', 'Markup', 'Purpose'], await Promise.all(list.map(async (p) => [
  `<a href="${p.file}">${esc(p.title)}</a>`, code(written(p)), await purpose(p.component, look),
])));

/** Description of a group, components/<category>/<id>.md. */
const groupText = (category: Category, group: Group) => Bun.file(`${ROOT}components/${category}/${group.id}.md`).text();

/**
 * Page of a category: its description, and the components in it with what they build on, by group.
 */
async function overview(look: Face, category: Category): Promise<string> {
  const { intro, sections } = split(await Bun.file(`${ROOT}components/${category}/${category}.md`).text(), look);
  const tables = category === 'layouts' ? [] : await Promise.all(grouped(listed(look), category).map(async ({ group, pages: list }) => {
    const head = group ? `<h3><a href="${groupFile(look, group)}">${esc(group.title)}</a></h3>${split(await groupText(category, group), look).intro}` : '';
    return head + await componentTable(list, look);
  }));
  return frame({
    look, file: categoryFile(look, category), other: (l) => categoryFile(l, category), title: TITLES[category],
    intro, sections: [category === 'layouts'
      ? { id: 'layouts', title: 'Layouts', html: await layoutTable(undrawnPages(look).filter((p) => CATEGORY[p.component] === category), look) }
      : { id: 'components', title: 'Components', html: tables.join('\n') }, ...sections],
    scripts: [`../${look}.ts`, '../shell.ts'],
  });
}

/** Page of a group: what its components have in common, and the components. */
async function groupPage(look: Face, category: Category, group: Group): Promise<string> {
  const { intro, sections } = split(await groupText(category, group), look);
  const list = grouped(listed(look), category).find((g) => g.group === group)?.pages ?? [];
  return frame({
    look, file: groupFile(look, group), other: (l) => groupFile(l, group), title: group.title,
    intro, sections: [{ id: 'components', title: 'Components', html: await componentTable(list, look) }, ...sections],
    scripts: [`../${look}.ts`, '../shell.ts'],
  });
}

/** Color roles of a variant. Other values, such as a shadow, are not colors. */
const colorRows = (look: Look, variant: string, roles: Record<string, unknown>) => Object.entries(roles)
  .filter(([, role]) => typeof role === 'string')
  .map(([element, role]) => [variant, esc(element), `<i class="swatch" style="background:var(${COLORS[look]}${role})"></i>${code(role)}`]);

/** States that are properties of the component. The others are added by spec.ts. */
const inState = (sample: string, state: string) => {
  const attribute = ({ disabled: 'disabled', error: 'error="Error message"', toggled: 'toggle pressed' } as Record<string, string>)[state];
  return attribute ? sample.replace(/<h5-[a-z-]+/, `$& ${attribute}`) : sample;
};

/** Components for spec.ts to draw on. */
const drawings = (list: Drawing[], zoom = 1) => `<div class="drawings">${list.map((d) =>
  `<figure><div class="canvas" inert data-variant="${d.variant}" data-zoom="${zoom}" style="--zoom: ${zoom}">${d.html}<svg class="spec" aria-hidden="true"></svg></div>${
    list.length > 1 ? `<figcaption>${d.variant}</figcaption>` : ''}</figure>`).join('\n')}</div>`;

/**
 * What a design decides of the accessibility of a component: the size of its target, from its
 * specification, and what the design says of it.
 */
function sized(look: Look, design: Design): string {
  const n = design.minTouchTarget;
  if (!n) return '';
  const own = {
    material: `Minimum touch target: ${n} px.`,
    compact: `Target size: at least ${n} px. Smaller than the 48 px of Material 3, so better suited for a mouse than for touch.`,
    carbon: `Target size: at least ${n} px. Fields and buttons are 40 px high, the size medium of Carbon.`,
  }[look];
  return `<p>${own}</p>`;
}

/** The API of a component: its behavior's state, actions, reactions and rules. */
const api = (behavior: Page['behavior'], reactions = 'Reactions', title = 'API'): Section => ({
  id: 'api', title,
  html: `<h3>State</h3>${entries(['Name', 'Type'], behavior.state, code)}
<h3>Actions</h3>${entries(['Name', 'Description'], behavior.actions)}
<h3>${reactions}</h3>${entries(['Name', 'Description'], behavior.reactions)}
<h3>Rules</h3><ul>${behavior.rules.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>`,
});

/** The component of a page, following its controls. */
const stage = (page: Page, controls = page.controls): Section => demo(`${controls}
  ${'disabled' in page.design.states ? toggle('h5-checkbox', 'disabled', 'Disabled') : ''}`, page.tag);
/** What a demo.ts fills: an element with the tag, which follows the controls. */
const demo = (controls: string, tag: string): Section => ({
  id: 'demo', title: 'Interactive demo',
  html: `<div class="controls">
  ${controls}
</div>
<div class="scroll frame"><div id="stage" data-tag="${tag}"></div></div>`,
});

/** The same component in another design, or without one. */
const counterpart = (page: Page | UndrawnPage) => (l: Face) =>
  listed(l).find((p) => p.component === page.component)?.file ?? categoryFile(l, CATEGORY[page.component]!);

/** Accessibility of a component or a picker, with its keyboard. */
const accessible = (text: string, behavior: Behavior): Section => ({
  id: 'accessibility', title: 'Accessibility',
  html: text + (Object.keys(behavior.keyboard).length ? entries(['Key', 'Effect'], behavior.keyboard) : ''),
});

/** What the framework decides of a component, the same in every design. */
async function shared(page: Page, look: Face): Promise<{ intro: string; sections: Section[] }> {
  const { behavior, design } = page;
  const { intro, sections } = split(await Bun.file(`${ROOT}${folder(page.component)}/${page.component}.md`).text(), look);
  return {
    intro: `<p>${code(`<${page.tag}>`)}</p>\n${intro}`,
    sections: [
      ...sections,
      ...(page.extra ?? []),
      ...(design.picker ? [{
        id: 'picker', title: 'Picker',
        html: `<p>The field opens the ${pickerLink(look, design.picker)}, which has a page of its own.</p>`,
      }] : []),
      accessible(page.accessibility, behavior),
      api(behavior),
    ],
  };
}

/** Page of a component in a design: what the framework decides, and what the design does. */
async function component(page: Page): Promise<string> {
  const { design, look } = page;
  const names = Object.keys(design.variants).filter(page.sample);
  const size = sized(look, design);
  const { intro, sections: framework } = await shared(page, look);
  const own: Section[] = [
    ...await drawn(look, CATEGORY[page.component]!, page.component),
    ...(size ? [{ id: 'target', title: 'Target size', html: size }] : []),
    {
      id: 'types', title: 'Types',
      html: `<div class="types${page.wide ? ' wide' : ''}">${names.map((v) =>
        `<figure>${page.sample(v)}<figcaption>${v}</figcaption></figure>`).join('\n')}</div>`,
    },
    ...(page.samples ?? []),
    {
      id: 'anatomy', title: 'Anatomy',
      html: drawings(page.anatomy, page.zoom) + `<ol class="legend">${design.anatomy.map((a) => `<li>${esc(a.name)}</li>`).join('')}</ol>`,
    },
    {
      id: 'color', title: 'Color',
      html: !Object.values({ ...design.variants, colors: design.colors ?? {} }).some((roles) => Object.keys(roles).length) ? '<p>None.</p>' : `<p>Colors come from the roles ${code(`${COLORS[look]}*`)} in ${code(themeFile(look))}.
Choose a theme in the app bar or <a href="${THEME_FILES[look]}">configure your own</a>.</p>` +
        table(['Variant', 'Element', 'Color role'], [
          ...Object.entries(design.variants).flatMap(([name, roles]) => colorRows(look, code(name), roles)),
          ...Object.entries(design.unpressed ?? {}).flatMap(([name, roles]) => colorRows(look, `${code(name)}, toggle off`, roles)),
          ...Object.entries(design.pressed ?? {}).flatMap(([name, roles]) => colorRows(look, `${code(name)}, toggle on`, roles)),
          ...colorRows(look, 'All variants', design.colors ?? {}),
        ]),
    },
    {
      id: 'states', title: 'States',
      html: names.map((v) => `${names.length > 1 ? `<h3>${v}</h3>` : ''}
<div class="types${page.wide ? ' wide' : ''}" inert>${Object.keys(design.states).map((state) =>
        `<figure data-state="${state}">${inState(page.sample(v), state)}<figcaption>${state}</figcaption></figure>`).join('\n')}</div>`).join('\n') +
        `<h3>Appearance</h3>` + entries(['State', 'Appearance'], design.states),
    },
    {
      id: 'measurements', title: 'Measurements',
      html: drawings(page.measured ?? page.anatomy, page.zoom) + `<p id="result"></p>
<div class="scroll"><table><thead><tr><th>Measurement (px)</th>${
        (page.measured ?? page.anatomy).map((d) => `<th>${d.variant}</th>`).join('')}</tr></thead><tbody id="table"></tbody></table></div>`,
    },
  ];

  return frame({
    look, file: page.file, other: counterpart(page), title: page.title, intro,
    sections: [], parts: { framework, design: [stage(page), ...own] },
    data: `<script type="application/json" id="design">${JSON.stringify(design)}</script>`,
    scripts: [`../${look}.ts`, '../shell.ts', `../../${folder(page.component)}/demo.ts`, '../spec.ts'],
  });
}

/** Page of a component without a design: its demo, and what the framework decides. */
async function headlessPage(page: Page): Promise<string> {
  const { intro, sections } = await shared(page, HEADLESS);
  return frame({
    look: HEADLESS, file: page.file, other: counterpart(page), title: page.title,
    sections: [
      stage(page, page.controls.replace(/<h5-select id="(?:variant|size)".*?<\/h5-select>/gs, '')),
      ...(page.samples ?? []),
      ...sections,
    ],
    intro: `${intro}
<p>Shown without a design, in the colors and controls of the system, also in forced colors. Targets are at least 24 px (WCAG 2.5.8). Most variants and sizes are a design's and look alike here.</p>`,
    scripts: ['../headless.ts', '../shell.ts', `../../${folder(page.component)}/demo.ts`],
  });
}

/** Page of a layout, the same in every design and without one. */
async function undrawnPage(page: UndrawnPage, face: Face): Promise<string> {
  const { intro, sections } = split(await Bun.file(`${ROOT}${folder(page.component)}/${page.component}.md`).text(), face);
  return frame({
    look: face, file: page.file, other: counterpart(page), title: page.title,
    intro: `<p>${code(written(page))}</p>\n${intro}`,
    sections: [demo(page.controls, page.tag ?? 'div'), ...sections, accessible(page.accessibility, page.behavior), api(page.behavior)],
    scripts: [`../${face}.ts`, '../shell.ts', `../../${folder(page.component)}/demo.ts`],
  });
}

/** Link to the page of a picker. */
function pickerLink(face: Face, picker: string): string {
  const page = pickersOf(face).find((p) => p.picker === picker)!;
  return `<a href="${page.file}">${esc(page.title.toLowerCase())}</a>`;
}

/** The same picker in another design, or without one. */
const pickerCounterpart = ({ picker }: PickerPage) => (l: Face) =>
  pickersOf(l).find((p) => p.picker === picker)?.file ?? pickersFile(l);

/** What the framework decides of a picker, and a field that opens it. */
async function sharedPicker(page: PickerPage, look: Face): Promise<{ intro: string; demo: Section; sections: Section[] }> {
  const { behavior, picker } = page;
  const { intro, sections } = split(await Bun.file(`${ROOT}${pickerFolder(picker)}/${picker}.md`).text(), look);
  const fields = usedBy(look, picker).map((p) => `<li><a href="${p.file}">${esc(p.title)}</a> ${code(`<${p.tag}>`)}</li>`).join('');
  return {
    intro: `<p>A part of the fields, not an element: ${code(`${pickerFolder(picker)}/`)}</p>\n${intro}`,
    demo: {
      id: 'demo', title: 'Interactive demo',
      html: `<p>Open the field to see its picker.</p>\n<div class="controls">${page.anatomy[0]!.html.replace(' class="open"', '')}</div>`,
    },
    sections: [
      ...sections,
      { id: 'used', title: 'Used by', html: `<ul>${fields}</ul>` },
      accessible(page.accessibility, behavior),
      api(behavior, 'Reactions to the field', 'Behavior'),
    ],
  };
}

/** Page of a picker without a design. */
async function headlessPicker(page: PickerPage): Promise<string> {
  const { intro, demo, sections } = await sharedPicker(page, HEADLESS);
  return frame({
    look: HEADLESS, file: page.file, other: pickerCounterpart(page), title: page.title,
    intro, sections: [demo, ...sections], scripts: ['../headless.ts', '../shell.ts'],
  });
}

/** Page of a picker in a design, in two parts as that of a component. */
async function pickerPage(page: PickerPage): Promise<string> {
  const { design, look, picker } = page;
  const { intro, demo, sections: framework } = await sharedPicker(page, look);
  const own: Section[] = [
    ...await drawn(look, 'pickers', picker),
    {
      id: 'anatomy', title: 'Anatomy',
      html: `<p>Drawn in a field that opens it.</p>` + drawings(page.anatomy) + `<ol class="legend">${design.anatomy.map((a) => `<li>${esc(a.name)}</li>`).join('')}</ol>`,
    },
    {
      id: 'color', title: 'Color',
      html: `<p>Colors come from the roles ${code(`${COLORS[look]}*`)} in ${code(themeFile(look))}, also for the panel or dialog around it.</p>` +
        table(['Variant', 'Element', 'Color role'], [
          ...Object.entries(design.variants).flatMap(([name, roles]) => colorRows(look, code(name), roles)),
          ...colorRows(look, 'All variants', design.colors ?? {}),
        ]),
    },
    { id: 'states', title: 'States', html: entries(['State', 'Appearance'], design.states) },
    {
      id: 'measurements', title: 'Measurements',
      html: drawings(page.anatomy) + `<p id="result"></p>
<div class="scroll"><table><thead><tr><th>Measurement (px)</th>${
        page.anatomy.map((d) => `<th>${d.variant}</th>`).join('')}</tr></thead><tbody id="table"></tbody></table></div>`,
    },
  ];
  return frame({
    look, file: page.file, other: pickerCounterpart(page), title: page.title, intro,
    sections: [], parts: { framework, design: [demo, ...own] },
    data: `<script type="application/json" id="design">${JSON.stringify(design)}</script>`,
    scripts: [`../${look}.ts`, '../shell.ts', '../spec.ts'],
  });
}

/** Overview of the pickers of a design, or without one. */
async function pickerOverview(look: Face): Promise<string> {
  const { intro, sections } = split(await Bun.file(`${ROOT}components/shared/pickers/pickers.md`).text(), look);
  const rows = await Promise.all(pickersOf(look).map(async (p) => {
    const text = await Bun.file(`${ROOT}${pickerFolder(p.picker)}/${p.picker}.md`).text();
    const [, first = ''] = /^## +Purpose\n+([\s\S]*?)(?:\n\s*\n|$)/m.exec(text) ?? [];
    return [`<a href="${p.file}">${esc(p.title)}</a>`, markdown(first, look).replace(/^<p>|<\/p>\s*$/g, ''), usedBy(look, p.picker).map((f) => `<a href="${f.file}">${esc(f.title)}</a>`).join(', ')];
  }));
  return frame({
    look, file: pickersFile(look), other: pickersFile, title: 'Pickers',
    intro, sections: [{ id: 'pickers', title: 'Pickers', html: table(['Picker', 'Purpose', 'Used by'], rows) }, ...sections],
    scripts: [`../${look}.ts`, '../shell.ts'],
  });
}

/** Text color role that belongs on a role used as background. */
function textRole(role: string): string {
  if (role === 'inverse-on-surface') return 'inverse-surface';
  if (role === 'inverse-surface') return 'inverse-on-surface';
  if (role === 'inverse-primary') return 'inverse-surface';
  if (role === 'on-surface-variant' || role.startsWith('outline')) return role === 'outline-variant' ? 'on-surface' : 'surface';
  if (role.startsWith('on-')) return role.slice(3);
  if (role.startsWith('surface')) return 'on-surface';
  return ROLES.includes(`on-${role}`) ? `on-${role}` : '';
}

/**
 * Field of a color scheme. text: role of the text on it. theme-page.ts adds palette, tone and
 * value.
 */
const colorCell = (look: Look, role: string, text: string, size = '') => `<button type="button" class="cell ${size}" data-role="${role}" data-name="${label(role)}"
  style="background:var(${COLORS[look]}${role});color:${text ? `var(${COLORS[look]}${text})` : '#fff'}"><span>${label(role)}</span><span class="origin"><code></code><small></small></span></button>`;

interface ThemePage {
  intro: string; fields: string; samples: string; scheme: string; palettes: readonly string[]; about: string;
  /** What a tone is. */
  scale?: string;
}
/** What the theme pages of all designs have in common. */
async function theme(look: Look, { intro, fields, samples, scheme, palettes, about, scale = 'A tone is the lightness of a color, from 0 (black) to 100 (white).' }: ThemePage): Promise<string> {
  const css = await Bun.file(`${ROOT}${themeFile(look)}`).text();
  return frame({
    look, file: THEME_FILES[look], other: (l) => (l === HEADLESS ? headlessOf('theme-editor') : THEME_FILES[l]), title: 'Theme', scripts: [`../${look}.ts`, '../theme-page.ts'],
    data: `<h5-dialog id="confirm-delete" alert headline="Delete theme?">
  <p>The theme "<span id="delete-name"></span>" is removed from this browser. This cannot be undone.</p>
  <h5-button slot="actions" variant="text" value="" autofocus>Cancel</h5-button>
  <h5-button slot="actions" variant="text" value="delete">Delete</h5-button>
</h5-dialog>`,
    intro: `${intro}\n<p>Saved themes can be selected on every page of the ${NAMES[look]} design.</p>`,
    sections: [
      {
        id: 'configure', title: 'Configure',
        html: `<form id="config">
${fields}
  <h5-field-text id="name" label="Theme name" required maxlength="40"></h5-field-text>
  <div class="controls">
    <h5-button type="submit" variant="filled">Save theme</h5-button>
    <h5-button variant="outlined" id="discard">Discard changes</h5-button>
    <h5-button variant="text" id="delete" hidden>Delete theme</h5-button>
  </div>
  <p id="status" role="status"></p>
</form>`,
      },
      { id: 'preview', title: 'Preview', html: `<div class="controls">${samples}</div>` },
      {
        id: 'roles', title: 'Color scheme',
        html: `<p>Every color is a tone of a <a href="#palettes">tonal palette</a>, shown at the bottom right. Select a color to copy its hex value.</p>\n<div class="scheme"><h3 id="scheme-title">Scheme</h3>\n${scheme}\n</div>`,
      },
      {
        id: 'palettes', title: 'Tonal palettes',
        html: `<p>${about} ${scale} The marked tones are used in the current light or dark mode.</p>
${
          palettes.map((name) => `<h3>${label(name)}</h3>\n<div class="palette" data-palette="${name}"></div>`).join('\n')}`,
      },
      {
        id: 'css', title: 'CSS export',
        html: `<p>To make a theme available to everyone, replace ${code(themeFile(look))} with this file.</p>
<div class="controls"><h5-menu id="export-menu"><h5-button slot="trigger" variant="outlined">Export</h5-button>
  <option value="copy">Copy CSS</option><option value="download">Download ${look}.css</option></h5-menu></div>
<pre id="export" tabindex="0">${esc(css)}</pre>`,
      },
    ],
  });
}
/** A sample of every variant of the pages. */
const samplesOf = (list: Page[]) => list.flatMap((p) => Object.keys(p.design.variants).map(p.sample)).join('\n');
/** Without the theme editor, as the theme page has its own settings. */
const samples = (look: Look) => samplesOf(pages[look].filter((p) => p.component !== 'theme-editor'));

/**
 * Start page of a design, or without one: every component by category, under its name
 * with a link to its page, in its variants. catalog/samples.ts fills the samples that HTML cannot,
 * and keeps the theme editor to its own sample.
 */
function startPage(face: Face): string {
  const theme = face === HEADLESS ? '' : ` The <a href="${THEME_FILES[face]}">theme page</a> configures its colors.`;
  const block = (p: Page | UndrawnPage) => `<div class="sample" data-component="${p.component}"><h3><a href="${p.file}">${esc(p.title)}</a></h3>
<div class="controls">${'design' in p ? samplesOf([p]) : p.sample}</div></div>`;
  return frame({
    look: face, file: startFile(face), other: startFile, title: 'Overview',
    intro: face === HEADLESS
      ? '<p>Every component without a design, as the framework draws it, in the colors and controls of the system.</p>'
      : `<p>Every component of the ${NAMES[face]} design, in its variants.${theme}</p>`,
    sections: (Object.entries(CATEGORIES) as [Category, string][]).map(([category, name]) => ({
      id: category, title: name,
      html: `<div class="samples">${grouped(listed(face), category).flatMap((g) => g.pages).map(block).join('\n')}</div>`,
    })),
    scripts: [`../${face}.ts`, '../shell.ts', '../samples.ts'],
  });
}

function materialTheme(): ThemePage {
  const cell = (role: string, size = '') => colorCell('material', role, textRole(role), size);
  const row = (...roles: string[]) => `<div class="row">${roles.map((r) => cell(r, 'tall')).join('')}</div>`;
  const accent = (n: string) => `<div class="stack">${cell(n, 'tall')}${cell(`on-${n}`)}<i></i>${cell(`${n}-container`, 'tall')}${cell(`on-${n}-container`)}</div>`;
  /** Arrangement as in the Material Theme Builder. */
  const scheme = `<div class="accents">${['primary', 'secondary', 'tertiary'].map(accent).join('\n')}</div>
<div class="accents">${['error', 'success', 'warning'].map(accent).join('\n')}</div>
<div class="stack">${row('surface-dim', 'surface', 'surface-bright')}<i></i>
${row('surface-container-lowest', 'surface-container-low', 'surface-container', 'surface-container-high', 'surface-container-highest')}<i></i>
<div class="row">${['on-surface', 'on-surface-variant', 'outline', 'outline-variant'].map((r) => cell(r)).join('')}</div></div>
<div class="stack">${cell('inverse-surface', 'tall')}${cell('inverse-on-surface')}<i></i>${cell('inverse-primary')}<i></i>
<div class="row apart">${cell('scrim')}${cell('shadow')}</div></div>`;
  return {
    scheme, samples: samples('material'), palettes: PALETTES,
    about: 'The palettes are computed from the source color, or from your own colors. Shown are the steps of ten, some surfaces use tones in between.',
    intro: `<p>All color roles for light and dark are computed from one source color, following the
<a href="https://material-foundation.github.io/material-theme-builder/">Material Theme Builder</a>.</p>`,
    fields: `  <div class="fields">
    <h5-field-color id="source" label="Source color" required></h5-field-color>
    ${select('style', 'Style', Object.entries(STYLES).map(([value, [label]]) => [value, label] as const))}
    ${select('contrast', 'Contrast', CONTRASTS.map(([label, level]) => [String(level), label] as const))}
  </div>
  <fieldset><legend>Own colors (optional, otherwise derived from the source color)</legend><div class="fields">
${OVERRIDES.map((key) => `    <div>${toggle('h5-checkbox', `own-${key}`, label(key))}
      <h5-field-color id="own-${key}-color" label="${label(key)} color" required disabled></h5-field-color></div>`).join('\n')}
  </div></fieldset>`,
  };
}

/** Compact has no primary, secondary and tertiary colors: one accent, the rest is gray. */
function compactTheme(): ThemePage {
  const row = (title: string, ...roles: [role: string, text: string][]) =>
    `<div><h4>${title}</h4><div class="row">${roles.map(([role, text]) => colorCell('compact', role, text, 'tall')).join('')}</div></div>`;
  return {
    samples: samples('compact'), palettes: COMPACT_PALETTES,
    about: 'Accent has hue and strength of the accent color, neutral has the tint of the grays. Error, success and warning are the same in all themes. Shown are the steps of ten, the three surfaces and the lines and controls on them use tones in between.',
    intro: `<p>A compact theme has two settings: one accent color and the tint of the grays. There are no secondary or tertiary colors.
Every color role is a fixed tone of a palette, so contrasts stay the same in every theme. The accent color is adjusted to its tone.
There are three surfaces: <code>sunken</code> below the page, such as a side bar, <code>surface</code> for the page, and <code>container</code> for panels,
cards, dialogs and menus on it. In dark mode they get lighter in this order.</p>`,
    fields: `  <div class="fields">
    <h5-field-color id="accent" label="Accent color" required></h5-field-color>
    ${select('neutral', 'Grays', Object.entries(NEUTRALS).map(([value, [label]]) => [value, label] as const))}
  </div>`,
    scheme: [
      row('Accent', ['accent', 'on-accent'], ['accent-strong', 'on-accent'], ['on-accent', 'accent-strong']),
      row('Surfaces', ['sunken', 'on-surface'], ['surface', 'on-surface'], ['container', 'on-surface']),
      row('On surfaces', ['raised', 'on-surface'], ['fill', 'on-surface'], ['on-surface', 'surface']),
      row('Text', ['on-surface', 'surface'], ['on-surface-muted', 'surface']),
      row('States', ['error', 'surface'], ['error-strong', 'on-error'], ['success', 'surface'], ['warning', 'surface']),
      row('Lines and controls', ['outline', 'on-surface'], ['outline-strong', 'on-accent'], ['track', 'on-accent']),
    ].join('\n'),
  };
}

/**
 * Carbon has fixed steps of the IBM palette for every role: the theme chooses the accent family and
 * the pair of Carbon themes.
 */
function carbonTheme(): ThemePage {
  const row = (title: string, ...roles: [role: string, text: string][]) =>
    `<div><h4>${title}</h4><div class="row">${roles.map(([role, text]) => colorCell('carbon', role, text, 'tall')).join('')}</div></div>`;
  return {
    samples: samples('carbon'), palettes: CARBON_PALETTES,
    about: 'Accent is the family of the accent color, the others are the same in all themes.',
    scale: carbonThemes.scale,
    intro: `<p>A Carbon theme has two settings: the color family of the accent, and the pair of Carbon themes for light and dark mode:
White and Gray 100, or Gray 10 and Gray 90. Every color role is a fixed step of the
<a href="https://carbondesignsystem.com/elements/color/overview/">IBM color palette</a>, as in the themes of Carbon.</p>`,
    fields: `  <div class="fields">
    ${select('accent', 'Accent', Object.entries(ACCENTS))}
    ${select('pairing', 'Themes', Object.entries(PAIRINGS))}
  </div>`,
    scheme: [
      row('Backgrounds', ['background', 'text-primary'], ['layer', 'text-primary'], ['layer-accent', 'text-primary'], ['field', 'text-primary'], ['background-inverse', 'text-inverse']),
      row('Text', ['text-primary', 'background'], ['text-secondary', 'background'], ['text-helper', 'background'], ['text-placeholder', 'background'],
        ['text-disabled', 'background'], ['text-error', 'background'], ['text-on-color', 'button-primary'], ['text-inverse', 'background-inverse']),
      row('Interactive', ['interactive', 'text-on-color'], ['focus', 'background'], ['focus-inset', 'text-primary'], ['link', 'background'], ['highlight', 'text-primary']),
      row('Buttons', ['button-primary', 'text-on-color'], ['button-secondary', 'text-on-color'], ['button-tertiary', 'background'], ['button-danger-primary', 'text-on-color']),
      row('Borders and controls', ['border-subtle', 'text-primary'], ['border-strong', 'text-on-color'], ['toggle-off', 'text-on-color']),
      row('Support', ['support-error', 'text-on-color'], ['support-success', 'text-on-color'], ['support-warning', 'text-inverse']),
    ].join('\n'),
  };
}

/**
 * Applies the stored theme before the first paint, so that changing pages does not flash. See
 * shell.ts. Runs in the body: only then is the theme placed after the bundled stylesheet and
 * overrides it.
 */
const EARLY = `<script>try {
  const s = JSON.parse(localStorage.getItem('h5-catalog') || '{}'), root = document.documentElement;
  if (s.mode) root.style.colorScheme = s.mode;
  const css = ((s.themes || { material: s })[root.dataset.design] || {}).css;
  if (css) document.head.append(Object.assign(document.createElement('style'), { id: 'theme-css', textContent: css }));
} catch {}</script>`;

/**
 * Closes the categories of the navigation that were closed on another page, before the first paint.
 * Not the one of the current page. shell.ts stores them.
 */
const COLLAPSED = `<script>try {
  const closed = JSON.parse(localStorage.getItem('h5-catalog') || '{}').collapsed || [];
  for (const c of document.querySelectorAll('#navigation .category')) {
    if (!closed.includes(c.dataset.category) || c.querySelector('[aria-current]')) continue;
    c.querySelector('ul').hidden = true;
    c.querySelector('.expand').setAttribute('aria-expanded', 'false');
  }
} catch {}</script>`;

/** Start page: the overview of the design that was selected last. */
const START = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>h5 catalog</title>
<script>
  let design;
  try { design = JSON.parse(localStorage.getItem('h5-catalog') || '{}').design; } catch {}
  location.replace({ material: '${startFile('material')}', carbon: '${startFile('carbon')}', headless: '${startFile(HEADLESS)}' }[design] || '${startFile('compact')}');
</script></head><body><a href="${startFile('compact')}">HiveVM Facet</a></body></html>`;

interface Frame {
  look: Face; data?: string; file: string;
  /** The same page in a design, or the page that comes closest. */
  other: (look: Face) => string;
  /** What the framework decides and what the design does, each in a tab. */
  parts?: Record<Part, Section[]>;
  title: string; intro: string; sections: Section[]; scripts: string[];
}
const partName = (part: Part, look: Face) => (part === 'framework' ? 'Framework' : NAMES[look]);

/**
 * The two parts of a page in tabs, of which shell.ts shows the one chosen last. A note says what
 * the part is.
 */
function tabs(parts: Record<Part, Section[]>, look: Face): string {
  const note = { framework: 'The same in every design.', design: `What the ${NAMES[look]} design decides.` };
  return `<h5-tabs id="parts" label="Framework or design" value="design">
${PARTS.map((part) => `<option value="${part}">${partName(part, look)}</option>`).join('')}
${PARTS.map((part) => `<div slot="${part}"><p class="decides">${note[part]}</p>\n${parts[part].map(section).join('\n')}</div>`).join('\n')}
</h5-tabs>`;
}

const section = (s: Section) => `<section id="${s.id}"><h2>${s.title}</h2>\n${s.html}</section>`;

function frame({ look, data = '', file, other, parts, title, intro, sections, scripts }: Frame): string {
  const anchor = (p: { file: string; title: string }) => `<a href="${p.file}"${p.file === file ? ' aria-current="page"' : ''}>${p.title}</a>`;
  const link = (p: { file: string; title: string }) => `<li>${anchor(p)}</li>`;
  const entry = (s: Section) => `<li><a href="#${s.id}">${s.title}</a></li>`;
  return `<!doctype html>
<html lang="en" data-design="${look}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>h5 catalog: ${title} (${NAMES[look]})</title>
${look === HEADLESS ? '' : `<link rel="stylesheet" href="../../${themeFile(look)}">\n`}<link rel="stylesheet" href="../style.css">
</head><body>
${EARLY}
<a class="skip" href="#main">Skip to content</a>
<header class="app-bar">
  <h5-tooltip id="menu-tooltip" text="Menu"><h5-icon-button id="menu" aria-label="Menu" aria-controls="navigation" aria-expanded="false">${MENU_ICON}</h5-icon-button></h5-tooltip>
  <a class="brand" href="${startFile(look)}">HiveVM Facet</a>
  <h5-segmented-button id="design-switch" label="Design" ${FACES.map((l) => `data-${l}="${other(l)}"`).join(' ')}>
    ${Object.entries(NAMES).map(([value, name]) => `<option value="${value}">${name}</option>`).join('')}
  </h5-segmented-button>
  ${look === HEADLESS ? '' : '<h5-select id="theme" variant="outlined" label="Theme"></h5-select>'}
  <h5-segmented-button id="mode" label="Color mode">
    <option value="light">Light</option><option value="dark">Dark</option><option value="light dark">System</option>
  </h5-segmented-button>
</header>
<div class="body">
  <nav id="navigation" class="drawer" aria-label="Catalog">
    <ul class="start">${link({ file: startFile(look), title: 'Overview' })}${look === HEADLESS ? '' : link({ file: THEME_FILES[look], title: 'Theme' })}</ul>
    ${(Object.entries(CATEGORIES) as [Category, string][]).map(([category, name]) => `<div class="category" data-category="${category}">
      <div class="category-head"><h2>${anchor({ file: categoryFile(look, category), title: name })}</h2>
        <button type="button" class="expand" aria-expanded="true" aria-controls="nav-${category}" aria-label="Pages in ${name}"></button></div>
      <ul id="nav-${category}">${grouped(listed(look), category).map(({ group, pages: list }) => (group
        ? `<li class="group">${anchor({ file: groupFile(look, group), title: group.title }).replace('<a ', `<a class="group-title" id="nav-${group.id}" `)}<ul aria-labelledby="nav-${group.id}">${list.map(link).join('')}</ul></li>`
        : list.map(link).join(''))).join('')}</ul></div>`).join('\n    ')}
    <div class="category" data-category="pickers">
      <div class="category-head"><h2>${anchor({ file: pickersFile(look), title: 'Pickers' })}</h2>
        <button type="button" class="expand" aria-expanded="true" aria-controls="nav-pickers" aria-label="Pages in Pickers"></button></div>
      <ul id="nav-pickers">${pickersOf(look).map(link).join('')}</ul></div>
    ${COLLAPSED}
  </nav>
  <div id="scrim" class="scrim"></div>
  <main id="main" class="pane content" tabindex="-1"><div class="column">
    <h1>${title}</h1>
    ${intro}
    ${sections.map(section).join('\n')}
    ${parts ? tabs(parts, look) : ''}
  </div></main>
  <nav class="pane toc" aria-label="On this page">
    <p>On this page:</p>
    <h2>${title}</h2>
    <ul>${sections.map(entry).join('')}${parts ? PARTS.map((part) =>
      `<li class="part" data-part="${part}">${partName(part, look)}<ul>${parts[part].map(entry).join('')}</ul></li>`).join('') : ''}</ul>
  </nav>
</div>
<h5-snackbar id="snackbar"></h5-snackbar>
${data}
${scripts.map((src) => `<script type="module" src="${src}"></script>`).join('\n')}
</body></html>`;
}

/** Every page of the catalog, by file name. */
export const files: Record<string, string> = {
  'index.html': START,
  [THEME_FILES.material]: await theme('material', materialTheme()),
  [THEME_FILES.compact]: await theme('compact', compactTheme()),
  [THEME_FILES.carbon]: await theme('carbon', carbonTheme()),
};
for (const page of Object.values(pages).flat()) files[page.file] = await component(page);
for (const page of headless) files[page.file] = await headlessPage(page);
for (const face of FACES) for (const page of undrawnPages(face)) files[page.file] = await undrawnPage(page, face);
for (const page of Object.values(pickerPages).flat()) files[page.file] = await pickerPage(page);
for (const page of headlessPickers) files[page.file] = await headlessPicker(page);
for (const face of FACES) files[pickersFile(face)] = await pickerOverview(face);
for (const face of FACES) files[startFile(face)] = startPage(face);
for (const look of FACES) for (const category of Object.keys(CATEGORIES) as Category[]) {
  files[categoryFile(look, category)] = await overview(look, category);
  for (const group of GROUPS[category] ?? []) files[groupFile(look, group)] = await groupPage(look, category, group);
}
export const fileNames = Object.keys(files);

/** Writes the pages to catalog/.out/, for the build and the dev server; a test only reads them. */
export async function write() {
  // Pages of earlier versions would end up in the demo build.
  await rm(new URL('.out/', import.meta.url), { recursive: true, force: true });
  for (const [file, html] of Object.entries(files)) await Bun.write(new URL(`./.out/${file}`, import.meta.url), html);
}
if (import.meta.main) await write();
