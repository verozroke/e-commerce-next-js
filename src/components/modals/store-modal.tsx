"use client"
import Modal from '@/components/ui/modal';
import { useStoreModal } from '@/hooks/use-store-modal';
import * as z from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '../ui/form';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { errorMessage } from '@/lib/utils';
import { useMutation } from '@tanstack/react-query';
import storeService from '@/services/store.service';

const formSchema = z.object({
  name: z.string().trim().min(1, 'Заполните поле'),
})

export type createStoreFormValidator = z.infer<typeof formSchema>


export const StoreModal = () => {

  const storeModal = useStoreModal()
  const router = useRouter()

  const form = useForm<createStoreFormValidator>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: ''
    },
  })



  const onSubmit = async (values: createStoreFormValidator) => {
    createStore(values)
    // createStore
  }

  const { isLoading, mutate: createStore } = useMutation({
    mutationFn: (body: createStoreFormValidator) => storeService.createStore(body),
    onSuccess: (response) => {
      toast.success('Магазин создан')
      form.reset()

      storeModal.onClose()
      router.push(`/${response.data.id}`)
      router.refresh()

    },
    onError: (error) => {
      toast.error(errorMessage(error))
    }
  })



  return <Modal
    title="Новый магазин"
    description="У него будут свои товары, разделы и заказы"
    isOpen={storeModal.isOpen}
    onClose={storeModal.onClose}
  >
    <div>
      <div className="space-y-4 py-2 pb-4">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <FormField
              control={form.control}
              name='name'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Название</FormLabel>
                  <FormControl>
                    <Input disabled={isLoading} placeholder='Например, Tigis Kids' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className='pt-6 space-x-2 flex items-center justify-end w-full'>
              <Button disabled={isLoading} variant='secondary' type='button' onClick={storeModal.onClose}>Отмена</Button>
              <Button disabled={isLoading} type='submit'>Создать</Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  </Modal>
}
