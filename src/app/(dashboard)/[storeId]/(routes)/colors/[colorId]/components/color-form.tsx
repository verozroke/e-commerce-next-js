"use client"

import Heading from '@/components/heading'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { zodResolver } from '@hookform/resolvers/zod'
import { Color } from '@prisma/client'
import { Trash } from 'lucide-react'
import { FC, useState } from 'react'
import * as  z from 'zod'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { useForm } from "react-hook-form"
import { useMutation } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { errorMessage } from '@/lib/utils'
import { useParams, useRouter } from 'next/navigation'
import AlertModal from '@/components/modals/alert-modal'
import colorService from '@/services/color.service'


const formSchema = z.object({
  name: z.string().trim().min(1, 'Заполните поле'),
  value: z.string().regex(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i, {
    message: 'Нужен цвет в формате #a4573d'
  }),
})

export type ColorFormValidator = z.infer<typeof formSchema>


interface ColorFormProps {
  initialData: Color | null
}



const ColorForm: FC<ColorFormProps> = ({ initialData }) => {

  const [open, setOpen] = useState<boolean>(false);

  const params = useParams()
  const router = useRouter()

  const title = initialData ? 'Цвет' : 'Новый цвет'
  const description = initialData ? 'Изменения сразу видны в магазине' : 'Сразу появится в магазине'
  const toastMessage = initialData ? 'Цвет сохранён' : 'Цвет создан'
  const action = initialData ? 'Сохранить' : 'Создать'

  const form = useForm<ColorFormValidator>({
    resolver: zodResolver(formSchema),
    defaultValues: initialData || {
      name: '',
      value: '',

    }
  })

  const { mutate: toggleColor, isLoading: isColorLoading } = useMutation({
    mutationFn: async ({ body, storeId }: { body: ColorFormValidator, storeId: string }) => {
      if (initialData) {
        return colorService.updateColor(storeId, params.colorId as string, body)
      } else {
        return colorService.createColor(storeId, body)
      }
    },
    onSuccess: () => {
      router.push(`/${params.storeId}/colors`)
      router.refresh()
      toast.success(toastMessage)
    },
    onError: (err: any) => {
      toast.error(errorMessage(err))
    }
  })

  const { mutate: deleteColor, isLoading: isDeleteLoading } = useMutation({
    mutationFn: async (storeId: string) => {
      return colorService.deleteColor(storeId, params.colorId as string)
    },
    onSuccess: () => {
      toast.success('Цвет удалён')
      router.push(`/${params.storeId}/colors`)
      router.refresh()

      setOpen(false)
    },
    onError: (err: any) => {
      toast.error(errorMessage(err))
      setOpen(false)
    }
  })


  const onSubmit = async (data: ColorFormValidator) => {
    toggleColor({ body: data, storeId: params.storeId as string })
  }

  return <>
    <AlertModal
      isOpen={open}
      onClose={() => setOpen(false)}
      onConfirm={() => deleteColor(params.storeId as string)}
      loading={isDeleteLoading}

    />
    <div className="flex items-center justify-between">
      <Heading
        title={title}
        description={description}
      />
      {initialData ? <Button variant='destructive' size='icon' aria-label='Удалить' onClick={() => setOpen(true)}>
        <Trash className='w-4 h-4' />
      </Button> : null}
    </div>
    <Separator />
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 w-full">
        <div className="grid gap-6 md:grid-cols-3 md:gap-8">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Название</FormLabel>
                <FormControl>
                  <Input disabled={isColorLoading} placeholder="Например, Терракота" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

        </div>
        <div className='grid gap-6 md:grid-cols-3 md:gap-8'>
          <FormField
            control={form.control}
            name="value"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Значение</FormLabel>
                <div className="flex items-center gap-x-3">
                  <FormControl>
                    <Input disabled={isColorLoading} placeholder="#a4573d" {...field} />
                  </FormControl>
                    <input
                      type="color"
                      aria-label="Выбрать цвет"
                      className="h-11 w-14 shrink-0 cursor-pointer rounded-md border bg-background p-1 md:h-10"
                      disabled={isColorLoading}
                      value={/^#[0-9a-f]{6}$/i.test(field.value) ? field.value : '#a4573d'}
                      onChange={(e) => field.onChange(e.target.value)}
                    />
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <Button disabled={isColorLoading} className="ml-auto" type="submit">
          {action}
        </Button>
      </form>
    </Form>
  </>
}

export default ColorForm
