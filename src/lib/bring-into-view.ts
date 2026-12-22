/**
 * A ref for a message that has just appeared: a customer who pressed a button further down the page has to see it.
 * Instant, because the site's smooth scrolling stops half way when the page changes height under it.
 */
export function bringIntoView(element: HTMLElement | null) {
  element?.scrollIntoView({ block: 'center', behavior: 'instant' });
}
