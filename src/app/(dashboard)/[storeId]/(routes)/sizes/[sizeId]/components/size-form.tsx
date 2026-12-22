"use client"

import Heading from '@/components/heading'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { zodResolver } from '@hookform/resolvers/zod'
import { Size } from '@prisma/client'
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
import sizeService from '@/services/size.service'
import AlertModal from '@/components/modals/alert-modal'


const formSchema = z.object({
  name: z.string().trim().min(1, 'Заполните поле'),
  value: z.string().trim().min(1, 'Заполните поле'),
})

export type SizeFormValidator = z.infer<typeof formSchema>


interface SizeFormProps {
  initialData: Size | null
}



const SizeForm: FC<SizeFormProps> = ({ initialData }) => {

  const [open, setOpen] = useState<boolean>(false);

  const params = useParams()
  const router = useRouter()

  const title = initialData ? 'Размер' : 'Новый размер'
  const description = initialData ? 'Изменения сразу видны в магазине' : 'Сразу появится в магазине'
  const toastMessage = initialData ? 'Размер сохранён' : 'Размер создан'
  const action = initialData ? 'Сохранить' : 'Создать'

  const form = useForm<SizeFormValidator>({
    resolver: zodResolver(formSchema),
    defaultValues: initialData || {
      name: '',
      value: '',

    }
  })

  const { mutate: toggleSize, isLoading: isSizeLoading } = useMutation({
    mutationFn: async ({ body, storeId }: { body: SizeFormValidator, storeId: string }) => {
      if (initialData) {
        return sizeService.updateSize(storeId, params.sizeId as string, body)
      } else {
        return sizeService.createSize(storeId, body)
      }
    },
    onSuccess: () => {
      router.push(`/${params.storeId}/sizes`)
      router.refresh()
      toast.success(toastMessage)
    },
    onError: (err: any) => {
      toast.error(errorMessage(err))
    }
  })

  const { mutate: deleteSize, isLoading: isDeleteLoading } = useMutation({
    mutationFn: async (storeId: string) => {
      return sizeService.deleteSize(storeId, params.sizeId as string)
    },
    onSuccess: () => {
      toast.success('Размер удалён')
      router.push(`/${params.storeId}/sizes`)
      router.refresh()

      setOpen(false)
    },
    onError: (err: any) => {
      toast.error(errorMessage(err))
      setOpen(false)
    }
  })


  const onSubmit = async (data: SizeFormValidator) => {
    toggleSize({ body: data, storeId: params.storeId as string })
  }

  return <>
    <AlertModal
      isOpen={open}
      onClose={() => setOpen(false)}
      onConfirm={() => deleteSize(params.storeId as string)}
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
                  <Input disabled={isSizeLoading} placeholder="Например, Средний" {...field} />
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
                <FormControl>
                  <Input disabled={isSizeLoading} placeholder="Например, M" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <Button disabled={isSizeLoading} className="ml-auto" type="submit">
          {action}
        </Button>
      </form>
    </Form>
  </>
}

export default SizeForm
