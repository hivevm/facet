# ADR 022: A browser bundle per design, and each design brings its typeface
Status: accepted (2026-12-28). Issue #9 and its comment.

facet ships one npm package per design (ADR 003), with imports by bare specifier (`lit`, `@hivevm/facet/...`) that a bundler or an import map
resolves. Some projects serve their UI as static files, with no build step and no package manager: a page loads plain `<script type="module">`,
and every third-party file is a copy of a pinned release whose checksum is recorded beside it. They could not use facet.
And no design shipped its typeface: a page showed whichever of the named fonts the visitor's system had.

## Decision
- **A browser bundle per design, besides the npm packages.** `bun build.ts browser` (`build/browser.ts`) builds, per design:
  - ES modules with relative imports only, and Lit included, in its production build.
  - `facet.js`, which registers every component, and `<name>.js` per component, for example `select.js`. Each exports the classes, as the packages do.
  - What they share, Lit among it, in `chunks/`, so that a tag is registered once and Lit is loaded once, whichever entries a page loads.
  - `theme.css`, `typeface.css`, `fonts/`, `LICENSE` and `NOTICE` of facet, the licences of Lit in `licenses/`, a short `README.md`,
    and `SHA256SUMS` over every other file.
- **Not minified.** A project that keeps a copy can read and audit what it runs, and the size is mostly the fonts anyway
  (about 1 MB per design unpacked, 300 to 450 KB as an archive).
- **Releases.** A tag `v<version>` (SemVer) runs `.github/workflows/release.yml`. It checks that the tag matches `package.json`, runs typecheck
  and tests, and builds `dist/release/facet-<design>-<version>.tar.gz`, one per design, with the bundle in a folder of the same name, and
  `SHA256SUMS` over the archives. It publishes them as the assets of a release; a version with a suffix is a pre-release. The archives do not depend
  on the time or the user that builds them (sorted, without times and owners), so a build can be repeated and compared.
  The actions are pinned by commit.
- **The npm packages stay as they are** (ADR 003): Lit is a dependency, not bundled, so a project shares one copy with facet, also for
  extending styles with `css` from `lit`. A page does not load the bundle and the package together: both register the same tags.
- **Each design brings its typeface** (`build/typeface.ts`), in the npm package and in the bundle alike:
  Roboto in Material, Inter in compact, IBM Plex Sans in Carbon. They are the families that the designs already name first.
  - Variable fonts in woff2, upright, at weights 100 to 900 (Plex 100 to 700). The designs use 400, 500 and 600 and no italics.
  - One file per script with its `unicode-range`, as their sources ship them: a browser loads only those of the characters on a page.
  - `typeface.css` declares them under the family that the design asks for; `theme.css` imports it in its first line.
    Nothing else is needed on a page.
  - The files come unchanged from development dependencies, pinned exactly: Roboto and Inter from `@fontsource-variable/*`, IBM Plex Sans
    from IBM's own `@ibm/plex-sans-variable` (its split files and their `unicode-range`s). The version is named in `typeface.css`.
  - All three are under the SIL Open Font License 1.1, which allows redistributing and embedding them. The licence lies beside the files,
    `fonts/<Family>-OFL.txt`, and the README names it.
  - IBM Plex has the Reserved Font Name "Plex": a modified version may not carry the name. Subsets made by others, such as those of
    Fontsource, might count as modified versions. So Carbon takes the files that IBM itself publishes, already split for the web: the Font
    Software as it is, under its name, the plain case of the licence. `typeface.css` only names the family as the design asks for it,
    "IBM Plex Sans" instead of IBM's "IBM Plex Sans Var", and refers to the files in `fonts/`; the files and their names stay IBM's.
    The licences of Inter and Roboto declare no Reserved Font Name, so the subsets of Fontsource may keep their names.
  - `@ibm/plex-sans-variable` has an install script that sends usage data to IBM (`@ibm/telemetry-js`). Bun runs install scripts of
    trusted dependencies only, and facet trusts none (`trustedDependencies` is empty, a test checks it), so the script does not run.
- **Compact keeps Inter, after a trial of Hanken Grotesk** (comment on PR #17). Hanken Grotesk would suit the warm look of ADR 021 and
  fits the licence as Inter does (OFL 1.1, no Reserved Font Name). Both faces were compared in a headless Chromium on the compact catalog
  pages of data table, tree, list, menu, select, fields, chips, buttons, tabs, segmented button, calendar and time picker, light and dark:
  - Small sizes: Hanken Grotesk has an x-height of 0.493 em against 0.546 em; at Compact's 10 to 14 px it reads smaller and lighter, it
    would need about 1 px more to match. Against it.
  - Line boxes: the middle of capitals sits within 1 px of the middle of button, chip, tab, segment and input in both faces. Even.
  - Figures: Hanken Grotesk has tabular figures only, Inter proportional ones with `tnum`; numbers line up in the data table in both. Even.
  - `Il1`, `O0`, `rn`/`m`: `I` and `l` are hard to tell apart in both. Even.
  - Scripts: Hanken Grotesk has no basic Cyrillic and no Greek; Russian and Greek text falls back to another face, visibly, mixed within
    a word. Against it.
  - Size: 72 KB of woff2 against 324 KB (Latin alone 35 KB against 48 KB). For it.

  Small sizes and scripts weigh more than the size of the files, so Compact keeps Inter.
- **Nothing loads a file from another host.** No font, stylesheet, script or image from a CDN: every file a component needs is in the package
  and in the bundle.
- **The typeface hook stays.** `--h5-compact-typeface`, `--h5-carbon-typeface` and `--md-ref-typeface-plain` are for a typeface of a project's
  own, such as that of its brand. The files of the design are then not loaded, since no text uses them.

## Tests
`test/browser-bundle.test.ts` builds every bundle into a temporary folder and checks:
- that no file imports a bare specifier
- that every component has an entry, that a tag is registered in one file only, and that Lit is in one file, in its production build
- that no file loads anything from another host, in CSS (`url()`, `@import`), in imports, `fetch`, `new URL`, `src` and `href`
- that every other URL is known to be text only: the error messages of Lit and XML namespaces
- that nothing from the sources of the packages loads from another host
- that the typeface is the one the design names, its files are all referred to, and its licence lies beside them
- that the licences are there and `SHA256SUMS` lists every other file
- that these checks find what they look for

## Consequences
- The npm packages are larger by the fonts (200 to 330 KB). They gain `typeface.css` and `fonts/*` as entry points.
- A project that replaces the `theme.css` of a package keeps its first line, or imports `typeface.css` itself.
- The catalog still uses the typefaces of the system: it loads the theme files of the repository, without the import.
- Not checked in a browser: that a static page renders with the fonts of the design and requests nothing from another host.
