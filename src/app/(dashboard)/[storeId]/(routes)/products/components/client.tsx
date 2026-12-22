"use client"


import Heading from '@/components/heading'
import { Plus } from 'lucide-react'
import { FC } from 'react'
import { Button } from '@/components/ui/button';
import { useParams, useRouter } from 'next/navigation';
import { ProductColumn, columns } from './columns';
import { Separator } from '@/components/ui/separator';
import { DataTable } from '@/components/ui/data-table';
import { ApiList } from '@/components/ui/api-list';

interface ProductClientProps {
  data: ProductColumn[]
}

const ProductClient: FC<ProductClientProps> = ({ data }) => {

  const router = useRouter()
  const params = useParams()

  return <>
    <div className='flex items-start justify-between gap-4'>
      <Heading title={`Товары (${data.length})`} description='Всё, что продаётся в магазине' />
      <Button onClick={() => router.push(`/${params.storeId}/products/new`)}>
        <Plus className='mr-2 h-4 w-4' />
        Добавить
      </Button>
    </div>
    <Separator />
    <DataTable searchKey='name' columns={columns} data={data} />
    <Separator />
    <ApiList entityName="products" entityIdName="productId" />
  </>
}

export default ProductClient
