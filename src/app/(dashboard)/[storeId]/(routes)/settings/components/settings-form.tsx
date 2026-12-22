"use client"

import Heading from '@/components/heading'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { zodResolver } from '@hookform/resolvers/zod'
import { Store } from '@prisma/client'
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
import storeService from '@/services/store.service'
import { useParams, useRouter } from 'next/navigation'
import AlertModal from '@/components/modals/alert-modal'
import { ApiAlert } from '@/components/ui/api-alert'
import { useOrigin } from '@/hooks/use-origin'


interface SettingsFormProps {
  initialData: Store
}

const formSchema = z.object({
  name: z.string().trim().min(1, 'Заполните поле')
})

export type SettingsFormValidator = z.infer<typeof formSchema>

const SettingsForm: FC<SettingsFormProps> = ({ initialData }) => {

  const [open, setOpen] = useState<boolean>(false);

  const params = useParams()
  const router = useRouter()

  const origin = useOrigin()

  const form = useForm<SettingsFormValidator>({
    resolver: zodResolver(formSchema),
    defaultValues: initialData
  })

  const { mutate: updateStoreName, isLoading: isUpdateLoading } = useMutation({
    mutationFn: ({ body, storeId }: { body: SettingsFormValidator, storeId: string }) => storeService.updateStore(body, storeId),
    onSuccess: ({ data }) => {
      toast.success('Название сохранено')

      form.reset({
        name: data.name
      })
      router.refresh()
    },
    onError: (err: any) => {
      toast.error(errorMessage(err))
    }
  })

  const { mutate: deleteStore, isLoading: isDeleteLoading } = useMutation({
    mutationFn: (storeId: string) => storeService.deleteStore(storeId),
    onSuccess: () => {
      toast.success('Магазин удалён')
      setOpen(false)
      router.refresh()
    },
    onError: (err: any) => {
      toast.error(errorMessage(err))
      setOpen(false)

    }
  })


  const onSubmit = async (data: SettingsFormValidator) => {
    updateStoreName({ body: data, storeId: params.storeId as string })
  }

  return <>
    <AlertModal
      isOpen={open}
      onClose={() => setOpen(false)}
      onConfirm={() => deleteStore(params.storeId as string)}
      loading={isDeleteLoading}

    />
    <div className="flex items-center justify-between">
      <Heading
        title='Настройки'
        description='Название видно в шапке магазина'
      />
      <Button variant='destructive' size='icon' aria-label='Удалить магазин' onClick={() => setOpen(true)}>
        <Trash className='w-4 h-4' />
      </Button>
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
                  <Input disabled={isUpdateLoading} placeholder="Название магазина" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <Button disabled={isUpdateLoading} className="ml-auto" type="submit">
          Сохранить
        </Button>
      </form>
    </Form>
    <Separator />
    <ApiAlert variant='public' title='NEXT_PUBLIC_API_URL' description={`${origin}/api/${params.storeId}`} />
  </>
}

export default SettingsForm
