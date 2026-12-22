import axios from "axios"
import { type ClassValue, clsx } from "clsx"
import { format } from "date-fns"
import { ru } from "date-fns/locale"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const formatter = new Intl.NumberFormat("ru-KZ", {
  style: 'currency',
  currency: 'KZT',
  currencyDisplay: 'narrowSymbol',
  maximumFractionDigits: 0
})

export const formatDate = (date: Date) => format(date, 'd MMMM yyyy', { locale: ru })

/** Текст ошибки для уведомления: сервер объясняет причину, сеть просто падает. */
export function errorMessage(err: unknown) {
  if (axios.isAxiosError(err) && typeof err.response?.data === 'string' && err.response.status < 500 && err.response.data) {
    return err.response.data
  }
  return 'Не получилось. Попробуйте ещё раз'
}

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // без доступа к буферу (http, встроенная страница) копируем через выделение
    const area = document.createElement('textarea')
    area.value = text
    area.style.cssText = 'position:fixed;opacity:0'
    document.body.append(area)
    area.select()
    const ok = document.execCommand?.('copy') ?? false
    area.remove()
    return ok
  }
}
