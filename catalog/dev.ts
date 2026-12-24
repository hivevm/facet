/** Generates the catalog pages and serves them with reload on changes. */
import './generate';

const button = (await import('./.out/index.html')).default;
const iconButton = (await import('./.out/icon-button.html')).default;
const segmentedButton = (await import('./.out/segmented-button.html')).default;
const textField = (await import('./.out/text-field.html')).default;
const select = (await import('./.out/select.html')).default;
const colorField = (await import('./.out/color-field.html')).default;
const snackbar = (await import('./.out/snackbar.html')).default;
const checkbox = (await import('./.out/checkbox.html')).default;
const switchPage = (await import('./.out/switch.html')).default;
const compactButton = (await import('./.out/compact-button.html')).default;
const compactIconButton = (await import('./.out/compact-icon-button.html')).default;
const compactSegmentedButton = (await import('./.out/compact-segmented-button.html')).default;
const compactTextField = (await import('./.out/compact-text-field.html')).default;
const compactSelect = (await import('./.out/compact-select.html')).default;
const compactColorField = (await import('./.out/compact-color-field.html')).default;
const compactSnackbar = (await import('./.out/compact-snackbar.html')).default;
const compactCheckbox = (await import('./.out/compact-checkbox.html')).default;
const compactSwitch = (await import('./.out/compact-switch.html')).default;
const theme = (await import('./.out/theme.html')).default;

const server = Bun.serve({
  port: 3001,
  development: true,
  routes: {
    '/': button, '/index.html': button, '/icon-button.html': iconButton, '/segmented-button.html': segmentedButton,
    '/text-field.html': textField,
    '/select.html': select, '/color-field.html': colorField,
    '/snackbar.html': snackbar, '/checkbox.html': checkbox, '/switch.html': switchPage, '/theme.html': theme,
    '/compact-button.html': compactButton, '/compact-icon-button.html': compactIconButton,
    '/compact-segmented-button.html': compactSegmentedButton, '/compact-switch.html': compactSwitch,
    '/compact-text-field.html': compactTextField, '/compact-select.html': compactSelect, '/compact-checkbox.html': compactCheckbox,
    '/compact-color-field.html': compactColorField, '/compact-snackbar.html': compactSnackbar,
  },
});
console.log(`Catalog: ${server.url}`);
