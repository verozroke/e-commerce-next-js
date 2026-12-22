"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Badge } from "@/components/ui/badge"
import { Thumb } from "@/components/ui/image-field"
import CellAction from "./cell-action"

// This type is used to define the shape of our data.
// You can use a Zod schema here if you want.
export type ProductColumn = {
  id: string
  name: string
  price: string
  size: string
  color: string
  colorName: string
  category: string
  imageUrl: string
  isFeatured: boolean
  isArchived: boolean
  createdAt: string
}

export const columns: ColumnDef<ProductColumn>[] = [
  {
    accessorKey: "name",
    header: "Название",
    cell: ({ row }) => (
      <div className="flex items-center gap-x-3">
        <Thumb src={row.original.imageUrl} color={row.original.color} alt="" />
        <span className="font-medium">{row.original.name}</span>
      </div>
    )
  },
  {
    accessorKey: "category",
    header: "Категория",
  },
  {
    accessorKey: "price",
    header: "Цена",
  },
  {
    accessorKey: "size",
    header: "Размер",
  },
  {
    accessorKey: "color",
    header: "Цвет",
    cell: (({ row }) => (
      <div className="flex items-center gap-x-2">
        {row.original.colorName}
        <div className="h-5 w-5 rounded-full border" style={{ backgroundColor: row.original.color }}></div>
      </div>
    ))
  },
  {
    accessorKey: "isFeatured",
    header: "На главной",
    cell: ({ row }) => row.original.isFeatured ? 'Да' : 'Нет'
  },
  {
    accessorKey: "isArchived",
    header: "Статус",
    cell: ({ row }) => row.original.isArchived
      ? <Badge variant="secondary">В архиве</Badge>
      : <Badge variant="outline">Продаётся</Badge>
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
