import React from 'react'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Trade, Account } from '@/types/journal'
import { formatCurrency } from '@/utils/currency'
import { History, ExternalLink } from 'lucide-react'

interface RecentTradingActivityProps {
  trades: Trade[]
  accounts: Account[]
  preferredCurrency: string
}

export function RecentTradingActivity({ trades, accounts, preferredCurrency }: RecentTradingActivityProps) {
  const recentTrades = [...trades]
    .filter(t => t.status === 'CLOSED')
    .sort((a, b) => new Date(b.exit_time || b.entry_time).getTime() - new Date(a.exit_time || a.entry_time).getTime())
    .slice(0, 10)

  const accountMap = accounts.reduce((acc, a) => {
    acc[a.id] = a.name
    return acc
  }, {} as Record<string, string>)

  return (
    <Card style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <History size={18} style={{ color: 'var(--primary)' }} />
          <h3 style={{ fontSize: '16px', fontWeight: 600 }}>Recent Trading Activity</h3>
        </div>
        <a
          href="/trades"
          style={{
            color: 'var(--primary)',
            textDecoration: 'none',
            fontWeight: 600,
            fontSize: '13px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            transition: 'color var(--transition-fast)'
          }}
        >
          <span>View All</span>
          <ExternalLink size={14} />
        </a>
      </div>

      {recentTrades.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '32px 0', color: 'var(--text-muted)', fontSize: '14px' }}>
          No recent closed trades.
        </div>
      ) : (
        <div style={{ overflowX: 'auto', margin: '0 -24px -24px' }}>
          <table style={{ minWidth: '800px', width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={{ borderBottom: '1px solid var(--border-color)', padding: '12px 24px', textAlign: 'left', fontSize: '12px', color: 'var(--text-secondary)' }}>Time</th>
                <th style={{ borderBottom: '1px solid var(--border-color)', padding: '12px 24px', textAlign: 'left', fontSize: '12px', color: 'var(--text-secondary)' }}>Account</th>
                <th style={{ borderBottom: '1px solid var(--border-color)', padding: '12px 24px', textAlign: 'left', fontSize: '12px', color: 'var(--text-secondary)' }}>Symbol</th>
                <th style={{ borderBottom: '1px solid var(--border-color)', padding: '12px 24px', textAlign: 'left', fontSize: '12px', color: 'var(--text-secondary)' }}>Side</th>
                <th style={{ borderBottom: '1px solid var(--border-color)', padding: '12px 24px', textAlign: 'right', fontSize: '12px', color: 'var(--text-secondary)' }}>Net P&L</th>
                <th style={{ borderBottom: '1px solid var(--border-color)', padding: '12px 24px', textAlign: 'center', fontSize: '12px', color: 'var(--text-secondary)' }}>Result</th>
              </tr>
            </thead>
            <tbody>
              {recentTrades.map((trade) => {
                const isPositive = (trade.net_pnl || 0) >= 0
                return (
                  <tr key={trade.id} style={{ borderBottom: '1px solid var(--border-color)', transition: 'background-color 0.2s' }}>
                    <td className="font-mono" style={{ fontSize: '12px', padding: '12px 24px', color: 'var(--text-muted)' }}>
                      {new Date(trade.exit_time || trade.entry_time).toLocaleString('en-IN', {
                        day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', hour12: true
                      })}
                    </td>
                    <td style={{ fontSize: '13px', padding: '12px 24px' }}>
                      {accountMap[trade.account_id] || 'Unknown'}
                    </td>
                    <td style={{ fontWeight: 600, color: 'var(--text-primary)', padding: '12px 24px' }}>
                      {trade.display_symbol || trade.symbol}
                    </td>
                    <td style={{ padding: '12px 24px' }}>
                      <Badge variant={trade.side === 'LONG' ? 'success' : 'danger'}>
                        {trade.side}
                      </Badge>
                    </td>
                    <td className="font-mono" style={{ textAlign: 'right', fontWeight: 600, padding: '12px 24px', color: isPositive ? 'var(--success)' : 'var(--danger)' }}>
                      {isPositive ? '+' : ''}{formatCurrency(trade.net_pnl || 0, preferredCurrency)}
                    </td>
                    <td style={{ textAlign: 'center', padding: '12px 24px' }}>
                      <div style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '24px',
                        height: '24px',
                        borderRadius: '4px',
                        backgroundColor: isPositive ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                        color: isPositive ? 'var(--success)' : 'var(--danger)',
                        fontWeight: 700,
                        fontSize: '12px'
                      }}>
                        {isPositive ? 'W' : 'L'}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  )
}
