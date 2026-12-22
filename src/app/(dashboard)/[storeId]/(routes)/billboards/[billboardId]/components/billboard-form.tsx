"use client"

import Heading from '@/components/heading'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { zodResolver } from '@hookform/resolvers/zod'
import { Billboard } from '@prisma/client'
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
import { ImageField } from "@/components/ui/image-field"
import { useForm } from "react-hook-form"
import { useMutation } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { errorMessage } from '@/lib/utils'
import { useParams, useRouter } from 'next/navigation'
import billboardService from '@/services/billboard.service'
import AlertModal from '@/components/modals/alert-modal'


const formSchema = z.object({
  label: z.string().trim().min(1, 'Заполните поле'),
  imageUrl: z.string().trim().min(1, 'Заполните поле'),
})

export type BillboardFormValidator = z.infer<typeof formSchema>


interface BillboardFormProps {
  initialData: Billboard | null
}



const BillboardForm: FC<BillboardFormProps> = ({ initialData }) => {

  const [open, setOpen] = useState<boolean>(false);

  const params = useParams()
  const router = useRouter()

  const title = initialData ? 'Билборд' : 'Новый билборд'
  const description = initialData ? 'Изменения сразу видны в магазине' : 'Сразу появится в магазине'
  const toastMessage = initialData ? 'Билборд сохранён' : 'Билборд создан'
  const action = initialData ? 'Сохранить' : 'Создать'

  const form = useForm<BillboardFormValidator>({
    resolver: zodResolver(formSchema),
    defaultValues: initialData || {
      label: '',
      imageUrl: ''
    }
  })

  const { mutate: toggleBillboard, isLoading: isBillboardLoading } = useMutation({
    mutationFn: async ({ body, storeId }: { body: BillboardFormValidator, storeId: string }) => {
      if (initialData) {
        return billboardService.updateBillboard(storeId, params.billboardId as string, body)
      } else {
        return billboardService.createBillboard(storeId, body)
      }
    },
    onSuccess: () => {
      router.push(`/${params.storeId}/billboards`)
      router.refresh()
      toast.success(toastMessage)
    },
    onError: (err: any) => {
      toast.error(errorMessage(err))
    }
  })

  const { mutate: deleteBillboard, isLoading: isDeleteLoading } = useMutation({
    mutationFn: async (storeId: string) => {
      return billboardService.deleteBillboard(storeId, params.billboardId as string)
    },
    onSuccess: () => {
      toast.success('Билборд удалён')
      router.push(`/${params.storeId}/billboards`)
      router.refresh()

      setOpen(false)
    },
    onError: (err: any) => {
      toast.error(errorMessage(err))
      setOpen(false)
    }
  })


  const onSubmit = async (data: BillboardFormValidator) => {
    toggleBillboard({ body: data, storeId: params.storeId as string })
  }

  return <>
    <AlertModal
      isOpen={open}
      onClose={() => setOpen(false)}
      onConfirm={() => deleteBillboard(params.storeId as string)}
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
            name="label"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Заголовок</FormLabel>
                <FormControl>
                  <Input disabled={isBillboardLoading} placeholder="Например, Осенняя коллекция" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

        </div>
        <div className='max-w-3xl'>
          <FormField
            control={form.control}
            name="imageUrl"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Картинка</FormLabel>
                <FormControl>
                  <ImageField kind="billboard" disabled={isBillboardLoading} value={field.value} onChange={field.onChange} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <Button disabled={isBillboardLoading} className="ml-auto" type="submit">
          {action}
        </Button>
      </form>
    </Form>
  </>
}

export default BillboardForm
