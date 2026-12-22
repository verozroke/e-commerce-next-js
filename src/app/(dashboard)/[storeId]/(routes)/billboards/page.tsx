import { formatDate } from '@/lib/utils'
import { FC } from 'react'
import BillboardClient from './components/client'
import db from '@/lib/prisma.db'
import { BillboardColumn } from './components/columns'

interface pageProps {
  params: {
    storeId: string
  }
}

const page: FC<pageProps> = async ({ params }) => {

  const billboards = await db.billboard.findMany({
    where: {
      storeId: params.storeId
    },
    include: {
      categories: true
    },
    orderBy: {
      createdAt: 'desc'
    }
  })

  const formattedBillboards: BillboardColumn[] = billboards.map(billboard => ({
    id: billboard.id,
    label: billboard.label,
    imageUrl: billboard.imageUrl,
    usedBy: billboard.categories.map(category => category.name).join(', '),
    createdAt: formatDate(billboard.createdAt),
  }))

  return <div className="flex flex-col">
    <div className="flex-1 space-y-4 p-4 pt-6 md:p-8 md:pt-6">
      <BillboardClient data={formattedBillboards} />
    </div>
  </div>
}
export default page
