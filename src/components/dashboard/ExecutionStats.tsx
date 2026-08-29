import React from 'react'
import { Card } from '@/components/ui/Card'
import { TradingMetrics } from '@/utils/metrics'
import { Trade } from '@/types/journal'
import { formatCurrency } from '@/utils/currency'
import { Percent, TrendingUp, ArrowUpRight, ArrowDownRight, Clock, Box, Activity, DollarSign } from 'lucide-react'

interface ExecutionStatsProps {
  metrics: TradingMetrics
  trades: Trade[]
  preferredCurrency: string
}

export function ExecutionStats({ metrics, trades, preferredCurrency }: ExecutionStatsProps) {
  const closedTrades = trades.filter(t => t.status === 'CLOSED')
  
  // Calculate Total Lots Used & Avg Holding Period
  let totalLots = 0
  let totalDurationMinutes = 0
  let tradesWithDuration = 0

  closedTrades.forEach(t => {
    totalLots += Number(t.quantity || 0)
    
    if (t.duration_minutes != null) {
      totalDurationMinutes += t.duration_minutes
      tradesWithDuration++
    } else if (t.entry_time && t.exit_time) {
      const entry = new Date(t.entry_time).getTime()
      const exit = new Date(t.exit_time).getTime()
      totalDurationMinutes += (exit - entry) / (1000 * 60)
      tradesWithDuration++
    }
  })

  const avgHoldingMinutes = tradesWithDuration > 0 ? totalDurationMinutes / tradesWithDuration : 0
  
  const formatDuration = (minutes: number) => {
    if (minutes === 0) return '0m'
    if (minutes < 60) return `${Math.round(minutes)}m`
    const hours = Math.floor(minutes / 60)
    const mins = Math.round(minutes % 60)
    if (hours < 24) return `${hours}h ${mins}m`
    const days = Math.floor(hours / 24)
    return `${days}d ${hours % 24}h`
  }

  const statItems = [
    {
      label: 'Win Rate',
      value: `${metrics.winRate.toFixed(1)}%`,
      icon: Percent,
      color: metrics.winRate >= 50 ? 'var(--success)' : 'var(--danger)',
      bg: metrics.winRate >= 50 ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)'
    },
    {
      label: 'Profit Factor',
      value: metrics.profitFactor === 999 ? '∞' : metrics.profitFactor.toFixed(2),
      icon: TrendingUp,
      color: metrics.profitFactor >= 1.5 ? 'var(--success)' : (metrics.profitFactor >= 1 ? 'var(--warning)' : 'var(--danger)'),
      bg: metrics.profitFactor >= 1.5 ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)'
    },
    {
      label: 'Average Win',
      value: formatCurrency(metrics.avgWin, preferredCurrency),
      icon: ArrowUpRight,
      color: 'var(--success)',
      bg: 'rgba(16, 185, 129, 0.1)'
    },
    {
      label: 'Average Loss',
      value: formatCurrency(metrics.avgLoss, preferredCurrency),
      icon: ArrowDownRight,
      color: 'var(--danger)',
      bg: 'rgba(239, 68, 68, 0.1)'
    },
    {
      label: 'Biggest Win',
      value: formatCurrency(metrics.maxWin, preferredCurrency),
      icon: DollarSign,
      color: 'var(--success)',
      bg: 'rgba(16, 185, 129, 0.1)'
    },
    {
      label: 'Biggest Loss',
      value: formatCurrency(metrics.maxLoss, preferredCurrency),
      icon: DollarSign,
      color: 'var(--danger)',
      bg: 'rgba(239, 68, 68, 0.1)'
    },
    {
      label: 'Avg Holding Time',
      value: formatDuration(avgHoldingMinutes),
      icon: Clock,
      color: 'var(--primary)',
      bg: 'rgba(37, 99, 235, 0.1)'
    },
    {
      label: 'Total Lots/Units',
      value: totalLots.toString(),
      icon: Box,
      color: 'var(--text-primary)',
      bg: 'var(--bg-surface)'
    }
  ]

  return (
    <Card style={{ padding: '24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
        <Activity size={18} style={{ color: 'var(--primary)' }} />
        <h3 style={{ fontSize: '16px', fontWeight: 600 }}>Execution Stats</h3>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '16px' }}>
        {statItems.map((stat, idx) => {
          const Icon = stat.icon
          return (
            <div key={idx} style={{ 
              padding: '16px', 
              backgroundColor: 'var(--bg-surface)', 
              borderRadius: '8px',
              border: '1px solid var(--border-color)',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 500 }}>{stat.label}</span>
                <div style={{ 
                  width: '24px', 
                  height: '24px', 
                  borderRadius: '6px', 
                  backgroundColor: stat.bg, 
                  color: stat.color,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Icon size={14} />
                </div>
              </div>
              <span className="font-mono" style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)' }}>
                {stat.value}
              </span>
            </div>
          )
        })}
      </div>
    </Card>
  )
}
