import { FC, useState } from 'react'
import { BillboardColumn } from './columns'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { Copy, Edit, MoreHorizontal, Trash } from 'lucide-react'
import toast from 'react-hot-toast'
import { copyText, errorMessage } from '@/lib/utils'
import { useParams, useRouter } from 'next/navigation'
import { useMutation } from '@tanstack/react-query'
import billboardService from '@/services/billboard.service'
import AlertModal from '@/components/modals/alert-modal'

interface CellActionProps {
  data: BillboardColumn,

}

const CellAction: FC<CellActionProps> = ({ data }) => {

  const router = useRouter()
  const params = useParams()
  const [open, setOpen] = useState<boolean>(false);


  const onCopy = async (id: string) => {
    if (await copyText(id)) toast.success('ID скопирован')
    else toast.error('Не удалось скопировать')
  }


  const { mutate: deleteBillboard, isLoading: isDeleteLoading } = useMutation({
    mutationFn: async (storeId: string) => {
      return billboardService.deleteBillboard(storeId, data.id as string)
    },
    onSuccess: () => {
      toast.success('Билборд удалён')
      router.refresh()
      setOpen(false)
    },
    onError: (err: any) => {
      toast.error(errorMessage(err))
      setOpen(false)
    }
  })

  return <>
    <AlertModal
      isOpen={open}
      onClose={() => setOpen(false)}
      onConfirm={() => deleteBillboard(params.storeId as string)}
      loading={isDeleteLoading}

    />
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant='ghost' className='h-11 w-11 p-0 md:h-8 md:w-8'>
          <span className='sr-only'>Действия</span>
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end'>
        <DropdownMenuLabel>Действия</DropdownMenuLabel>
        <DropdownMenuItem onClick={() => onCopy(data.id)}>
          <Copy className='mr-2 h-4 w-4' />
          Скопировать ID
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => router.push(`/${params.storeId}/billboards/${data.id}`)}>
          <Edit className='mr-2 h-4 w-4' />
          Изменить
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setOpen(true)}>
          <Trash className='mr-2 h-4 w-4' />
          Удалить
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  </>
}

export default CellAction
