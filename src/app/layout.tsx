

import './globals.css'
import type { Metadata } from 'next'
import { ModalProvider } from '@/providers/modal-provider'
import { ToasterProvider } from '@/providers/toast-provider'
import QueryProvider from '@/components/query-provider'
import { ClerkProvider } from '@clerk/nextjs'
import { ThemeProvider } from '@/providers/theme-provider'



export const metadata: Metadata = {
  title: 'Админка магазина',
  description: 'Товары, категории, билборды и заказы',

}


export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {


  return (
    <QueryProvider>
      <ClerkProvider>
        <html lang="ru">
          <head>
            <link rel="preconnect" href="https://fonts.googleapis.com" />
            <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin='' />
            <link href="https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
          </head>
          <body>
            <ToasterProvider />
            <ThemeProvider
              attribute="class"
              defaultTheme="system"
              enableSystem
            >
              <ModalProvider />
              {children}
            </ThemeProvider>
          </body>
        </html>
      </ClerkProvider>
    </QueryProvider>
  )
}
