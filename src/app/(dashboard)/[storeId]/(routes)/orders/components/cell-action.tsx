import { FC } from 'react'
import { OrderColumn } from './columns'
import { Button } from '@/components/ui/button'
import toast from 'react-hot-toast'
import { errorMessage } from '@/lib/utils'
import { useParams, useRouter } from 'next/navigation'
import { useMutation } from '@tanstack/react-query'
import orderService from '@/services/order.service'

interface CellActionProps {
  data: OrderColumn
}

const CellAction: FC<CellActionProps> = ({ data }) => {

  const router = useRouter()
  const params = useParams()

  const { mutate: togglePaid, isLoading } = useMutation({
    mutationFn: async () => orderService.setPaid(params.storeId as string, data.id, !data.isPaid),
    onSuccess: () => {
      toast.success(data.isPaid ? 'Оплата отменена, товар снова на витрине' : 'Заказ оплачен, товар ушёл в архив')
      router.refresh()
    },
    onError: (err: any) => {
      toast.error(errorMessage(err))
    }
  })

  return (
    <Button variant='outline' size='sm' className='whitespace-nowrap' disabled={isLoading} onClick={() => togglePaid()}>
      {data.isPaid ? 'Отменить оплату' : 'Отметить оплату'}
    </Button>
  )
}

export default CellAction
