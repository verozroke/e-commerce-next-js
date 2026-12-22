"use client"

import Heading from '@/components/heading'
import { FC } from 'react'
import { OrderColumn, columns } from './columns';
import { Separator } from '@/components/ui/separator';
import { DataTable } from '@/components/ui/data-table';

interface OrderClientProps {
  data: OrderColumn[]
}

const OrderClient: FC<OrderClientProps> = ({ data }) => {
  return <>
    <Heading title={`Заказы (${data.length})`} description='Оплаченный товар сам уходит с витрины в архив' />
    <Separator />
    <DataTable searchKey='products' columns={columns} data={data} />
  </>
}

export default OrderClient
