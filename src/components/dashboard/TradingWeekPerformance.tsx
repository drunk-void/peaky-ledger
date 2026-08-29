import React from 'react'
import { Card } from '@/components/ui/Card'
import { TradingMetrics } from '@/utils/metrics'
import { formatCurrency } from '@/utils/currency'
import { Calendar } from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts'
import { startOfWeek, endOfWeek, eachDayOfInterval, format, isSameDay } from 'date-fns'

interface TradingWeekPerformanceProps {
  metrics: TradingMetrics
  preferredCurrency: string
}

export function TradingWeekPerformance({ metrics, preferredCurrency }: TradingWeekPerformanceProps) {
  // Get current week's dates (Sun - Sat)
  const today = new Date()
  const weekStart = startOfWeek(today, { weekStartsOn: 0 }) // 0 = Sunday
  const weekEnd = endOfWeek(today, { weekStartsOn: 0 })
  
  const daysInWeek = eachDayOfInterval({ start: weekStart, end: weekEnd })
  
  let totalThisWeek = 0
  let hasData = false

  const weekData = daysInWeek.map(day => {
    const dayStr = format(day, 'yyyy-MM-dd')
    const dailyData = metrics.dailyPnL.find(d => d.date === dayStr)
    const pnl = dailyData ? dailyData.pnl : 0
    
    if (dailyData) hasData = true
    totalThisWeek += pnl

    return {
      name: format(day, 'EEE'), // Sun, Mon, Tue...
      fullDate: dayStr,
      pnl
    }
  })

  return (
    <Card style={{ padding: '24px', display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Calendar size={18} style={{ color: 'var(--primary)' }} />
          <h3 style={{ fontSize: '16px', fontWeight: 600 }}>Trading Week Performance</h3>
        </div>
        <div style={{ textAlign: 'right' }}>
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Total this week</span>
          <div className="font-mono" style={{ fontSize: '18px', fontWeight: 700, color: totalThisWeek >= 0 ? 'var(--success)' : 'var(--danger)' }}>
            {totalThisWeek >= 0 ? '+' : ''}{formatCurrency(totalThisWeek, preferredCurrency)}
          </div>
        </div>
      </div>

      <div style={{ flex: 1, minHeight: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {!hasData ? (
          <div style={{ color: 'var(--text-muted)', fontSize: '14px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
            <Calendar size={32} style={{ opacity: 0.2 }} />
            <span>No trading data this week</span>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weekData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
              <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => {
                if (value >= 1000 || value <= -1000) return `${(value / 1000).toFixed(1)}k`
                return value
              }} />
              <Tooltip 
                cursor={{ fill: 'var(--bg-surface)' }}
                contentStyle={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-color)', borderRadius: '8px', fontFamily: 'var(--font-mono)' }}
                formatter={(value: number) => [formatCurrency(value, preferredCurrency), 'Net P&L']}
                labelFormatter={(label, payload) => {
                  if (payload && payload.length > 0) {
                    return payload[0].payload.fullDate
                  }
                  return label
                }}
              />
              <Bar dataKey="pnl" radius={[4, 4, 0, 0]}>
                {weekData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.pnl >= 0 ? 'var(--success)' : 'var(--danger)'} 
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </Card>
  )
}
