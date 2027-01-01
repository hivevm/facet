import { expect, test } from 'bun:test';
import Ajv from 'ajv';
import behaviorSchema from '../spec-schema/behavior.schema.json';
import designSchema from '../spec-schema/design.schema.json';
import { DESIGNS, designDir, entries, specs as designSpecs } from '../build/places';

/**
 * The specifications of the components, and of the pickers, which are parts of the fields
 * (ARCH-views-render-into-host).
 */
const behaviors = [...new Bun.Glob('components/*/*/spec/behavior.json').scanSync(), ...new Bun.Glob('components/shared/pickers/*/spec/behavior.json').scanSync()];
/** The specifications of every design, in designs/<design>/ (ARCH-spec-beside-its-code). */
const designs = DESIGNS.flatMap((design) => designSpecs('.', design).map((p) => p.file));

const ajv = new Ajv({ allowUnionTypes: true, strictTypes: false });
for (const path of [...behaviors, ...designs]) {
  // Verifies: ARCH-spec-beside-its-code, Q-4
  test(`${path} matches the schema`, async () => {
    ajv.validate(path.endsWith('behavior.json') ? behaviorSchema : designSchema, await Bun.file(path).json());
    expect(ajv.errors).toBeNull();
  });
}

// Verifies: ARCH-spec-beside-its-code
test('every measurement refers to a specified size', async () => {
  for (const path of designs) {
    const design = await Bun.file(path).json();
    for (const { size } of design.measurements) {
      for (const values of Object.values<Record<string, number>>(design.sizes)) expect(values[size] ?? design[size]).toBeNumber();
    }
  }
});

// Verifies: ACC-wcag-in-the-framework
test('every target is at least 24 px, as WCAG 2.5.8 requires (ACC-wcag-in-the-framework)', async () => {
  for (const path of designs) {
    const design = await Bun.file(path).json();
    const targets = [design.minTouchTarget, ...Object.values<Record<string, number>>(design.sizes).map((s) => s.minTouchTarget)];
    for (const target of targets.filter((t) => t !== undefined)) expect(target).toBeGreaterThanOrEqual(24);
  }
});

test('every component has a page of the framework in the catalog, which installs no design; every other page installs one', async () => {
  const { files } = await import('../catalog/generate');
  const names = [...new Bun.Glob('components/*/*/tag.ts').scanSync({ cwd: `${import.meta.dir}/..` })].map((f) => f.split('/')[2]!);
  expect(names.length).toBeGreaterThan(30);
  expect(names.filter((name) => !(`headless-${name}.html` in files))).toEqual([]);
  const wrong = Object.entries(files).filter(([file]) => file !== 'index.html').flatMap(([file, html]) => {
    const loaded = [...html.matchAll(/<script type="module" src="\.\.\/(material|compact|carbon|headless)\.ts">/g)].map((m) => m[1]);
    const want = file.startsWith('headless-') ? 'headless' : (/^(compact|carbon)-/.exec(file)?.[1] ?? 'material');
    return loaded.length === 1 && loaded[0] === want ? [] : [`${file}: ${loaded.join(', ') || 'none'}`];
  });
  expect(wrong).toEqual([]);
});

