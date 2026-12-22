"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Thumb } from "@/components/ui/image-field"
import CellAction from "./cell-action"

// This type is used to define the shape of our data.
// You can use a Zod schema here if you want.
export type BillboardColumn = {
  id: string
  label: string
  imageUrl: string
  usedBy: string
  createdAt: string
}

export const columns: ColumnDef<BillboardColumn>[] = [
  {
    accessorKey: "label",
    header: "Заголовок",
    cell: ({ row }) => (
      <div className="flex items-center gap-x-3">
        <Thumb src={row.original.imageUrl} alt="" className="w-20" />
        <span className="font-medium">{row.original.label}</span>
      </div>
    )
  },
  {
    accessorKey: "usedBy",
    header: "Категории",
    cell: ({ row }) => row.original.usedBy || <span className="text-muted-foreground">нет</span>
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
