/**
 * The registry of the design plugin: one design per application, entries by component.
 */
import { expect, test } from 'bun:test';
import { css } from 'lit';
import { DesignRegistry, type Design } from '../components/shared/design';

const badge = { styles: [css`:host { color: red; }`] };
const tag = { styles: [css`:host { color: blue; }`] };

// Verifies: ARCH-framework-and-designs
test('an installed design gives each component its entry, and none to a component it lacks', () => {
  const registry = new DesignRegistry();
  expect(registry.entry('badge')).toBeUndefined();
  registry.install({ badge });
  expect(registry.entry('badge')).toBe(badge);
  expect(registry.entry('tag')).toBeUndefined();
});

// Verifies: ARCH-framework-and-designs
test('an application installs one design: the same again does nothing, another fails', () => {
  const registry = new DesignRegistry(), design: Design = { badge };
  registry.install(design);
  expect(() => registry.install(design)).not.toThrow();
  expect(() => registry.install({ badge })).toThrow(/another design is installed/);
  expect(registry.entry('badge')).toBe(badge);
});

// Verifies: ARCH-framework-and-designs
test('an entry replaced by composition reaches its component, and the others keep theirs', () => {
  const registry = new DesignRegistry(), base: Design = { badge, tag };
  const own = { styles: [css`:host { color: green; }`] };
  registry.install({ ...base, badge: own });
  expect(registry.entry('badge')).toBe(own);
  expect(registry.entry('tag')).toBe(tag);
});

// Verifies: ARCH-framework-and-designs
test('a component that waits for a design learns once it is installed, and not after it stopped', () => {
  const registry = new DesignRegistry();
  let calls = 0, stopped = 0;
  registry.onInstall(() => calls++);
  const stop = registry.onInstall(() => stopped++);
  stop();
  registry.install({ badge });
  expect([calls, stopped]).toEqual([1, 0]);
});
