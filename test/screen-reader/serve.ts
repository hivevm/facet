/**
 * The pages of the screen reader check (items.ts): the bundles of the designs, built as for a
 * release, and /<design>/<item>.html. Nothing else is served.
 *   bun test/screen-reader/serve.ts build <dir>
 *     builds the bundles into dir. The workflow does it on Linux, as the build expects its paths,
 *     and gives them to the runners of macOS and Windows.
 *   bun test/screen-reader/serve.ts <port>
 *     serves the bundles of FACET_BUNDLES, or builds them first into a temporary folder.
 *     Playwright starts it as its web server (playwright.config.ts). Its first page lists each
 *     item with its steps and what has to be said, for a check by hand (README.md).
 */
import { rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { buildBrowser } from '../../build/browser';
import { version } from '../../package.json';
import { DESIGNS, ITEMS, pageOf, type Design, type Step } from './items';

const escape = (text: string) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const stepOf = (step: Step) => 'press' in step ? `press ${step.press}` : 'type' in step ? `type "${step.type}"`
  : `the reading key ${step.next} times (NVDA: Down arrow, VoiceOver: VO+Right arrow)`;

/**
 * The list for a check by hand: each item, a link to its page in each design, its steps, and what
 * has to be said, from items.ts.
 */
const index = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>facet screen reader check</title></head><body>
<h1>facet screen reader check</h1>
<p>Open a page, move the screen reader to the button "Start", do the steps, and listen.</p>
${ITEMS.map((item) => `<h2>${item.id}. ${escape(item.title)}</h2>
<p>${DESIGNS.map((d) => `<a href="/${d}/${item.id}.html">${d}</a>`).join(' · ')}</p>
<p>Steps: ${item.steps.map((step) => escape(stepOf(step))).join(', ')}</p>
<ul>${item.expect.map((e) => `<li>${'said' in e ? 'Said' : 'Not said'}: ${escape(e.why)}${Object.entries(e.except ?? {}).filter(([k]) => k !== 'virtual')
  .map(([k, why]) => `<br>Not by ${k}: ${escape(why)}`).join('')}</li>`).join('')}</ul>`).join('\n')}
</body></html>`;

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
    if (path === '/') return new Response(index, { headers: { 'content-type': 'text/html; charset=utf-8' } });
    if (path.includes('..')) return new Response('', { status: 404 });
    const file = Bun.file(`${out}${path}`);
    return (await file.exists()) ? new Response(file) : new Response('', { status: 404 });
  } });
  console.log(`facet screen reader check on http://localhost:${port}/, bundles of ${out}`);
}
