/**
 * The general field in a real browser: it creates the component of its type in the page, which
 * takes part in the form like one written by hand.
 */
import { expect, test } from 'bun:test';
import { TYPES } from '../components/controls/field/behavior';
import { LOOKS, engines, open } from './browser/page';

type Field = HTMLElement & { type: string; name: string; label: string; error: string; required: boolean; disabled: boolean; value: unknown; options: unknown; settings: unknown; control: (HTMLElement & Record<string, unknown>) | null; updateComplete: Promise<unknown> };

/** A value of each type, and what the form sends of it. */
const VALUES: Record<keyof typeof TYPES, { value: unknown; sent: string[]; settings?: object }> = {
  'text': { value: 'Ada', sent: ['Ada'] },
  'number': { value: '1234', sent: ['1234'] },
  'date': { value: '2025-05-14', sent: ['2025-05-14'] },
  'date-range': { value: { start: '2025-05-14', end: '2025-05-18' }, sent: ['2025-05-14', '2025-05-18'] },
  'time': { value: '14:30', sent: ['14:30'] },
  'color': { value: '#6750a4', sent: ['#6750a4'] },
  'option': { value: 'b', sent: ['b'] },
  'select': { value: ['a', 'b'], sent: ['a', 'b'], settings: { multiple: true } },
  'file': { value: 'a.txt', sent: ['a.txt'] },
  'area-text': { value: 'Two\nlines', sent: ['Two\nlines'] },
  'area-chip': { value: ['b'], sent: ['b'] },
  'area-checkbox': { value: ['a', 'b'], sent: ['a', 'b'] },
  'area-radio': { value: 'b', sent: ['b'] },
  'area-file': { value: ['a.txt'], sent: ['a.txt'] },
};

// Verifies: CMP-field-by-type, G-2, Q-3
test.skipIf(!engines.length)('every type: in the same task the form checks and sends the value, whatever the order of setting, and a reset empties it', async () => {
  for (const engine of engines) for (const look of LOOKS) {
    const page = await open(look, '<form></form>', engine);
    const result = await page.evaluate(([types, values]) => Object.fromEntries(Object.keys(types).map((type) => {
      const form = document.querySelector('form')!, { value, settings } = values[type as keyof typeof values];
      const file = (name: string) => new File(['x'], name);
      const real = type === 'file' ? file(value as string) : type === 'area-file' ? (value as string[]).map(file) : value;
      const sent = () => [...new FormData(form)].filter(([name]) => name === 'x').map(([, v]) => (v instanceof File ? v.name : v));
      const shown = (v: unknown) => (v instanceof File ? v.name : Array.isArray(v) ? v.map((e) => (e instanceof File ? e.name : e)) : v);
      const set = [['type', type], ['value', real], ['options', [{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }]], ['settings', settings ?? {}], ['label', 'Label'], ['name', 'x'], ['required', true]] as const;
      // Before it is in the page, after it, and after it the other way round.
      const runs = [0, 1, 2].map((run) => {
        const field = document.createElement('h5-field') as unknown as Field, apply = (list: typeof set | readonly (typeof set)[number][]) => { for (const [key, v] of list) (field as unknown as Record<string, unknown>)[key] = v; };
        if (run === 0) { apply(set); form.replaceChildren(field); } else { form.replaceChildren(field); apply(run === 1 ? set : [...set].reverse()); }
        const after = { tag: field.control!.localName, inPage: form.contains(field.control), valid: form.checkValidity(), sent: sent(), value: shown(field.value), label: field.control!.label };
        form.reset();
        return { ...after, empty: form.checkValidity(), left: sent().filter((v) => v) };
      });
      return [type, runs];
    })), [TYPES, VALUES] as const);
    for (const [type, { tag }] of Object.entries(TYPES)) {
      const { value, sent } = VALUES[type as keyof typeof VALUES];
      expect({ engine, look, type, runs: result[type] }).toEqual({ engine, look, type, runs: Array(3).fill({ tag, inPage: true, valid: true, sent, value, label: 'Label', empty: false, left: [] }) });
    }
    await page.close();
  }
}, 120_000);

