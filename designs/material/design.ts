/**
 * Material 3 as a design plugin (ARCH-framework-and-designs): an entry per component.
 */
import type { Design } from '../../components/shared/design';
import { button } from './controls/button';
import { iconButton } from './controls/icon-button';
import { badge } from './controls/badge';
import { checkbox } from './controls/checkbox';
import { toggleSwitch } from './controls/switch';
import { segmentedButton } from './controls/segmented-button';
import { areaCheckbox } from './controls/area-checkbox';
import { areaRadio } from './controls/area-radio';
import { slider } from './controls/slider';
import { rangeSlider } from './controls/range-slider';
import { progress } from './controls/progress';
import { fieldText } from './controls/field-text';
import { areaText } from './controls/area-text';
import { fieldNumber } from './controls/field-number';
import { fieldFile } from './controls/field-file';
import { areaFile } from './controls/area-file';
import { chip } from './controls/chip';
import { fieldDate } from './controls/field-date';
import { fieldTime } from './controls/field-time';
import { fieldColor } from './controls/field-color';
import { fieldDateRange } from './controls/field-date-range';
import { select } from './controls/select';
import { fieldOption } from './controls/field-option';
import { areaChip } from './controls/area-chip';
import { menu } from './widgets/menu';
import { list } from './views/list';
import { tree } from './views/tree';
import { dataTable } from './views/data-table';
import { dialog } from './containers/dialog';
import { tabs } from './containers/tabs';
import { breadcrumbs } from './widgets/breadcrumbs';
import { entry, entryGroup, entryList } from './widgets/entry-list';
import { tooltip } from './widgets/tooltip';
import { tag } from './controls/tag';
import { snackbar } from './widgets/snackbar';
import { themeEditor } from './widgets/theme-editor';
import { layoutAnchor } from './layouts/layout-anchor';
import { layoutColumn } from './layouts/layout-column';

export const material: Design = { button, 'icon-button': iconButton, badge, checkbox, switch: toggleSwitch, 'segmented-button': segmentedButton, 'area-checkbox': areaCheckbox, 'area-radio': areaRadio, slider, 'range-slider': rangeSlider, progress, 'field-text': fieldText, 'area-text': areaText, 'field-number': fieldNumber, 'field-file': fieldFile, 'area-file': areaFile, chip, 'field-date': fieldDate, 'field-time': fieldTime, 'field-color': fieldColor, 'field-date-range': fieldDateRange, select, 'field-option': fieldOption, 'area-chip': areaChip, menu, list, tree, 'data-table': dataTable, dialog, tabs, breadcrumbs, 'entry-list': entryList, entry, 'entry-group': entryGroup, tooltip, tag, snackbar, 'theme-editor': themeEditor, 'layout-anchor': layoutAnchor, 'layout-column': layoutColumn };
