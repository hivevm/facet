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
const theme = (await import('./.out/theme.html')).default;

const server = Bun.serve({
  port: 3001,
  development: true,
  routes: {
    '/': button, '/index.html': button, '/icon-button.html': iconButton, '/segmented-button.html': segmentedButton,
    '/text-field.html': textField,
    '/select.html': select, '/color-field.html': colorField,
    '/snackbar.html': snackbar, '/checkbox.html': checkbox, '/switch.html': switchPage, '/theme.html': theme,
  },
});
console.log(`Catalog: ${server.url}`);
