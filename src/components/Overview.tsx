"use client"

import { FC } from 'react'
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatter } from '@/lib/utils'

const compact = new Intl.NumberFormat('ru-RU', { notation: 'compact' })

interface OverviewProps {
  data: any[]
}

const Overview: FC<OverviewProps> = ({ data }) => {
  return <ResponsiveContainer width='100%' height={350}>
    <BarChart data={data}>
      <XAxis dataKey='name' stroke='#888888' fontSize={12} tickLine={false} axisLine={false} />
      <YAxis stroke='#888888' fontSize={12} tickLine={false} axisLine={false} width={64} tickFormatter={value => compact.format(value)} />
      <Tooltip
        cursor={{ fill: 'hsl(var(--muted))' }}
        contentStyle={{ background: 'hsl(var(--popover))', borderColor: 'hsl(var(--border))', borderRadius: 6, fontSize: 14 }}
        labelStyle={{ color: 'hsl(var(--muted-foreground))' }}
        itemStyle={{ color: 'hsl(var(--popover-foreground))' }}
        formatter={(value) => [formatter.format(Number(value)), 'Выручка']}
      />
      <Bar dataKey='total' fill='#3498db' radius={[4, 4, 0, 0]} />
    </BarChart>
  </ResponsiveContainer>
}

export default Overview
