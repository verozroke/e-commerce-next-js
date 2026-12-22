"use client"

import Heading from '@/components/heading'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { zodResolver } from '@hookform/resolvers/zod'
import { Category, Color, Image, Product, Size } from '@prisma/client'
import { Trash } from 'lucide-react'
import { FC, useState } from 'react'
import * as  z from 'zod'
import {
  Form,
  FormControl,
  FormDescription,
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
import AlertModal from '@/components/modals/alert-modal'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import productService from '@/services/product.service'


const formSchema = z.object({
  name: z.string().trim().min(1, 'Заполните поле'),
  image: z.object({ url: z.string().min(1, 'Выберите картинку') }),
  price: z.coerce.number().min(1, 'Укажите цену'),
  categoryId: z.string().trim().min(1, 'Заполните поле'),
  colorId: z.string().trim().min(1, 'Заполните поле'),
  sizeId: z.string().trim().min(1, 'Заполните поле'),
  isFeatured: z.boolean().default(false).optional(),
  isArchived: z.boolean().default(false).optional()

})

export type ProductFormValidator = z.infer<typeof formSchema>


interface ProductFormProps {
  initialData: Product & {
    image: Image | null
  } | null
  categories: Category[]
  sizes: Size[]
  colors: Color[]
}



const ProductForm: FC<ProductFormProps> = ({ initialData, categories, colors, sizes }) => {

  const [open, setOpen] = useState<boolean>(false);

  const params = useParams()
  const router = useRouter()

  const title = initialData ? 'Товар' : 'Новый товар'
  const description = initialData ? 'Изменения сразу видны в магазине' : 'Сразу появится в магазине'
  const toastMessage = initialData ? 'Товар сохранён' : 'Товар создан'
  const action = initialData ? 'Сохранить' : 'Создать'

  const form = useForm<ProductFormValidator>({
    resolver: zodResolver(formSchema),
    //@ts-ignore
    defaultValues: initialData ? {
      ...initialData,
      image: { url: initialData.image?.url ?? '' },
      price: parseFloat(String(initialData?.price))
    } : {
      name: '',
      image: { url: '' },
      price: '' as unknown as number,
      categoryId: '',
      colorId: '',
      sizeId: '',
      isFeatured: false,
      isArchived: false,
    }
  })

  const { mutate: toggleProduct, isLoading: isProductLoading } = useMutation({
    mutationFn: async ({ body, storeId }: { body: ProductFormValidator, storeId: string }) => {
      if (initialData) {
        return productService.updateProduct(storeId, params.productId as string, body)
      } else {
        return productService.createProduct(storeId, body)
      }
    },
    onSuccess: () => {
      router.push(`/${params.storeId}/products`)
      router.refresh()
      toast.success(toastMessage)
    },
    onError: (err: any) => {
      toast.error(errorMessage(err))
    }
  })

  const { mutate: deleteProduct, isLoading: isDeleteLoading } = useMutation({
    mutationFn: async (storeId: string) => {
      return productService.deleteProduct(storeId, params.productId as string)
    },
    onSuccess: () => {
      toast.success('Товар удалён')
      router.push(`/${params.storeId}/products`)
      router.refresh()

      setOpen(false)
    },
    onError: (err: any) => {
      toast.error(errorMessage(err))
      setOpen(false)
    }
  })


  const onSubmit = async (data: ProductFormValidator) => {
    toggleProduct({ body: data, storeId: params.storeId as string })
  }

  return <>
    <AlertModal
      isOpen={open}
      onClose={() => setOpen(false)}
      onConfirm={() => deleteProduct(params.storeId as string)}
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
                  <Input disabled={isProductLoading} placeholder="Например, Рубашка льняная" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="price"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Цена, ₸</FormLabel>
                <FormControl>
                  <Input type='number' disabled={isProductLoading} placeholder="24900" inputMode="numeric" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="categoryId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Категория</FormLabel>
                <Select onValueChange={field.onChange} value={field.value} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue
                        defaultValue={field.value}
                        placeholder="Выберите категорию"
                      />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem
                        key={category.id}
                        value={category.id}
                      >
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="sizeId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Размер</FormLabel>
                <Select onValueChange={field.onChange} value={field.value} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue
                        defaultValue={field.value}
                        placeholder="Выберите размер"
                      />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {sizes.map((size) => (
                      <SelectItem
                        key={size.id}
                        value={size.id}
                      >
                        {size.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="colorId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Цвет</FormLabel>
                <Select onValueChange={field.onChange} value={field.value} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue
                        defaultValue={field.value}
                        placeholder="Выберите цвет"
                      />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {colors.map((color) => (
                      <SelectItem
                        key={color.id}
                        value={color.id}
                      >
                        {color.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className='max-w-3xl'>
          <FormField
            control={form.control}
            name="image"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Картинка</FormLabel>
                <FormControl>
                  <ImageField kind="product" disabled={isProductLoading} value={field.value.url} onChange={(url) => field.onChange({ url })} />
                </FormControl>
                <p className="text-sm font-medium text-destructive">{form.formState.errors.image?.url?.message}</p>
              </FormItem>
            )}
          />
        </div>
        {/* @ts-expect-error onCheckedChange hook form type error */}
        <FormField
          control={form.control}
          name='isFeatured'
          render={({ field }) => (
            <FormItem className='flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4'>
              <FormControl>
                <Checkbox
                  className='mt-1'

                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </FormControl>
              <div className="space-y-1 leading-none">
                <FormLabel>
                  На главной
                </FormLabel>
                <FormDescription>
                  Товар появится в подборке на главной странице магазина
                </FormDescription>
              </div>
            </FormItem>
          )}
        >

        </FormField>
        {/* @ts-expect-error onCheckedChange hook form type error */}
        <FormField
          control={form.control}
          name='isArchived'
          render={({ field }) => (
            <FormItem className='flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4'>
              <FormControl>
                <Checkbox
                  checked={field.value}
                  className='mt-1'
                  onCheckedChange={field.onChange}
                />
              </FormControl>
              <div className="space-y-1 leading-none">
                <FormLabel>
                  В архиве
                </FormLabel>
                <FormDescription>
                  Товар не показывается в магазине
                </FormDescription>
              </div>
            </FormItem>
          )}
        >

        </FormField>
        <Button disabled={isProductLoading} className="ml-auto" type="submit">
          {action}
        </Button>
      </form>
    </Form>
  </>
}

export default ProductForm
