/**
 * The pages of the screen reader check (items.ts): the bundles of the designs, built as for a release, and /<design>/<item>.html.
 * Nothing else is served.
 *   bun test/screen-reader/serve.ts build <dir>   builds the bundles into dir. The workflow does it on Linux, as the build expects
 *                                                 its paths, and gives them to the runners of macOS and Windows.
 *   bun test/screen-reader/serve.ts <port>        serves the bundles of FACET_BUNDLES, or builds them first into a temporary folder.
 *                                                 Playwright starts it as its web server (playwright.config.ts).
 */
import { rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { buildBrowser } from '../../build/browser';
import { version } from '../../package.json';
import { DESIGNS, ITEMS, pageOf, type Design } from './items';

async function build(out: string) {
  await rm(out, { recursive: true, force: true });
  await Promise.all(DESIGNS.map((d) => buildBrowser(d, `${out}/${d}`, `${import.meta.dir}/../..`, version)));
}

if (process.argv[2] === 'build') {
  await build(process.argv[3]!);
} else {
  const port = Number(process.argv[2] ?? 4173);
  let out = process.env.FACET_BUNDLES;
  if (!out) await build(out = `${tmpdir()}/facet-screen-reader`);
  Bun.serve({ port, async fetch(req) {
    const path = decodeURIComponent(new URL(req.url).pathname);
    const page = /^\/(\w+)\/(\d+)\.html$/.exec(path), item = page && ITEMS.find((i) => i.id === Number(page[2]));
    if (page && item && (DESIGNS as readonly string[]).includes(page[1]!))
      return new Response(pageOf(item, page[1] as Design), { headers: { 'content-type': 'text/html; charset=utf-8' } });
    if (path === '/') return new Response('facet screen reader check');
    if (path.includes('..')) return new Response('', { status: 404 });
    const file = Bun.file(`${out}${path}`);
    return (await file.exists()) ? new Response(file) : new Response('', { status: 404 });
  } });
  console.log(`facet screen reader check on http://localhost:${port}/, bundles of ${out}`);
}
