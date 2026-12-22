"use client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  ColumnDef,
  flexRender,
  ColumnFiltersState,
  getCoreRowModel,
  getPaginationRowModel,
  getFilteredRowModel,
  useReactTable,
} from "@tanstack/react-table"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import React from "react"

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[],
  searchKey: string
}

export function DataTable<TData, TValue>({
  columns,
  data,
  searchKey
}: DataTableProps<TData, TValue>) {

  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    []
  )
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onColumnFiltersChange: setColumnFilters,
    getFilteredRowModel: getFilteredRowModel(),
    state: {
      columnFilters,
    }
  })

  return (
    <div>
      <div className="flex items-center py-4">
        <Input
          placeholder="Поиск"
          aria-label="Поиск"
          value={(table.getColumn(searchKey)?.getFilterValue() as string) ?? ""}
          onChange={(event) =>
            table.getColumn(searchKey)?.setFilterValue(event.target.value)
          }
          className="max-w-sm"
        />
      </div>
      <div className="hidden rounded-md border md:block">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  Ничего не нашлось
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      {/* На телефоне каждая строка таблицы становится карточкой */}
      <ul className="space-y-3 md:hidden">
        {table.getRowModel().rows.map((row) => {
          const [title, ...cells] = row.getVisibleCells()
          const actions = cells.find((cell) => cell.column.id === 'actions')
          return (
            <li key={row.id} className="rounded-md border p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 break-words pt-1 font-medium">
                  {flexRender(title.column.columnDef.cell, title.getContext())}
                </div>
                {actions ? <div className="-mr-2 -mt-1">{flexRender(actions.column.columnDef.cell, actions.getContext())}</div> : null}
              </div>
              <dl className="mt-3 space-y-2 text-sm">
                {cells.filter((cell) => cell !== actions).map((cell) => (
                  <div key={cell.id} className="flex justify-between gap-4">
                    <dt className="shrink-0 text-muted-foreground">{String(cell.column.columnDef.header)}</dt>
                    <dd className="min-w-0 break-words text-right">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </dd>
                  </div>
                ))}
              </dl>
            </li>
          )
        })}
        {table.getRowModel().rows.length === 0 ? (
          <li className="py-10 text-center text-sm text-muted-foreground">Ничего не нашлось</li>
        ) : null}
      </ul>
      {table.getPageCount() > 1 ? <div className="flex items-center justify-end space-x-2 py-4">
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
        >
          Назад
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
        >
          Вперёд
        </Button>
      </div> : null}
    </div>
  )
}
