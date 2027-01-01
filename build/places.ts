/**
 * Where the files of a design lie: in its package, designs/<design>/
 * (ARCH-framework-and-designs §9, DSGN-designs-share-one-interface §1). The build, the catalog,
 * and the tests find them here.
 *
 * - designs/<design>/<category>/<name>.ts: the entry of a component in the design
 * - designs/<design>/<category>/<name>.json: its specification (ARCH-spec-beside-its-code)
 * - designs/<design>/<category>/<name>.md: what the design says of its drawing, beside the
 *   description of the framework
 * - designs/<design>/pickers/<picker>.json|.md: the same for a picker
 * - designs/<design>/*.ts: the looks that several components share, the icons, and the design
 * - designs/<design>/theme.css: the colors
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

/** Every file of a design for a component or a picker with the extension. */
function scan(root: string, design: string, extension: string): Place[] {
  return [...new Glob(`designs/${design}/*/*.${extension}`).scanSync({ cwd: root })].sort().map((file) => {
    const [, , category, name] = file.slice(0, -extension.length - 1).split('/');
    return { file, design, category: category!, name: name! };
  });
}

/** The folder of a design: its looks, its icons, and the design. */
export const designDir = (design: string) => `designs/${design}`;

/** The theme of a design, its colors. */
export const themeFile = (design: string) => `designs/${design}/theme.css`;

/** The entries of a design, one per component. */
export const entries = (root: string, design: string): Place[] => scan(root, design, 'ts').filter((p) => p.category !== 'pickers');

/** The specification of a design for a component or a picker. */
export const specFile = (design: string, category: string, name: string) => `designs/${design}/${category}/${name}.json`;

/** Every specification of a design, of the components and the pickers. */
export const specs = (root: string, design: string): Place[] => scan(root, design, 'json');

/**
 * What a design says of its drawing of a component or a picker, beside the description of the
 * framework; undefined where it says nothing.
 */
export function drawingFile(root: string, design: string, category: string, name: string): string | undefined {
  const file = `designs/${design}/${category}/${name}.md`;
  return existsSync(`${root}/${file}`) ? file : undefined;
}
