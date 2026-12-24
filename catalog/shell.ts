/** Frame of the catalog pages: navigation in narrow windows and light/dark switch. */
const menu = document.querySelector<HTMLButtonElement>('#menu')!;
const theme = document.querySelector<HTMLButtonElement>('#theme')!;

function openMenu(open: boolean) {
  document.body.classList.toggle('nav-open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.addEventListener('click', () => openMenu(!document.body.classList.contains('nav-open')));
document.querySelector('#scrim')!.addEventListener('click', () => openMenu(false));
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || !document.body.classList.contains('nav-open')) return;
  openMenu(false);
  menu.focus();
});

const KEY = 'h5-catalog-theme';
const schemes = [['light dark', 'System'], ['light', 'Light'], ['dark', 'Dark']] as const;
let current = 0;
function applyTheme(index: number) {
  current = index;
  const [scheme, name] = schemes[index]!;
  document.documentElement.style.colorScheme = scheme;
  theme.textContent = `Theme: ${name}`;
}
// Storage may be blocked, for example for files opened locally.
try { applyTheme(Math.max(0, schemes.findIndex(([scheme]) => scheme === localStorage.getItem(KEY)))); } catch {}
theme.addEventListener('click', () => {
  applyTheme((current + 1) % schemes.length);
  try { localStorage.setItem(KEY, schemes[current]![0]); } catch {}
});
