// next/navigation поверх хеша: #/store/… — витрина, #/admin/… — админка.
import { useMemo, useSyncExternalStore } from 'react'
import { matchRoute } from '../match'
import { store } from './prisma'

export type Location = { app: 'store' | 'admin'; path: string; query: string }

function read(): Location {
  const [path, query = ''] = window.location.hash.replace(/^#/, '').split('?')
  const [, app, ...rest] = path.split('/')
  return { app: app === 'admin' ? 'admin' : 'store', path: '/' + rest.filter(Boolean).join('/'), query }
}

let current = read()
let keepScroll = false
const listeners = new Set<() => void>()
window.addEventListener('hashchange', () => {
  const before = current
  current = read()
  if (!keepScroll && (before.app !== current.app || before.path !== current.path)) window.scrollTo(0, 0)
  keepScroll = false
  listeners.forEach((fn) => fn())
})

export const getLocation = () => current
export const useLocation = () => useSyncExternalStore((fn) => { listeners.add(fn); return () => listeners.delete(fn) }, getLocation)

const patterns: [string, true][] = []
export const registerPatterns = (list: string[]) => list.forEach((p) => patterns.push([p, true]))

const router = {
  push(url: string, options?: { scroll?: boolean }) { keepScroll = options?.scroll === false; window.location.hash = `/${current.app}${url}` },
  replace(url: string) {
    // без записи в истории; событие hashchange при этом приходит как обычно
    window.location.replace(`#/${current.app}${url}`)
  },
  refresh() { store.changed() },
  back() { window.history.back() },
}
export const useRouter = () => router
export const usePathname = () => useLocation().path
export const useParams = () => { const { path } = useLocation(); return useMemo(() => matchRoute(patterns, path)?.params ?? {}, [path]) }
export const useSearchParams = () => { const { query } = useLocation(); return useMemo(() => new URLSearchParams(query), [query]) }

export class Redirect extends Error { constructor(public url: string) { super(`redirect ${url}`) } }
export const redirect = (url: string) => { throw new Redirect(url) }
