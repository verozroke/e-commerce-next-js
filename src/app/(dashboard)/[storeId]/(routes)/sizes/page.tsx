import { formatDate } from '@/lib/utils'
import { FC } from 'react'
import SizeClient from './components/client'
import db from '@/lib/prisma.db'
import { SizeColumn } from './components/columns'

interface pageProps {
  params: {
    storeId: string
  }
}

const page: FC<pageProps> = async ({ params }) => {

  const sizes = await db.size.findMany({
    where: {
      storeId: params.storeId
    },
    orderBy: {
      createdAt: 'desc'
    }
  })

  const formattedSizes: SizeColumn[] = sizes.map(size => ({
    id: size.id,
    name: size.name,
    value: size.value,
    createdAt: formatDate(size.createdAt),
  }))

  return <div className="flex flex-col">
    <div className="flex-1 space-y-4 p-4 pt-6 md:p-8 md:pt-6">
      <SizeClient data={formattedSizes} />
    </div>
  </div>
}
export default page
