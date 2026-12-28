/**
 * Scrolls a list so that an item is visible. Not scrollIntoView: that would also scroll the page.
 */
export function reveal(list: HTMLElement, item: HTMLElement | null) {
  if (!item) return;
  const padding = parseFloat(getComputedStyle(list).paddingTop);
  const top = item.offsetTop - padding, bottom = item.offsetTop + item.offsetHeight + padding;
  if (top < list.scrollTop) list.scrollTop = top;
  else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight;
}
