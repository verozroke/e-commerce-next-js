// Серверные компоненты Next — это async-функции. Обычный React их не рисует,
// поэтому оборачиваем каждую в компонент, который дожидается результата и перечитывает данные после изменений.
import { createElement, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import * as runtime from 'react/jsx-runtime'
import { Redirect, useRouter } from './next-navigation'
import { store } from './prisma'

const isServer = (type: any) => typeof type === 'function' && type.constructor.name === 'AsyncFunction'

function ServerComponent({ run, props }: { run: (props: any) => Promise<any>; props: any }) {
  const revision = useSyncExternalStore(store.subscribe, store.revision)
  const router = useRouter()
  const [element, setElement] = useState<any>(null)
  const last = useRef(0)
  useEffect(() => {
    const call = ++last.current
    run(props).then(
      (el) => { if (call === last.current) setElement(el) },
      (err) => { if (call !== last.current) return; if (err instanceof Redirect) router.replace(err.url); else console.error(err) },
    )
  }, [run, props, revision, router])
  useEffect(() => () => { last.current++ }, [])
  return element
}

const wrap = (create: any) => (type: any, props: any, key?: any) =>
  isServer(type) ? runtime.jsx(ServerComponent as any, { run: type, props }, key) : create(type, props, key)

export const jsx = wrap(runtime.jsx)
export const jsxs = wrap(runtime.jsxs)
export const Fragment = runtime.Fragment
export { createElement }
