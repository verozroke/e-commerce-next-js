import { formatDate } from '@/lib/utils'
import { FC } from 'react'
import CategoryClient from './components/client'
import db from '@/lib/prisma.db'
import { CategoryColumn } from './components/columns'

interface pageProps {
  params: {
    storeId: string
  }
}

const page: FC<pageProps> = async ({ params }) => {

  const categories = await db.category.findMany({
    where: {
      storeId: params.storeId
    },
    include: {
      billboard: true
    },
    orderBy: {
      createdAt: 'desc'
    }
  })

  const formattedCategories: CategoryColumn[] = categories.map(category => ({
    id: category.id,
    name: category.name,
    billboardLabel: category.billboard.label,
    createdAt: formatDate(category.createdAt),
  }))

  return <div className="flex flex-col">
    <div className="flex-1 space-y-4 p-4 pt-6 md:p-8 md:pt-6">
      <CategoryClient data={formattedCategories} />
    </div>
  </div>
}
export default page
