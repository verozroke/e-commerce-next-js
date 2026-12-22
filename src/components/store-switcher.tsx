"use client"

import { FC, useState } from 'react'
import { Store } from '@prisma/client'
import { useStoreModal } from '@/hooks/use-store-modal'
import { useParams } from 'next/navigation'
import { useRouter } from 'next/navigation'
import { Popover, PopoverTrigger, PopoverContent } from './ui/popover'
import { Button } from './ui/button'
import { Check, ChevronsUpDown, PlusCircle, Store as StoreIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator } from './ui/command'

type PopoverTriggerProps = React.ComponentPropsWithoutRef<typeof PopoverTrigger>


interface StoreSwitcherProps extends PopoverTriggerProps {
  items: Store[]
}

const StoreSwitcher: FC<StoreSwitcherProps> = ({ className, items = [] }) => {

  const storeModal = useStoreModal()
  const params = useParams()
  const router = useRouter()

  const formattedItems = items.map(item => ({
    label: item.name,
    value: item.id,
  }))

  const currentStore = formattedItems.find(item => item.value === params.storeId)

  const [open, setOpen] = useState<boolean>(false);

  const onStoreSelect = (store: { value: string, label: string }) => {
    setOpen(false)

    router.push(`/${store.value}`)
  }

  return <Popover open={open} onOpenChange={setOpen}>
    <PopoverTrigger asChild>
      <Button variant='outline' size='sm' role='combobox' aria-label='Выбрать магазин' className={cn('w-[200px] min-w-0 justify-between', className)}>
        <StoreIcon className='mr-2 h-4 w-4' />
        <span className='truncate'>{currentStore?.label}</span>
        <ChevronsUpDown className='ml-auto h-4 w-4 shrink-0 opacity-50' />
      </Button>
    </PopoverTrigger>
    <PopoverContent className='w-[200px] p-0'>
      <Command>
        <CommandList>
          <CommandInput placeholder='Найти магазин' />
          <CommandEmpty>Такого магазина нет</CommandEmpty>
          <CommandGroup heading='Магазины'>
            {formattedItems.map(store => {
              return <CommandItem
                key={store.value}
                onSelect={() => onStoreSelect(store)}
                className='text-sm'
              >
                <StoreIcon className='mr-2 h-4 w-4' />
                {store.label}
                <Check className={cn('ml-auto h-4 w-4', currentStore?.value === store.value ? 'opacity-100' : 'opacity-0')} />
              </CommandItem>
            })}
          </CommandGroup>
        </CommandList>
        <CommandSeparator />
        <CommandList>
          <CommandGroup>
            <CommandItem
              onSelect={() => {
                setOpen(false)
                storeModal.onOpen()
              }}
            >
              <PlusCircle className='mr-2 h-5 w-5' />
              Новый магазин
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </PopoverContent>
  </Popover >
}

export default StoreSwitcher
