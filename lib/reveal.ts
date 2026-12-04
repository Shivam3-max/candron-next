/**
 * Callback ref for a form's success message. When a long form is swapped for a short message,
 * the page keeps its scroll position, so on phones the message lands above the screen and the
 * visitor sees no confirmation. This scrolls it into view (only when it is out of view).
 */
export function revealOnMount(el: HTMLElement | null) {
  if (!el) return
  const r = el.getBoundingClientRect()
  if (r.top < 120 || r.bottom > window.innerHeight) el.scrollIntoView({ block: 'center', behavior: 'smooth' })
}