// Verifies: CMP-field-by-type
test.skipIf(!engines.length)('the value of the user: each event is heard once with the new value, the attribute is the initial value, and settings keep what was typed', async () => {
  for (const engine of engines) {
    const page = await open('compact', '<form><h5-field type="text" name="x" label="Name" value="Ada"></h5-field></form>', engine);
    await page.evaluate(() => {
      const heard: string[] = [], field = document.querySelector('h5-field') as unknown as Field;
      (window as unknown as { heard: string[] }).heard = heard;
      for (const type of ['input', 'change']) field.addEventListener(type, () => heard.push(`${type} ${field.value}`));
      field.focus();
    });
    await page.keyboard.press('End');
    await page.keyboard.type('!');
    const result = await page.evaluate(async () => {
      const field = document.querySelector('h5-field') as unknown as Field, form = document.querySelector('form')!;
      field.settings = { maxLength: 20 };
      const kept = [field.value, field.control!.maxLength];
      field.settings = {};
      const back = [field.value, field.control!.maxLength];
      (document.activeElement as HTMLElement).blur();
      form.reset();
      return { kept, back, reset: field.value, heard: (window as unknown as { heard: string[] }).heard };
    });
    expect(result).toEqual({ kept: ['Ada!', 20], back: ['Ada!', 0], reset: 'Ada', heard: ['input Ada!', 'change Ada!'] });
    await page.close();
  }
}, 60_000);

// Verifies: CMP-field-by-type
test.skipIf(!engines.length)('whatever the type was before: the value given counts until the component has one of its own, which stays', async () => {
  for (const engine of engines) {
    const page = await open('compact', '<form></form>', engine);
    const result = await page.evaluate(() => {
      const form = document.querySelector('form')!, options = [{ value: 'a' }, { value: 'b' }];
      const make = (properties: object, value?: string) => { const field = document.createElement('h5-field') as unknown as Field; if (value) field.setAttribute('value', value); Object.assign(field, properties); form.replaceChildren(field); return field; };
      const then = (field: Field, ...steps: object[]) => { for (const step of steps) Object.assign(field, step); return field.value; };
      const multiple = { settings: { multiple: true } };
      const own = make({ type: 'text' }); own.control!.value = 'x';
      const reset = make({ type: 'text' }, 'Ada'); reset.value = 5; form.reset();
      const chosen = make({ type: 'option', options }, 'a'); chosen.control!.value = 'b';
      const removed = make({ type: 'number' }, '3'); removed.removeAttribute('value');
      return {
        number: then(make({ type: 'number' }), { value: 'Ada', type: 'text' }),
        early: then(make({ type: 'select', options }), { value: 'a' }, multiple), late: then(make({ type: 'select', options }), multiple, { value: 'a' }),
        list: then(make({ type: 'select', options }), { value: ['a', 'b'] }, multiple),
        own: then(own, { type: 'area-text' }), reset: [reset.value, then(reset, { settings: { maxLength: 9 } })],
        initial: then(chosen, { settings: { free: true } }), chip: [make({ type: 'area-chip', options, settings: { multiple: false }, value: 'a' }).value, then(make({ type: 'area-chip', options }), { value: ['a'] })],
        removed: removed.value,
      };
    });
    expect(result).toEqual({ number: 'Ada', early: [], late: [], list: ['a', 'b'], own: 'x', reset: ['Ada', 'Ada'], initial: 'b', chip: [[], ['a']], removed: '' });
    await page.close();
  }
}, 60_000);

// Verifies: CMP-field-by-type
test.skipIf(!engines.length)('the attribute value is the initial value of every type with one text', async () => {
  for (const engine of engines) {
    const initial = { 'text': 'Ada', 'number': '3', 'date': '2025-05-14', 'time': '14:30', 'color': '#6750a4', 'area-text': 'Text' };
    const page = await open('compact', `<form>${Object.entries(initial).map(([type, value]) => `<h5-field type="${type}" value="${value}"></h5-field>`).join('')}</form>`, engine);
    const result = await page.evaluate(() => {
      const fields = [...document.querySelectorAll('h5-field')] as unknown as Field[];
      for (const field of fields) field.value = '';
      const emptied = fields.map((field) => field.value);
      document.querySelector('form')!.reset();
      return { emptied, reset: fields.map((field) => field.value) };
    });
    expect(result).toEqual({ emptied: Array(6).fill(''), reset: Object.values(initial) });
    await page.close();
  }
}, 60_000);

// Verifies: CMP-field-by-type
test.skipIf(!engines.length)('the general field is as high as its component alone, with label and supporting text', async () => {
  for (const engine of engines) for (const look of ['compact', 'material', 'carbon'] as const) {
    const page = await open(look, '<div id="place" style="width: 300px"></div>', engine);
    const result = await page.evaluate(async (types) => {
      const settled = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      const wrong: unknown[] = [];
      for (const type of types) {
        const place = document.getElementById('place')!, texts = { label: 'Label', supporting: 'Supporting text' };
        const general = Object.assign(document.createElement('h5-field'), { type, ...texts }) as unknown as Field;
        place.replaceChildren(general);
        await settled();
        const tag = general.control!.localName, inside = general.getBoundingClientRect().height;
        const alone = Object.assign(document.createElement(tag), texts);
        alone.style.width = '100%';
        place.replaceChildren(alone);
        await settled();
        const own = alone.getBoundingClientRect().height;
        if (!own || Math.abs(own - inside) >= 0.5) wrong.push({ type, inside, own });
      }
      return wrong;
    }, ['text', 'number', 'date', 'date-range', 'time', 'color', 'option', 'file', 'select', 'area-text', 'area-chip', 'area-checkbox', 'area-radio', 'area-file']);
    expect({ look, result }).toEqual({ look, result: [] });
    await page.close();
  }
}, 120_000);

