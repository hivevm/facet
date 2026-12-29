/**
 * Where the files of a design lie: in its package, designs/<design>/
 * (ARCH-framework-and-designs §9, DSGN-designs-share-one-interface §1), or, until they have moved,
 * at their old place beside the components. The build, the catalog, and the tests find them here,
 * so that the designs can move one at a time.
 */
import { existsSync } from 'node:fs';
import { Glob } from 'bun';

export const DESIGNS = ['material', 'compact', 'carbon'];

/** A file of a design for a component or a picker, which has the category "pickers". */
export interface Place {
  /** Path from the root of the repository. */
  file: string;
  design: string;
  category: string;
  name: string;
}

const scan = (root: string, pattern: string) => [...new Glob(pattern).scanSync({ cwd: root })];
const sorted = (places: Place[]) => places.sort((a, b) => a.file.localeCompare(b.file));

/** The folder of a design: its looks, its icons, the design, and its plugin. */
export const designDir = (root: string, design: string) =>
  (existsSync(`${root}/designs/${design}/design.ts`) ? `designs/${design}` : `components/shared/${design}`);

/** The theme of a design, its colors. */
export const themeFile = (root: string, design: string) =>
  (existsSync(`${root}/designs/${design}/theme.css`) ? `designs/${design}/theme.css` : `theme/${design}.css`);

/** The entries and renderers of a design, one per component. */
export function renderers(root: string, design: string): Place[] {
  const moved = scan(root, `designs/${design}/*/*.ts`).map((file) => {
    const [, , category, name] = file.slice(0, -'.ts'.length).split('/');
    return { file, design, category: category!, name: name! };
  }).filter((p) => p.category !== 'pickers');
  const old = scan(root, `components/*/*/renderers/${design}.ts`).map((file) => {
    const [, category, name] = file.split('/');
    return { file, design, category: category!, name: name! };
  });
  return sorted([...moved, ...old]);
}

const suffix = (design: string) => (design === 'material' ? '' : `.${design}`);

/** The specification of a design for a component or a picker. */
export function specFile(root: string, design: string, category: string, name: string): string {
  const file = `designs/${design}/${category}/${name}.json`;
  if (existsSync(`${root}/${file}`)) return file;
  const folder = category === 'pickers' ? `components/shared/pickers/${name}` : `components/${category}/${name}`;
  return `${folder}/spec/design${suffix(design)}.json`;
}

/** Every specification of a design, of the components and the pickers. */
export function specs(root: string, design: string): Place[] {
  const moved = scan(root, `designs/${design}/*/*.json`).map((file) => {
    const [, , category, name] = file.slice(0, -'.json'.length).split('/');
    return { file, design, category: category!, name: name! };
  });
  const old = [
    ...scan(root, `components/*/*/spec/design${suffix(design)}.json`).map((file) => file.split('/')).filter(([, category]) => category !== 'shared')
      .map((parts) => ({ file: parts.join('/'), design, category: parts[1]!, name: parts[2]! })),
    ...scan(root, `components/shared/pickers/*/spec/design${suffix(design)}.json`).map((file) => ({ file, design, category: 'pickers', name: file.split('/')[3]! })),
  ];
  return sorted([...moved, ...old]);
}

/**
 * The description of a design's drawing for a component or a picker, where it differs from the
 * description of the component; undefined where it does not.
 */
export function drawingFile(root: string, design: string, category: string, name: string): string | undefined {
  const folder = category === 'pickers' ? `components/shared/pickers/${name}` : `components/${category}/${name}`;
  return [`designs/${design}/${category}/${name}.md`, `${folder}/${name}.${design}.md`].find((file) => existsSync(`${root}/${file}`));
}
