/** Generates the catalog pages and serves them with reload on changes. */
import './generate';

const button = (await import('./.out/index.html')).default;
const textField = (await import('./.out/text-field.html')).default;
const theme = (await import('./.out/theme.html')).default;

const server = Bun.serve({
  port: 3001,
  development: true,
  routes: { '/': button, '/index.html': button, '/text-field.html': textField, '/theme.html': theme },
});
console.log(`Catalog: ${server.url}`);
