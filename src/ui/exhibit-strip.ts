import { el } from './dom.js'

/**
 * The exhibit strip: one jump link per panel, numbered 01 to 04, in the order
 * the page argues in. The panels are sections of one long page, so each link
 * is a plain in-page anchor to the panel's own id; the number is aria-hidden,
 * so a screen reader names each link by its title alone.
 *
 * The link of the panel being read carries aria-current="true": the panel
 * whose top most recently passed a line just below the top of the viewport.
 */
export const EXHIBITS = [
  { id: 'panel-1', title: 'The picture first' },
  { id: 'panel-2', title: 'The real exchange' },
  { id: 'panel-3', title: 'What the eavesdropper has' },
  { id: 'panel-4', title: 'What it buys, and what it does not' },
] as const

export function exhibitStrip(): HTMLElement {
  return el('nav', { class: 'exhibit-strip', 'aria-label': 'Exhibits' }, [
    el(
      'ol',
      { role: 'list' },
      EXHIBITS.map((exhibit, index) =>
        el('li', {}, [
          el('a', { class: 'exhibit-strip-item', href: `#${exhibit.id}` }, [
            el('span', { class: 'exhibit-strip-num', 'aria-hidden': 'true' }, [
              String(index + 1).padStart(2, '0'),
            ]),
            ` ${exhibit.title}`,
          ]),
        ]),
      ),
    ),
  ])
}

export function mountExhibitStrip(root: ParentNode): void {
  const links = Array.from(root.querySelectorAll<HTMLAnchorElement>('a.exhibit-strip-item[href^="#"]'))
  if (links.length === 0) return

  const update = (): void => {
    const line = 24
    let current: HTMLAnchorElement | null = null
    for (const link of links) {
      const target = document.getElementById(link.hash.slice(1))
      if (target && target.getBoundingClientRect().top <= line) current = link
    }
    for (const link of links) {
      if (link === current) link.setAttribute('aria-current', 'true')
      else link.removeAttribute('aria-current')
    }
  }

  // Browsers fire scroll at most once per frame, so update needs no throttle.
  window.addEventListener('scroll', update, { passive: true })
  window.addEventListener('resize', update)
  window.addEventListener('hashchange', update)
  update()
}
