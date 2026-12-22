"use client"

import Heading from '@/components/heading'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { zodResolver } from '@hookform/resolvers/zod'
import { Billboard, Category } from '@prisma/client'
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import categoryService from '@/services/category.service'


const formSchema = z.object({
  name: z.string().trim().min(1, 'Заполните поле'),
  billboardId: z.string().trim().min(1, 'Заполните поле'),
})

export type CategoryFormValidator = z.infer<typeof formSchema>


interface CategoryFormProps {
  initialData: Category | null
  billboards: Billboard[]
}



const CategoryForm: FC<CategoryFormProps> = ({ initialData, billboards }) => {

  const [open, setOpen] = useState<boolean>(false);

  const params = useParams()
  const router = useRouter()

  const title = initialData ? 'Категория' : 'Новая категория'
  const description = initialData ? 'Изменения сразу видны в магазине' : 'Сразу появится в магазине'
  const toastMessage = initialData ? 'Категория сохранена' : 'Категория создана'
  const action = initialData ? 'Сохранить' : 'Создать'

  const form = useForm<CategoryFormValidator>({
    resolver: zodResolver(formSchema),
    defaultValues: initialData || {
      name: '',
      billboardId: ''
    }
  })

  const { mutate: toggleCategory, isLoading: isCategoryLoading } = useMutation({
    mutationFn: async ({ body, storeId }: { body: CategoryFormValidator, storeId: string }) => {
      if (initialData) {
        return categoryService.updateCategory(storeId, params.categoryId as string, body)
      } else {
        return categoryService.createCategory(storeId, body)
      }
    },
    onSuccess: () => {
      router.push(`/${params.storeId}/categories`)
      router.refresh()
      toast.success(toastMessage)
    },
    onError: (err: any) => {
      toast.error(errorMessage(err))
    }
  })

  const { mutate: deleteCategory, isLoading: isDeleteLoading } = useMutation({
    mutationFn: async (storeId: string) => {
      return categoryService.deleteCategory(storeId, params.categoryId as string)
    },
    onSuccess: () => {
      toast.success('Категория удалена')
      router.push(`/${params.storeId}/categories`)
      router.refresh()

      setOpen(false)
    },
    onError: (err: any) => {
      toast.error(errorMessage(err))
      setOpen(false)
    }
  })


  const onSubmit = async (data: CategoryFormValidator) => {
    toggleCategory({ body: data, storeId: params.storeId as string })
  }

  return <>
    <AlertModal
      isOpen={open}
      onClose={() => setOpen(false)}
      onConfirm={() => deleteCategory(params.storeId as string)}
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
                  <Input disabled={isCategoryLoading} placeholder="Например, Верхняя одежда" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="billboardId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Билборд</FormLabel>
                <Select disabled={isCategoryLoading} onValueChange={field.onChange} value={field.value} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue
                        defaultValue={field.value}
                        placeholder="Выберите билборд"
                      />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {billboards.map((billboard) => (
                      <SelectItem
                        key={billboard.id}
                        value={billboard.id}
                      >
                        {billboard.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>


        <Button disabled={isCategoryLoading} className="ml-auto" type="submit">
          {action}
        </Button>
      </form>
    </Form>
  </>
}

export default CategoryForm
