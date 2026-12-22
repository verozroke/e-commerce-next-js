import { formatDate } from '@/lib/utils'
import { FC } from 'react'
import ColorClient from './components/client'
import db from '@/lib/prisma.db'
import { ColorColumn } from './components/columns'

interface pageProps {
  params: {
    storeId: string
  }
}

const page: FC<pageProps> = async ({ params }) => {

  const colors = await db.color.findMany({
    where: {
      storeId: params.storeId
    },
    orderBy: {
      createdAt: 'desc'
    }
  })

  const formattedColors: ColorColumn[] = colors.map(color => ({
    id: color.id,
    name: color.name,
    value: color.value,
    createdAt: formatDate(color.createdAt),
  }))

  return <div className="flex flex-col">
    <div className="flex-1 space-y-4 p-4 pt-6 md:p-8 md:pt-6">
      <ColorClient data={formattedColors} />
    </div>
  </div>
}
export default page
