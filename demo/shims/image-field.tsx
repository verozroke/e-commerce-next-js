// Подменяет src/components/ui/image-field.tsx: вместо адреса выбираем готовую иллюстрацию,
// вещь сразу перекрашивается в цвет, выбранный в форме.
import { useFormContext } from 'react-hook-form'
import { cn } from '@/lib/utils'
import { gallery, resolveArt } from '../art'
import { state } from './prisma'

export const Thumb = ({ src, alt, color = '', className }: { src?: string; alt: string; color?: string; className?: string }) => (
  <span className={cn('block h-12 w-12 shrink-0 overflow-hidden rounded-md bg-muted', className)}>
    {src ? <img src={resolveArt(src + (src.includes('billboard') ? '' : color))} alt={alt} className="h-full w-full object-cover" /> : null}
  </span>
)

export function ImageField({ kind, value, onChange, disabled }: { kind: 'product' | 'billboard'; value: string; onChange: (url: string) => void; disabled?: boolean }) {
  const colorId = useFormContext()?.watch('colorId')
  const color = kind === 'product' ? state.tables.color.find((c) => c.id === colorId)?.value ?? '' : ''
  return (
    <div role="radiogroup" aria-label="Картинка" className={cn('grid gap-2', kind === 'billboard' ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-3 sm:grid-cols-4 lg:grid-cols-6')}>
      {gallery[kind].map((item) => (
        <button
          key={item.url} type="button" role="radio" aria-checked={value === item.url} disabled={disabled}
          onClick={() => onChange(item.url)}
          className={cn('overflow-hidden rounded-md border-2 border-border text-left', value === item.url && 'border-primary')}
        >
          <img src={resolveArt(item.url + color)} alt="" className={cn('w-full object-cover', kind === 'billboard' ? 'aspect-[2.4/1]' : 'aspect-square')} />
          <span className="block truncate px-2 py-1.5 text-xs">{item.name}</span>
        </button>
      ))}
    </div>
  )
}
