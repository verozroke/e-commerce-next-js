"use client";

import Link from "next/link"
import { useParams, usePathname } from "next/navigation";

import { ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

export function MainNav({
  className,
  ...props
}: React.HTMLAttributes<HTMLElement>) {
  const pathname = usePathname();
  const params = useParams();

  const routes = [
    {
      href: `/${params.storeId}`,
      label: 'Обзор',
      active: pathname === `/${params.storeId}`,
    },
    {
      href: `/${params.storeId}/billboards`,
      label: 'Билборды',
      active: pathname.startsWith(`/${params.storeId}/billboards`),
    },
    {
      href: `/${params.storeId}/categories`,
      label: 'Категории',
      active: pathname.startsWith(`/${params.storeId}/categories`),
    },
    {
      href: `/${params.storeId}/sizes`,
      label: 'Размеры',
      active: pathname.startsWith(`/${params.storeId}/sizes`),
    },
    {
      href: `/${params.storeId}/colors`,
      label: 'Цвета',
      active: pathname.startsWith(`/${params.storeId}/colors`),
    },
    {
      href: `/${params.storeId}/products`,
      label: 'Товары',
      active: pathname.startsWith(`/${params.storeId}/products`),
    },
    {
      href: `/${params.storeId}/orders`,
      label: 'Заказы',
      active: pathname.startsWith(`/${params.storeId}/orders`),
    },
    {
      href: `/${params.storeId}/settings`,
      label: 'Настройки',
      active: pathname.startsWith(`/${params.storeId}/settings`),
    },
  ]

  const current = routes.find((route) => route.active)

  return (
    <nav className={className} aria-label="Разделы админки" {...props}>
      {/* телефон и планшет: выпадающий список разделов */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="w-full justify-between lg:hidden">
            {current?.label ?? 'Разделы'}
            <ChevronDown className="h-4 w-4 opacity-50" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-[calc(100vw-2rem)] max-w-sm lg:hidden">
          {routes.map((route) => (
            <DropdownMenuItem key={route.href} asChild>
              <Link href={route.href} className={cn('w-full', route.active && 'font-semibold')}>{route.label}</Link>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <div className="hidden items-center space-x-4 lg:flex xl:space-x-6">
        {routes.map((route) => (
          <Link
            key={route.href}
            href={route.href}
            className={cn(
              'py-2 text-sm font-medium transition-colors hover:text-primary',
              route.active ? 'text-black dark:text-white' : 'text-muted-foreground'
            )}
          >
            {route.label}
          </Link>
        ))}
      </div>
    </nav>
  )
}
