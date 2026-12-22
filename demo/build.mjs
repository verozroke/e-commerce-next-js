// Сборка демо: node demo/build.mjs → demo/dist (index.html, app.js, app.css).
// Берёт настоящие страницы и API админки и страницы витрины, подменяет только Next, Clerk, Prisma и Stripe.
import * as esbuild from 'esbuild'
import postcss from 'postcss'
import tailwind from 'tailwindcss'
import autoprefixer from 'autoprefixer'
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const demo = path.dirname(fileURLToPath(import.meta.url))
const admin = path.dirname(demo)
const shop = [process.env.STORE_DIR, '../store', '../e-commerce-store-next-13'].filter(Boolean).map((p) => path.resolve(admin, p)).find((p) => fs.existsSync(path.join(p, 'app')))
if (!shop) throw new Error('Не нашёл витрину. Положите её рядом в папку store или укажите STORE_DIR')

const dist = path.join(demo, 'dist')
const shim = (name) => path.join(demo, 'shims', name)
const inside = (dir, file) => file.startsWith(dir + path.sep) && !file.slice(dir.length).includes(`${path.sep}node_modules${path.sep}`)

const replaced = {
  'next/navigation': shim('next-navigation.ts'), 'next/link': shim('next-link.tsx'), 'next/image': shim('next-image.tsx'),
  'next/server': shim('next-server.ts'), 'next/headers': shim('next-headers.ts'), '@clerk/nextjs': shim('clerk.tsx'), stripe: shim('stripe.ts'),
  '@/lib/prisma.db': shim('prisma.ts'), '@/components/ui/image-field': shim('image-field.tsx'), '@/hooks/use-origin': shim('use-origin.ts'),
}

const swap = {
  name: 'demo-shims',
  setup(build) {
    build.onResolve({ filter: /.*/ }, async ({ path: id, importer, kind, resolveDir, pluginData }) => {
      if (kind === 'entry-point' || pluginData?.done) return
      const ours = inside(admin, importer) || inside(shop, importer)
      if (id === 'react/jsx-runtime' && ours && importer !== shim('jsx.ts')) return { path: shim('jsx.ts') }
      if (ours && replaced[id]) return { path: replaced[id] }
      const again = (p, dir) => build.resolve(p, { kind, resolveDir: dir, pluginData: { done: true } })
      if (id.startsWith('@store/')) return again('./' + id.slice(7), shop)
      if (id.startsWith('@/')) return again('./' + id.slice(2), inside(shop, importer) ? shop : path.join(admin, 'src'))
      // одни и те же React, axios и уведомления на обе половины
      if (/^(react|react-dom|axios|react-hot-toast)(\/|$)/.test(id) && !resolveDir.startsWith(admin)) return again(id, admin)
    })
  },
}

fs.mkdirSync(dist, { recursive: true })
await esbuild.build({
  entryPoints: { app: path.join(demo, 'main.tsx') },
  outdir: dist,
  bundle: true, minify: true, format: 'esm', target: 'es2020', charset: 'utf8', jsx: 'automatic',
  tsconfigRaw: {}, loader: { '.ico': 'dataurl' },
  define: {
    'process.env.NODE_ENV': '"production"',
    'process.env': JSON.stringify({ NEXT_PUBLIC_API_URL: '/api/current', FRONTEND_STORE_URL: '#/store', STRIPE_API_KEY: 'demo', STRIPE_WEBHOOK_SECRET: 'demo' }),
    fetch: 'demoFetch',
  },
  inject: [shim('inject.ts')],
  plugins: [swap],
  logLevel: 'info',
})

const css = path.join(admin, 'src/app/globals.css')
const config = { ...require(path.join(admin, 'tailwind.config.js')), content: [`${admin}/src/**/*.tsx`, `${demo}/**/*.tsx`, `${shop}/app/**/*.tsx`, `${shop}/components/**/*.tsx`] }
const { css: out } = await postcss([tailwind(config), autoprefixer]).process(fs.readFileSync(css, 'utf8'), { from: css })
fs.writeFileSync(path.join(dist, 'app.css'), (await esbuild.transform(out, { loader: 'css', minify: true })).code)
fs.copyFileSync(path.join(demo, 'index.html'), path.join(dist, 'index.html'))
