/**
 * Material 3 as a design plugin (ARCH-framework-and-designs): an entry per component that has moved
 * to the plugin.
 */
import type { Design } from '../../components/shared/design';
import { button } from './actions/button';
import { iconButton } from './actions/icon-button';
import { badge } from './others/badge';
import { checkbox } from './values/checkbox';
import { toggleSwitch } from './values/switch';
import { segmentedButton } from './values/segmented-button';
import { areaCheckbox } from './values/area-checkbox';
import { areaRadio } from './values/area-radio';
import { slider } from './values/slider';
import { rangeSlider } from './values/range-slider';
import { progress } from './values/progress';
import { fieldText } from './values/field-text';
import { areaText } from './values/area-text';
import { fieldNumber } from './values/field-number';
import { fieldFile } from './values/field-file';
import { areaFile } from './values/area-file';
import { chip } from './others/chip';
import { fieldDate } from './values/field-date';
import { fieldTime } from './values/field-time';
import { fieldColor } from './values/field-color';
import { fieldDateRange } from './values/field-date-range';
import { select } from './values/select';
import { fieldOption } from './values/field-option';
import { areaChip } from './values/area-chip';
import { menu } from './others/menu';
import { list } from './views/list';
import { tree } from './views/tree';
import { dataTable } from './views/data-table';
import { dialog } from './containers/dialog';
import { tabs } from './containers/tabs';
import { breadcrumbs } from './navigation/breadcrumbs';
import { entry, entryGroup, entryList } from './navigation/entry-list';
import { tooltip } from './others/tooltip';
import { tag } from './others/tag';
import { snackbar } from './others/snackbar';
import { themeEditor } from './others/theme-editor';

export const material: Design = { button, 'icon-button': iconButton, badge, checkbox, switch: toggleSwitch, 'segmented-button': segmentedButton, 'area-checkbox': areaCheckbox, 'area-radio': areaRadio, slider, 'range-slider': rangeSlider, progress, 'field-text': fieldText, 'area-text': areaText, 'field-number': fieldNumber, 'field-file': fieldFile, 'area-file': areaFile, chip, 'field-date': fieldDate, 'field-time': fieldTime, 'field-color': fieldColor, 'field-date-range': fieldDateRange, select, 'field-option': fieldOption, 'area-chip': areaChip, menu, list, tree, 'data-table': dataTable, dialog, tabs, breadcrumbs, 'entry-list': entryList, entry, 'entry-group': entryGroup, tooltip, tag, snackbar, 'theme-editor': themeEditor };
