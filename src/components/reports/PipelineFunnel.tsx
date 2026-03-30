'use client'

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts'

interface FunnelStep {
  label: string
  value: number
  color: string
}

function fmtPatients(v: unknown) { return [Number(v ?? 0), 'Patients'] as const }

export function PipelineFunnel({ steps }: { steps: FunnelStep[] }) {
  return (
    <ResponsiveContainer width="100%" height={320}>
      <BarChart data={steps} layout="vertical" margin={{ left: 160, right: 40 }}>
        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
        <XAxis type="number" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
        <YAxis
          type="category"
          dataKey="label"
          tick={{ fontSize: 11 }}
          tickLine={false}
          axisLine={false}
          width={155}
        />
        <Tooltip
          formatter={fmtPatients}
          contentStyle={{ fontSize: 12, borderRadius: 6 }}
        />
        <Bar dataKey="value" radius={[0, 4, 4, 0]}>
          {steps.map((entry, index) => (
            <Cell key={index} fill={entry.color} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
