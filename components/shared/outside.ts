/**
 * Whether a press on a <dialog> is beside it. The area around it belongs to it, so only the
 * position tells the difference.
 */
export function isOutside(e: MouseEvent): boolean {
  const box = e.currentTarget as HTMLElement, r = box.getBoundingClientRect();
  return e.target === box && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom);
}
