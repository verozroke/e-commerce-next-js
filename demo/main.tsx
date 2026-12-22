import './api'
import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Toaster } from 'react-hot-toast'
import { RotateCcw } from 'lucide-react'

import AdminLayout from '@/app/(dashboard)/[storeId]/layout'
import Overview from '@/app/(dashboard)/[storeId]/(routes)/page'
import Billboards from '@/app/(dashboard)/[storeId]/(routes)/billboards/page'
import Billboard from '@/app/(dashboard)/[storeId]/(routes)/billboards/[billboardId]/page'
import Categories from '@/app/(dashboard)/[storeId]/(routes)/categories/page'
import Category from '@/app/(dashboard)/[storeId]/(routes)/categories/[categoryId]/page'
import Sizes from '@/app/(dashboard)/[storeId]/(routes)/sizes/page'
import Size from '@/app/(dashboard)/[storeId]/(routes)/sizes/[sizeId]/page'
import Colors from '@/app/(dashboard)/[storeId]/(routes)/colors/page'
import Color from '@/app/(dashboard)/[storeId]/(routes)/colors/[colorId]/page'
import Products from '@/app/(dashboard)/[storeId]/(routes)/products/page'
import Product from '@/app/(dashboard)/[storeId]/(routes)/products/[productId]/page'
import Orders from '@/app/(dashboard)/[storeId]/(routes)/orders/page'
import Settings from '@/app/(dashboard)/[storeId]/(routes)/settings/page'
import RootLayout from '@/app/(root)/layout'
import Root from '@/app/(root)/(routes)/page'
import QueryProvider from '@/components/query-provider'
import { Button } from '@/components/ui/button'
import Modal from '@/components/ui/modal'
import { ModalProvider as AdminModals } from '@/providers/modal-provider'
import { ThemeProvider } from '@/providers/theme-provider'

import Home from '@store/app/(routes)/page'
import Cart from '@store/app/(routes)/cart/page'
import StoreCategory from '@store/app/(routes)/category/[categoryId]/page'
import StoreProduct from '@store/app/(routes)/product/[productId]/page'
import Footer from '@store/components/Footer'
import Navbar from '@store/components/Navbar'
import useCart from '@store/hooks/use-cart'
import StoreModals from '@store/providers/ModalProvider'

import { matchRoute } from './match'
import PayPage from './pay'
import { registerPatterns, useLocation } from './shims/next-navigation'
import { state, store } from './shims/prisma'

type Page = (props: any) => any
const adminRoutes: [string, Page][] = [
  ['/', Root as Page],
  ['/[storeId]', Overview as Page], ['/[storeId]/orders', Orders as Page], ['/[storeId]/settings', Settings as Page],
  ['/[storeId]/billboards', Billboards as Page], ['/[storeId]/billboards/[billboardId]', Billboard as Page],
  ['/[storeId]/categories', Categories as Page], ['/[storeId]/categories/[categoryId]', Category as Page],
  ['/[storeId]/sizes', Sizes as Page], ['/[storeId]/sizes/[sizeId]', Size as Page],
  ['/[storeId]/colors', Colors as Page], ['/[storeId]/colors/[colorId]', Color as Page],
  ['/[storeId]/products', Products as Page], ['/[storeId]/products/[productId]', Product as Page],
]
const storeRoutes: [string, Page][] = [
  ['/', Home as Page], ['/cart', Cart as Page], ['/pay/[orderId]', PayPage],
  ['/category/[categoryId]', StoreCategory as Page], ['/product/[productId]', StoreProduct as Page],
]
registerPatterns([...storeRoutes, ...adminRoutes].map(([p]) => p))

const Missing = () => <p className="px-4 py-24 text-center">Такой страницы нет</p>