// Verifies: CMP-field-by-type
test.skipIf(!engines.length)('the limits of a number field in settings are numbers or texts', async () => {
  for (const engine of engines) {
    const page = await open('compact', '', engine);
    const result = await page.evaluate(() => [{ min: 1, max: 8 }, { min: '1', max: '8' }].map((settings) => {
      const field = Object.assign(document.createElement('h5-field'), { type: 'number', value: '2', settings }) as unknown as Field;
      const form = document.createElement('form');
      form.append(field);
      document.body.append(form);
      return ['0', '2', '9', ''].map((value) => { field.value = value; return form.checkValidity(); });
    }));
    expect(result).toEqual(Array(2).fill([false, true, false, true]));
    await page.close();
  }
}, 60_000);

// Verifies: CMP-field-by-type
test.skipIf(!engines.length)('data makes no other element and sets no other property; another type replaces the component and keeps a value of its kind', async () => {
  for (const engine of engines) {
    const page = await open('compact', '<h5-field id="a" label="A"></h5-field>', engine);
    const errors: string[] = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    const result = await page.evaluate(() => {
      const field = document.querySelector('h5-field') as unknown as Field, tags = () => [...field.children].map((c) => c.localName);
      field.settings = { innerHTML: '<img src=x>', onclick: 'x', style: 'color: red', label: 'B', pattern: 'a+' };
      field.options = [{ value: 'a', label: '<img src=x>' }];
      const safe = { html: field.control!.querySelectorAll('img').length, style: field.control!.getAttribute('style'), label: field.control!.label, pattern: field.control!.pattern };
      field.value = 'a';
      const first = field.control;
      field.type = 'select';
      const select = { tags: tags(), replaced: field.control !== first, value: field.value, label: field.control!.label, options: [...field.control!.children].map((c) => c.textContent) };
      field.type = 'area-checkbox';
      const list = { tags: tags(), value: field.value };
      field.type = 'script';
      const unknown = { tags: tags(), value: field.value, control: field.control };
      field.type = 'text';
      const copy = field.cloneNode(true) as unknown as Field;
      document.body.append(copy);
      return { safe, select, list, unknown, copy: copy.children.length };
    });
    expect(result).toEqual({
      safe: { html: 0, style: null, label: 'A', pattern: 'a+' },
      select: { tags: ['h5-select'], replaced: true, value: 'a', label: 'A', options: ['<img src=x>'] },
      list: { tags: ['h5-area-checkbox'], value: [] }, unknown: { tags: [], value: null, control: null }, copy: 1,
    });
    expect(errors).toEqual(['h5-field: there is no type "script"']);
    await page.close();
  }
}, 60_000);

// Verifies: CMP-field-by-type
test.skipIf(!engines.length)('a component that is not imported yet is created once it is, and the component fills the general field', async () => {
  for (const engine of engines) {
    const page = await open('compact', '<div id="box" style="width: 400px"></div>', engine);
    const result = await page.evaluate(async () => {
      const get = customElements.get.bind(customElements), when = customElements.whenDefined.bind(customElements);
      let arrive = () => {};
      // Every component is in the bundle: here one is missing at first.
      customElements.get = (name) => (name === 'h5-field-date' ? undefined : get(name));
      customElements.whenDefined = (name) => (name === 'h5-field-date' ? new Promise((resolve) => { arrive = () => { customElements.get = get; resolve(get(name)!); }; }) : when(name));
      const field = document.createElement('h5-field') as unknown as Field;
      Object.assign(field, { type: 'date', value: '2025-05-14' });
      document.querySelector('#box')!.append(field);
      const waiting = { control: field.control, children: field.children.length, value: field.value };
      arrive();
      await new Promise((resolve) => setTimeout(resolve));
      await field.updateComplete;
      return { waiting, tag: field.control!.localName, value: field.value, widths: [field, field.control!].map((e) => e.getBoundingClientRect().width) };
    });
    expect(result).toEqual({ waiting: { control: null, children: 0, value: '2025-05-14' }, tag: 'h5-field-date', value: '2025-05-14', widths: [400, 400] });
    await page.close();
  }
}, 60_000);
