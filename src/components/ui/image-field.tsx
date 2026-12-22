"use client"

import { cn } from '@/lib/utils'
import { Input } from './input'

/** Маленькая картинка в таблицах. Адреса вводит админ, поэтому без next/image и списка доменов. */
export const Thumb = ({ src, alt, className }: { src?: string, alt: string, color?: string, className?: string }) => (
  <span className={cn('block h-12 w-12 shrink-0 overflow-hidden rounded-md bg-muted', className)}>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    {src ? <img src={src} alt={alt} className="h-full w-full object-cover" /> : null}
  </span>
)

interface ImageFieldProps {
  kind: 'product' | 'billboard'
  value: string
  onChange: (url: string) => void
  disabled?: boolean
}

/** Адрес картинки и её превью. */
export const ImageField = ({ kind, value, onChange, disabled }: ImageFieldProps) => (
  <div className="space-y-3">
    <Input
      aria-label="Адрес картинки"
      disabled={disabled}
      placeholder="https://images.unsplash.com/…"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
    {/^https?:/.test(value) ? (
      <Thumb src={value} alt="Превью" className={kind === 'billboard' ? 'aspect-[2.4/1] h-auto w-full' : 'h-40 w-40'} />
    ) : null}
  </div>
)
