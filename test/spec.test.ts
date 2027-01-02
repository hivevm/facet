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

test('every component has a headless page in the catalog, which installs no design; every other page installs one', async () => {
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

// Verifies: CMP-control-groups
test('the start page of each design and headless shows every component under its name; it and the theme page of the design are in the menu', async () => {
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
    // The categories by purpose, in their order.
    const order = ['controls', 'views', 'widgets', 'containers', 'layouts'];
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

// Verifies: CMP-control-groups
test('every control stands in exactly one group, in the navigation and on the page of its group', async () => {
  const { files, groupFaults } = await import('../catalog/generate');
  const root = `${import.meta.dir}/..`;
  const controls = [...new Bun.Glob('components/controls/*/tag.ts').scanSync({ cwd: root })].map((f) => f.split('/')[2]!).sort();
  expect(controls.length).toBeGreaterThan(20);
  const order = ['actions', 'fields', 'areas', 'choices', 'indicators'];
  // Both as lists of pages, without the design in front.
  const links = (html: string, prefix: string) => [...html.matchAll(/href="([a-z-]+)\.html"/g)].map((m) => m[1]!.slice(prefix.length));
  for (const prefix of ['', 'compact-', 'carbon-', 'headless-']) {
    const nav = files[`${prefix}controls.html`]!.split('<ul id="nav-controls">')[1]!.split('<div class="category"')[0]!;
    const [before, ...groups] = nav.split('<li class="group">');
    expect({ prefix, before: links(before!, prefix) }).toEqual({ prefix, before: [] });
    const members = groups.map((group) => links(group, prefix));
    expect({ prefix, groups: members.map(([id]) => id) }).toEqual({ prefix, groups: order });
    expect({ prefix, controls: members.flatMap(([, ...rest]) => rest).sort() }).toEqual({ prefix, controls });
    // Nothing after the last group either: its list ends the one of the category.
    expect({ prefix, after: links(groups.at(-1)!.split('</ul></li>')[1]!, prefix) }).toEqual({ prefix, after: [] });
    const page = files[`${prefix}controls.html`]!.split('<main')[1]!;
    // The first column of a table: the purpose beside it may link other components.
    const rows = (html: string) => links([...html.matchAll(/<tr><td><a href="[^"]+"/g)].join(' '), prefix);
    for (const [id, ...rest] of members) {
      const block = page.split(`<h3><a href="${prefix}${id}.html">`)[1]?.split(/<h3>|<\/section>/)[0] ?? '';
      expect({ prefix, id, listed: rows(block) }).toEqual({ prefix, id, listed: rest });
      const table = files[`${prefix}${id}.html`]!.split('<section id="components">')[1]!.split('</section>')[0]!;
      expect({ prefix, id, own: rows(table) }).toEqual({ prefix, id, own: rest });
    }
  }
  const group = (...components: string[]) => ({ id: 'x', title: 'X', components });
  const categories = { button: 'controls', tag: 'controls', list: 'views' };
  expect(groupFaults({ controls: [group('button'), group('tag')] }, categories)).toEqual([]);
  expect(groupFaults({ controls: [group('button', 'list'), group('button')] }, categories))
    .toEqual(['list is not in controls', 'button is in 2 groups of controls', 'tag is in 0 groups of controls']);
});

test('a page in a design shows what the framework decides and what the design does in two tabs, and the framework\'s part names no design', async () => {
  const { files } = await import('../catalog/generate');
  const root = `${import.meta.dir}/..`;
  // A layout and the general field have no part of a design, so their pages have no tabs.
  const components = [...new Bun.Glob('components/{controls,views,widgets,containers}/*/tag.ts').scanSync({ cwd: root })].map((f) => f.split('/')[2]!).filter((c) => c !== 'field');
  expect(components.length).toBeGreaterThan(30);
  const pickers = [...new Bun.Glob('components/shared/pickers/*/spec/behavior.json').scanSync({ cwd: root })].map((f) => f.split('/')[3]!);
  expect(pickers.length).toBe(5);
  const main = (file: string) => files[file]!.split('<main')[1]!.split('</main>')[0]!;
  const ids = (html: string) => [...html.matchAll(/<section id="([a-z0-9-]+)">/g)].map((m) => m[1]!);
  const names = { material: 'Material', compact: 'Compact', carbon: 'Carbon' };
  const look = ['anatomy', 'color', 'states', 'measurements'];
  for (const name of [...components, ...pickers]) {
    const picker = pickers.includes(name), alone = main(`headless-${name}.html`);
    // Without a design there is one part, so no tabs, and nothing of a look.
    expect({ name, tabs: alone.includes('<h5-tabs id="parts"'), look: [...look, 'types', 'target'].filter((id) => ids(alone).includes(id)) }).toEqual({ name, tabs: false, look: [] });
    // The sections of the framework's description, after its purpose.
    const [path] = [...new Bun.Glob(`components/${picker ? 'shared/pickers' : '*'}/${name}/${name}.md`).scanSync({ cwd: root })];
    const described = [...(await Bun.file(`${root}/${path}`).text()).matchAll(/^## +(.*)$/gm)].map((m) => m[1]!.toLowerCase().replace(/[^a-z0-9]+/g, '-')).slice(1);
    const shared = [...described, 'accessibility', 'api'];
    expect({ name, missing: ['demo', ...shared].filter((id) => !ids(alone).includes(id)) }).toEqual({ name, missing: [] });
    for (const [face, title] of Object.entries(names)) {
      const file = `${face === 'material' ? '' : `${face}-`}${name}.html`, html = main(file);
      const [top, rest = ''] = html.split('<h5-tabs id="parts"'), [framework, design = ''] = rest.split('<div slot="design">');
      expect({ file, options: [...rest.split('<div slot="framework">')[0]!.matchAll(/<option value="([a-z]+)">([A-Za-z]+)</g)].map((m) => `${m[1]} ${m[2]}`) })
        .toEqual({ file, options: ['framework Framework', `design ${title}`] });
      expect({ file, top: ids(top!) }).toEqual({ file, top: [] });
      expect({ file, missing: shared.filter((id) => !ids(framework!).includes(id)), look: [...look, 'types', 'target'].filter((id) => ids(framework!).includes(id)) }).toEqual({ file, missing: [], look: [] });
      expect({ file, missing: (picker ? ['demo', ...look] : ['demo', 'types', ...look]).filter((id) => !ids(design).includes(id)), shared: [...shared, `${face}-usage`].filter((id) => ids(design).includes(id)), keyboard: design.includes('<th>Key</th>') })
        .toEqual({ file, missing: [], shared: [], keyboard: false });
      const every = [...files[file]!.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]!);
      expect({ file, twice: every.filter((id, i) => every.indexOf(id) !== i) }).toEqual({ file, twice: [] });
      // What the framework decides is the same in every design, but for where its links lead.
      const words = (part: string) => part.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
      expect({ file, named: words(framework!.split('<div slot="framework">')[1]!).match(/(?<!\/)\b(material|compact|carbon)\b/gi) ?? [] }).toEqual({ file, named: [] });
      const other = main(`${name}.html`).split('<div slot="framework">')[1]!.split('<div slot="design">')[0]!;
      expect({ file, same: words(framework!.split('<div slot="framework">')[1]!) === words(other) }).toEqual({ file, same: true });
      // Without a design, the page has the same text, but for the note of the tab.
      const told = words(framework!.split('<div slot="framework">')[1]!.replace(/<p class="decides">.*?<\/p>/, '').replace(/<\/div>\s*$/, '')).trim();
      expect({ file, headless: words(alone).includes(told) }).toEqual({ file, headless: true });
      // The contents beside the page have the same two parts.
      const contents = files[file]!.split('<nav class="pane toc"')[1]!;
      const listed = contents.split('data-part="').slice(1).map((part) => [part.split('"')[0], [...part.matchAll(/href="#([^"]+)"/g)].map((m) => m[1])]);
      expect({ file, listed }).toEqual({ file, listed: [['framework', ids(framework!)], ['design', ids(design)]] });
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

// Verifies: CMP-anchor-layout-with-size
test('the page of the anchor layout shows the sketch of docs/ with a text alternative, in every design and without one', async () => {
  const { files } = await import('../catalog/generate');
  expect(await Bun.file(`${import.meta.dir}/../docs/layout-anchor.svg`).exists()).toBe(true);
  for (const prefix of ['', 'compact-', 'carbon-', 'headless-']) {
    const [image = ''] = /<img [^>]*src="\.\.\/\.\.\/docs\/layout-anchor\.svg"[^>]*>/.exec(files[`${prefix}layout-anchor.html`]!) ?? [];
    const alt = /alt="([^"]*)"/.exec(image)?.[1] ?? '';
    // It says what the sketch shows: the anchors, an item that fills, one tied to sides, a page.
    expect({ prefix, missing: ['four anchors', 'covers the container', 'one side', 'stretched', 'window'].filter((words) => !alt.replace(/\s+/g, ' ').includes(words)) }).toEqual({ prefix, missing: [] });
  }
});

// Verifies: CMP-column-layout-by-attribute
test('the page of the column layout shows the sketch of docs/ with a text alternative, in every design and without one', async () => {
  const { files } = await import('../catalog/generate');
  expect(await Bun.file(`${import.meta.dir}/../docs/layout-column.svg`).exists()).toBe(true);
  for (const prefix of ['', 'compact-', 'carbon-', 'headless-']) {
    const [image = ''] = /<img [^>]*src="\.\.\/\.\.\/docs\/layout-column\.svg"[^>]*>/.exec(files[`${prefix}layout-column.html`]!) ?? [];
    const alt = (/alt="([^"]*)"/.exec(image)?.[1] ?? '').replace(/\s+/g, ' ');
    expect({ prefix, missing: ['as wide as the column', 'gap between them', 'hidden or has no height', 'no second gap', 'scrolls up and down', 'never to the side'].filter((words) => !alt.includes(words)) }).toEqual({ prefix, missing: [] });
  }
});

// Verifies: CMP-row-with-offsets
test('the page of the row shows the sketch of docs/ with a text alternative, in every design and without one, and the page of the layouts lists it', async () => {
  const { files } = await import('../catalog/generate');
  expect(await Bun.file(`${import.meta.dir}/../docs/layout-row.svg`).exists()).toBe(true);
  for (const prefix of ['', 'compact-', 'carbon-', 'headless-']) {
    const [image = ''] = /<img [^>]*src="\.\.\/\.\.\/docs\/layout-row\.svg"[^>]*>/.exec(files[`${prefix}row.html`]!) ?? [];
    const alt = (/alt="([^"]*)"/.exec(image)?.[1] ?? '').replace(/\s+/g, ' ');
    expect({ prefix, missing: ['Twelve equal columns', 'gutter of 24 pixels', 'share the row equally', 'in a narrow row', 'in a wide row', 'a child of 8 columns beside one that takes what is left', 'at the end of a line', 'in the center of the row and at its two ends', 'after 4 empty ones', 'as wide as its content'].filter((words) => !alt.includes(words)) }).toEqual({ prefix, missing: [] });
    expect(files[`${prefix}layouts.html`]).toContain(`<a href="${prefix}row.html">Row</a>`);
  }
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

test('a link in the content of a page stays in its design, or without one', async () => {
  const { files } = await import('../catalog/generate');
  const face = (file: string) => /^(compact|carbon|headless)-/.exec(file)?.[1] ?? 'material';
  const pages = Object.entries(files).filter(([file]) => file !== 'index.html');
  expect(pages.length).toBeGreaterThan(100);
  const wrong = pages.flatMap(([file, html]) => [...html.split('<main')[1]!.split('</main>')[0]!.matchAll(/href="([a-z-]+\.html)/g)]
    .filter((m) => face(m[1]!) !== face(file)).map((m) => `${file}: ${m[1]}`));
  expect(wrong).toEqual([]);
});

test('the design switch of every page lists Compact, Material, Carbon, then No design', async () => {
  const { files } = await import('../catalog/generate');
  const wrong = Object.entries(files).filter(([file]) => file !== 'index.html').flatMap(([file, html]) => {
    const names = [...html.split('<h5-segmented-button id="design-switch"')[1]!.split('</h5-segmented-button>')[0]!.matchAll(/<option value="([a-z]+)">([A-Za-z ]+)</g)].map((m) => `${m[1]} ${m[2]}`);
    return names.join() === 'compact Compact,material Material,carbon Carbon,headless No design' ? [] : [`${file}: ${names.join()}`];
  });
  expect(wrong).toEqual([]);
});

test('a page of the catalog registers every component and installs its design once, a headless page none', async () => {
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

test('without a design chosen before, the catalog opens Compact, and a headless page links headless pickers', async () => {
  const { files } = await import('../catalog/generate');
  const start = files['index.html']!;
  expect(start).toContain("|| 'compact-overview.html')");
  expect(start).toContain('<a href="compact-overview.html">');
  const links = [...files['headless-field-date.html']!.matchAll(/href="([a-z-]*calendar\.html)"/g)].map((m) => m[1]);
  expect(links.length > 0 && links.every((l) => l === 'headless-calendar.html')).toBe(true);
});
