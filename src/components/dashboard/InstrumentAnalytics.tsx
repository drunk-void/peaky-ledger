import React from 'react'
import { Card } from '@/components/ui/Card'
import { Trade } from '@/types/journal'
import { formatCurrency } from '@/utils/currency'
import { BarChart2 } from 'lucide-react'

interface InstrumentAnalyticsProps {
  trades: Trade[]
  preferredCurrency: string
}

export function InstrumentAnalytics({ trades, preferredCurrency }: InstrumentAnalyticsProps) {
  const closedTrades = trades.filter(t => t.status === 'CLOSED' && t.net_pnl !== null)
  
  const symbolStats: Record<string, { total: number, wins: number, pnl: number }> = {}

  closedTrades.forEach(t => {
    const symbol = t.display_symbol || t.symbol
    if (!symbolStats[symbol]) {
      symbolStats[symbol] = { total: 0, wins: 0, pnl: 0 }
    }
    symbolStats[symbol].total++
    symbolStats[symbol].pnl += (t.net_pnl || 0)
    if ((t.net_pnl || 0) > 0) {
      symbolStats[symbol].wins++
    }
  })

  const sortedSymbols = Object.entries(symbolStats)
    .sort((a, b) => b[1].total - a[1].total)
    .slice(0, 5) // Top 5

  const hasData = sortedSymbols.length > 0

  return (
    <Card style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <BarChart2 size={18} style={{ color: 'var(--primary)' }} />
        <h3 style={{ fontSize: '16px', fontWeight: 600 }}>Most Traded Instruments</h3>
      </div>

      {!hasData ? (
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '14px', minHeight: '150px' }}>
          No instruments traded yet
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1.5fr', paddingBottom: '8px', borderBottom: '1px solid var(--border-color)', fontSize: '12px', color: 'var(--text-secondary)' }}>
            <span>Instrument</span>
            <span style={{ textAlign: 'center' }}>Win %</span>
            <span style={{ textAlign: 'right' }}>Net P&L</span>
          </div>
          {sortedSymbols.map(([symbol, stat]) => {
            const winRate = stat.total > 0 ? (stat.wins / stat.total) * 100 : 0
            const isPositive = stat.pnl >= 0
            return (
              <div key={symbol} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1.5fr', alignItems: 'center' }}>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{symbol}</span>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{stat.total} trades</span>
                </div>
                <div className="font-mono" style={{ textAlign: 'center', color: winRate >= 50 ? 'var(--success)' : 'var(--danger)' }}>
                  {winRate.toFixed(0)}%
                </div>
                <div className="font-mono" style={{ textAlign: 'right', fontWeight: 600, color: isPositive ? 'var(--success)' : 'var(--danger)' }}>
                  {isPositive ? '+' : ''}{formatCurrency(stat.pnl, preferredCurrency)}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </Card>
  )
}
