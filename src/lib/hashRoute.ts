import { useSyncExternalStore } from 'react'

export const PAGE_IDS = [
  'manage',
  'check-in',
  'flight-status',
  'plan',
  'offers',
  'loyalty',
  'help',
  'our-brand',
] as const

export type PageId = (typeof PAGE_IDS)[number]

/** Full-width screens outside the sidebar layout: the booking steps and the seat explorer */
const SCREEN_IDS = ['book', 'seats'] as const
export type ScreenId = (typeof SCREEN_IDS)[number]

export interface HashRoute {
  /** null on the home page */
  page: PageId | ScreenId | null
  /** Element to scroll to, on the home page or within a page */
  section: string | null
}

/** Pages live at #/page/section; anything else, such as #flights, is a spot on the home page. */
function parseHash(hash: string): HashRoute {
  if (!hash.startsWith('#/')) return { page: null, section: hash.slice(1) || null }
  const [page, section] = hash.slice(2).split('/')
  const match = [...PAGE_IDS, ...SCREEN_IDS].find((id) => id === page)
  return match ? { page: match, section: section || null } : { page: null, section: null }
}

let current = parseHash(window.location.hash)
const listeners = new Set<() => void>()

function refresh() {
  current = parseHash(window.location.hash)
  listeners.forEach((notify) => notify())
}
window.addEventListener('hashchange', refresh)

function subscribe(notify: () => void) {
  listeners.add(notify)
  return () => listeners.delete(notify)
}

/** A new object for every navigation, so effects also run when the same link is followed again. */
export function useHashRoute(): HashRoute {
  return useSyncExternalStore(subscribe, () => current)
}

export function navigate(hash: string) {
  if (window.location.hash === hash) refresh()
  else window.location.hash = hash
}
