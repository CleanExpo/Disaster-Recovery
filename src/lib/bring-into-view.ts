/** A ref for a message that has just appeared: a customer who pressed a button further down the page has to see it. */
export function bringIntoView(element: HTMLElement | null) {
  element?.scrollIntoView({ block: 'center' });
}