// Verifies: CMP-categories-by-purpose
test('the start page of each design and of the framework shows every component under its name; it and the theme page of the design are in the menu', async () => {
  const { files } = await import('../catalog/generate');
  const tags = [...new Bun.Glob('components/*/*/tag.ts').scanSync({ cwd: `${import.meta.dir}/..` })].map((f) => `h5-${f.split('/')[2]!}`);
  const starts = { material: 'overview.html', compact: 'compact-overview.html', carbon: 'carbon-overview.html', headless: 'headless-overview.html' };
  for (const [face, file] of Object.entries(starts)) {
    const html = files[file]!;
    const main = html.split('<main')[1]!.split('</main>')[0]!;
    // A tag is followed by a space or >, so that h5-field-date is not found in h5-field-date-range.
    expect({ face, missing: tags.filter((tag) => !new RegExp(`<${tag}[\\s>]`).test(main)) }).toEqual({ face, missing: [] });
    // Each component stands under its name, a link to its page, in a block of its own.
    const prefix = face === 'material' ? '' : `${face}-`;
    const unnamed = tags.map((tag) => tag.slice(3)).filter((c) => !new RegExp(`<div class="sample" data-component="${c}"><h3><a href="${prefix}${c}\\.html">`).test(main));
    expect({ face, unnamed }).toEqual({ face, unnamed: [] });
    // catalog/samples.ts fills the samples HTML cannot, and keeps the theme editor to its block.
    expect({ face, samples: html.includes('<script type="module" src="../samples.ts">'), editor: /data-component="theme-editor">(?:(?!class="sample")[^])*<h5-theme-editor data-sample/.test(main) })
      .toEqual({ face, samples: true, editor: true });
    // The categories by purpose, in their order; layouts has no component yet, so no section.
    const order = ['controls', 'views', 'widgets', 'containers'];
    expect({ face, sections: [...main.matchAll(/<section id="([a-z-]+)">/g)].map((m) => m[1]) }).toEqual({ face, sections: order });
    expect({ face, navigation: [...html.matchAll(/<div class="category" data-category="([a-z-]+)">/g)].map((m) => m[1]) })
      .toEqual({ face, navigation: [...order, 'pickers'] });
    expect({ face, brand: html.includes(`<a class="brand" href="${file}">`) }).toEqual({ face, brand: true });
    const theme = face === 'material' ? 'theme.html' : `${face}-theme.html`;
    expect({ face, theme: main.includes(`href="${theme}"`) }).toEqual({ face, theme: face !== 'headless' });
    const menu = html.split('<ul class="start">')[1]!.split('</ul>')[0]!;
    expect({ face, menu: [...menu.matchAll(/href="([^"]+)"/g)].map((m) => m[1]) }).toEqual({ face, menu: face === 'headless' ? [file] : [file, theme] });
    expect({ face, start: files['index.html']!.includes(`'${file}'`) }).toEqual({ face, start: true });
    // The menu replaces the section Theming: the navigation links the theme page once.
    const navigation = html.split('<nav id="navigation"')[1]!.split('</nav>')[0]!;
    expect({ face, themeLinks: navigation.split(`href="${theme}"`).length - 1 }).toEqual({ face, themeLinks: face === 'headless' ? 0 : 1 });
  }
});

test('the framework and every design have a page for each component and picker; what the framework decides stands on its page alone, and its descriptions name no design', async () => {
  const { files } = await import('../catalog/generate');
  const root = `${import.meta.dir}/..`;
  const components = [...new Bun.Glob('components/*/*/tag.ts').scanSync({ cwd: root })].map((f) => f.split('/')[2]!);
  const pickers = [...new Bun.Glob('components/shared/pickers/*/spec/behavior.json').scanSync({ cwd: root })].map((f) => f.split('/')[3]!);
  expect(pickers.length).toBe(5);
  const main = (file: string) => files[file]!.split('<main')[1]!.split('</main>')[0]!;
  const ids = (file: string) => [...main(file).matchAll(/<section id="([a-z0-9-]+)">/g)].map((m) => m[1]!);
  const paragraphs = (html: string) => [...html.matchAll(/<(p|li)>([^]*?)<\/\1>/g)].map((m) => m[2]!.trim()).filter(Boolean);
  const design = ['anatomy', 'color', 'states', 'measurements'];
  for (const name of [...components, ...pickers]) {
    const shared = ids(`headless-${name}.html`), picker = pickers.includes(name);
    expect({ name, missing: ['demo', 'accessibility', 'api'].filter((id) => !shared.includes(id)), look: [...design, 'types', 'target'].filter((id) => shared.includes(id)) })
      .toEqual({ name, missing: [], look: [] });
    expect({ name, twice: shared.filter((id, i) => shared.indexOf(id) !== i) }).toEqual({ name, twice: [] });
    // The sections of the framework's description.
    const [path] = [...new Bun.Glob(`components/${picker ? 'shared/pickers' : '*'}/${name}/${name}.md`).scanSync({ cwd: root })];
    const described = [...(await Bun.file(`${root}/${path}`).text()).matchAll(/^## +(.*)$/gm)].map((m) => m[1]!.toLowerCase().replace(/[^a-z0-9]+/g, '-')).slice(1);
    expect({ name, missing: described.filter((id) => !shared.includes(id)) }).toEqual({ name, missing: [] });
    // Its text, without the note that leads to the designs.
    const words = main(`headless-${name}.html`).replace(/<p class="decides"[^]*?<\/p>/, '');
    expect({ name, design: words.replace(/<[^>]+>/g, ' ').match(/\b(Material|Compact|Carbon)\b/g) ?? [] }).toEqual({ name, design: [] });
    const shown = new Set(paragraphs(words));
    for (const face of ['material', 'compact', 'carbon']) {
      const file = `${face === 'material' ? '' : `${face}-`}${name}.html`, own = ids(file);
      expect({ file, missing: (picker ? design : ['demo', 'types', ...design]).filter((id) => !own.includes(id)), repeated: ['accessibility', 'api', 'used', 'usage', ...described].filter((id) => own.includes(id) || own.includes(`${face}-${id}`)) })
        .toEqual({ file, missing: [], repeated: [] });
      expect({ file, twice: own.filter((id, i) => own.indexOf(id) !== i), keyboard: main(file).includes('<th>Key</th>') }).toEqual({ file, twice: [], keyboard: false });
      // No text of the framework again, but for the tag, and the explanation of a sample on both.
      const samples = paragraphs(main(file).split('<section id="css">')[1]?.split('</section>')[0] ?? '');
      expect({ file, again: paragraphs(main(file)).filter((p) => shown.has(p) && !samples.includes(p) && !/^<code>&lt;h5-[a-z-]+&gt;<\/code>$|^A part of the fields, not an element/.test(p)) }).toEqual({ file, again: [] });
      // Each says below its title who decides what it shows, and leads to the other.
      const note = (f: string) => main(f).split('<p class="decides" data-part="')[1]?.split('</p>')[0] ?? '';
      expect({ file, note: note(file).startsWith('design"') && note(file).includes(`href="headless-${name}.html"`) }).toEqual({ file, note: true });
      expect({ file, back: note(`headless-${name}.html`).startsWith('framework"') && note(`headless-${name}.html`).includes(`href="${file}"`) }).toEqual({ file, back: true });
      expect({ file, switch: files[file]!.includes(`data-headless="headless-${name}.html"`) }).toEqual({ file, switch: true });
    }
  }
  // What one design says of its drawing lies in designs/<design>/, never in the framework's text.
  const texts = [...new Bun.Glob('components/*/*/*.md').scanSync({ cwd: root }), ...new Bun.Glob('components/shared/pickers/*/*.md').scanSync({ cwd: root })];
  const named = [];
  for (const file of texts) if (/\b(Material|Compact|Carbon)\b/.test(await Bun.file(`${root}/${file}`).text())) named.push(file);
  expect(named).toEqual([]);
});

// The frame keeps the theme in <style id="theme-css"> and takes the first element of that id.
test('no page of the catalog has content with the id of the stylesheet of the frame', async () => {
  const { files } = await import('../catalog/generate');
  expect(Object.keys(files).filter((file) => /\bid="theme-css"/.test(files[file]!))).toEqual([]);
});

test('every link between the pages of the catalog leads to a page and a section that exist', async () => {
  const { files } = await import('../catalog/generate');
  const ids = Object.fromEntries(Object.entries(files).map(([file, html]) => [file, new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]!))]));
  const dead = Object.entries(files).flatMap(([file, html]) =>
    [...html.matchAll(/(?:href|data-(?:material|compact|carbon|headless))="([^":#]*)(?:#([^"]*))?"/g)].filter(([, to, id]) => {
      if (to!.endsWith('.css')) return false;
      const target = ids[to || file];
      return !target || (!!id && !target.has(id));
    }).map((m) => `${file}: ${m[0]}`));
  expect(dead).toEqual([]);
});

test('the switch of every page lists Framework, Compact, Material, then Carbon', async () => {
  const { files } = await import('../catalog/generate');
  const wrong = Object.entries(files).filter(([file]) => file !== 'index.html').flatMap(([file, html]) => {
    const names = [...html.split('<h5-segmented-button id="design-switch"')[1]!.split('</h5-segmented-button>')[0]!.matchAll(/<option value="([a-z]+)">([A-Za-z]+)</g)].map((m) => `${m[1]} ${m[2]}`);
    return names.join() === 'headless Framework,compact Compact,material Material,carbon Carbon' ? [] : [`${file}: ${names.join()}`];
  });
  expect(wrong).toEqual([]);
});

test('a page of the catalog registers every component and installs its design once, a page of the framework none', async () => {
  // catalog/tags.ts registers every tag, see test/architecture.test.ts.
  for (const design of DESIGNS) {
    const source = await Bun.file(`catalog/${design}.ts`).text();
    expect({ design, tags: source.includes("import './tags';"), from: source.includes(`'../${designDir(design)}/design'`), installs: source.match(/\binstall\(/g)?.length })
      .toEqual({ design, tags: true, from: true, installs: 1 });
    expect(source).toContain(`install(${design});`);
  }
  const headless = await Bun.file('catalog/headless.ts').text();
  expect({ tags: headless.includes("import './tags';"), installs: /\binstall\b/.test(headless) }).toEqual({ tags: true, installs: false });
});

test('styles are a list in every design entry, so that projects can add their own', async () => {
  for (const { file: path } of DESIGNS.flatMap((design) => entries('.', design))) {
    expect({ path, list: /styles: \[/.test(await Bun.file(path).text()) }).toEqual({ path, list: true });
  }
});

test('without a design chosen before, the catalog opens Compact, and a page of the framework links its pickers', async () => {
  const { files } = await import('../catalog/generate');
  const start = files['index.html']!;
  expect(start).toContain("|| 'compact-overview.html')");
  expect(start).toContain('<a href="compact-overview.html">');
  const links = [...files['headless-field-date.html']!.matchAll(/href="([a-z-]*calendar\.html)"/g)].map((m) => m[1]);
  expect(links.length > 0 && links.every((l) => l === 'headless-calendar.html')).toBe(true);
});
