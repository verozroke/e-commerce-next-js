# Магазин: админка

Админка интернет-магазина одежды и API для [витрины](../store). Собрана по видеокурсу Code With Antonio, потом доведена и дополнена.

Можно вести несколько магазинов. В каждом свои билборды, категории, размеры, цвета, товары и заказы, на первой странице выручка за последние 12 месяцев. Каждый товар — отдельная вещь: после оплаты он сам уходит с витрины в архив.

Стек: Next.js 13, TypeScript, Prisma и MySQL, Clerk, Stripe, shadcn/ui, TanStack Table и Query, Recharts.

## Запуск

```
npm install
npx prisma db push
npm run dev
```

| Переменная | Зачем |
| --- | --- |
| `DATABASE_URL` | MySQL |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` | вход через Clerk |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in`, `NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up` | страницы входа |
| `STRIPE_API_KEY`, `STRIPE_WEBHOOK_SECRET` | оплата, вебхук на `/api/webhook` |
| `FRONTEND_STORE_URL` | адрес витрины, куда вернуть покупателя после оплаты |

## Демо

`demo/` собирает витрину и админку в одну статическую страницу: поменяли цену в админке, сразу видно в магазине. Страницы, формы и обработчики API настоящие, подменены Next, Clerk, Prisma и Stripe (`demo/shims`), данные лежат в браузере.

```
npm install
npm install --prefix ../store
npm run demo:build          # статика появится в demo/dist
```

Витрина ищется рядом, в `../store`, другой путь задаёт `STORE_DIR`. Для Vercel: Root Directory `admin`, Install Command `npm install && npm install --prefix ../store`, Build Command `npm run demo:build`, Output Directory `demo/dist`. Ключи не нужны.