function Admin({ path }: { path: string }) {
  const match = matchRoute(adminRoutes, path)
  const storeId = match?.params.storeId

  // Витрина показывает тот магазин, который открыт в админке
  useEffect(() => {
    if (!storeId || !state.tables.store.some((s) => s.id === storeId)) return
    const onOrders = path.endsWith('/orders')
    if (state.currentStore !== storeId || (onOrders && state.newOrders)) {
      state.currentStore = storeId
      if (onOrders) state.newOrders = 0
      store.changed()
    }
  }, [storeId, path])

  if (!match) return <Missing />
  const Current = match.value
  const Layout = (storeId ? AdminLayout : RootLayout) as Page
  return (
    <div className="min-h-[calc(100dvh-52px)] bg-background text-foreground">
      <AdminModals />
      <Layout key={storeId ?? 'root'} params={match.params}><Current key={path} params={match.params} /></Layout>
    </div>
  )
}

function Store({ path, query }: { path: string; query: string }) {
  const match = matchRoute(storeRoutes, path)
  const Current = match?.value ?? Missing
  return (
    <div className="flex min-h-[calc(100dvh-52px)] flex-col bg-white text-black">
      <StoreModals />
      <Navbar />
      <main className="flex-1"><Current key={path} params={match?.params ?? {}} searchParams={Object.fromEntries(new URLSearchParams(query))} /></main>
      <Footer />
    </div>
  )
}

function App() {
  const { app, path, query } = useLocation()
  const [, redraw] = useState(0)
  const [resetting, setResetting] = useState(false)
  const last = useRef({ store: '/', admin: `/${state.currentStore}` })
  last.current[app] = path + (query ? `?${query}` : '')
  useEffect(() => store.subscribe(() => redraw((n) => n + 1)), [])

  const open = (target: 'store' | 'admin') => {
    if (target === app) return
    const orders = target === 'admin' && state.newOrders > 0
    window.location.hash = `/${target}${orders ? `/${state.currentStore}/orders` : last.current[target]}`
  }
  const reset = () => {
    setResetting(false)
    useCart.getState().removeAll()
    store.reset()
    last.current = { store: '/', admin: `/${state.currentStore}` }
    window.location.hash = '/store/'
  }
  const tab = (target: 'store' | 'admin', label: string, badge = 0) => (
    <button
      type="button" role="tab" aria-selected={app === target} onClick={() => open(target)}
      className={`flex min-h-[44px] items-center gap-2 border-b-2 px-3 text-sm font-medium ${app === target ? 'border-white text-white' : 'border-transparent text-neutral-400 hover:text-white'}`}
    >
      {label}
      {badge > 0 && <span className="min-w-[20px] rounded-full bg-white px-1.5 text-center text-xs font-semibold leading-5 text-black" aria-label={`новых заказов: ${badge}`}>{badge}</span>}
    </button>
  )

  return (
    <ThemeProvider attribute="class" defaultTheme="light" forcedTheme={app === 'store' ? 'light' : undefined}>
      <div className="flex h-[52px] items-center gap-1 bg-neutral-900 px-1 sm:px-4">
        <div role="tablist" aria-label="Сторона демо" className="flex h-full items-end">{tab('store', 'Магазин')}{tab('admin', 'Админка', state.newOrders)}</div>
        <span className="ml-auto text-right text-xs leading-tight text-neutral-400">Демо, данные<br className="sm:hidden" /> примерные</span>
        <button type="button" aria-label="Начать демо заново" title="Начать заново" className="flex h-11 w-11 shrink-0 items-center justify-center text-neutral-400 hover:text-white" onClick={() => setResetting(true)}><RotateCcw size={18} /></button>
      </div>
      {app === 'admin' ? <Admin path={path} /> : <Store path={path} query={query} />}
      <Modal title="Начать заново?" description="Товары, заказы и корзина вернутся к начальному виду" isOpen={resetting} onClose={() => setResetting(false)}>
        <div className="flex justify-end gap-2 pt-4">
          <Button variant="secondary" onClick={() => setResetting(false)}>Отмена</Button>
          <Button onClick={reset}>Начать заново</Button>
        </div>
      </Modal>
      <Toaster containerStyle={{ top: 64 }} />
    </ThemeProvider>
  )
}

createRoot(document.getElementById('app')!).render(<QueryProvider><App /></QueryProvider>)
