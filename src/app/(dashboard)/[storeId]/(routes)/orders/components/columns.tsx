"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Badge } from "@/components/ui/badge"
import CellAction from "./cell-action"

// This type is used to define the shape of our data.
// You can use a Zod schema here if you want.
export type OrderColumn = {
  id: string
  phone: string,
  address: string,
  isPaid: boolean,
  totalPrice: string,
  products: string,
  createdAt: string
}

export const columns: ColumnDef<OrderColumn>[] = [
  {
    accessorKey: "products",
    header: "Товары",
  },
  {
    accessorKey: "phone",
    header: "Телефон",
    cell: ({ row }) => row.original.phone || '—'
  },
  {
    accessorKey: "address",
    header: "Адрес",
    cell: ({ row }) => row.original.address || '—'
  },
  {
    accessorKey: "isPaid",
    header: "Оплата",
    cell: ({ row }) => row.original.isPaid
      ? <Badge>Оплачен</Badge>
      : <Badge variant="outline">Ждёт оплаты</Badge>
  },
  {
    accessorKey: "totalPrice",
    header: "Сумма",
  },
  {
    accessorKey: "createdAt",
    header: "Создан",
  },
  {
    id: "actions",
    cell: ({ row }) => <CellAction data={row.original} />
  }
]
