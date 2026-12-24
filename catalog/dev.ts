/** Generates the catalog pages and serves them with reload on changes. */
import { fileNames } from './generate';

const routes: Record<string, Bun.HTMLBundle> = {};
for (const file of fileNames) routes[`/${file}`] = (await import(`./.out/${file}`)).default;
routes['/'] = routes['/index.html']!;

const server = Bun.serve({ port: 3001, development: true, routes });
console.log(`Catalog: ${server.url}`);
