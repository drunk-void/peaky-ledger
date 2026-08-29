import React from 'react'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Account } from '@/types/journal'
import { TradingMetrics } from '@/utils/metrics'
import { formatCurrency } from '@/utils/currency'

interface ActiveAccountsProps {
  accounts: Account[]
  metricsMap: Record<string, TradingMetrics>
  preferredCurrency: string
  rates: Record<string, number>
  onAccountClick: (accountId: string) => void
}

export function ActiveAccounts({ accounts, metricsMap, preferredCurrency, rates, onAccountClick }: ActiveAccountsProps) {
  if (accounts.length === 0) {
    return (
      <Card style={{ padding: '32px', textAlign: 'center', color: 'var(--text-muted)' }}>
        No active accounts found.
      </Card>
    )
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px' }}>
      {accounts.map(account => {
        const metrics = metricsMap[account.id] || { netPnL: 0, grossPnL: 0 }
        
        // Convert starting balance to preferred currency for display (or keep original if preferred)
        // Actually, let's show the account in its own currency if possible, or preferred.
        // The requirements say "Command center" style. We'll use preferred currency for uniformity.
        const rate = rates[account.currency.toUpperCase()] || 1
        const startingBalance = Number(account.starting_balance) * rate
        const currentBalance = startingBalance + (metrics.netPnL || 0)
        
        // Assuming equity = balance + open PnL (which we don't have easily per account here, so balance = equity for now)
        const currentEquity = currentBalance
        
        const profitPercent = startingBalance > 0 ? ((currentBalance - startingBalance) / startingBalance) * 100 : 0
        const isPositive = profitPercent >= 0

        return (
          <Card 
            key={account.id} 
            hoverable 
            onClick={() => onAccountClick(account.id)}
            style={{ 
              padding: '20px', 
              cursor: 'pointer',
              borderTop: `4px solid ${isPositive ? 'var(--success)' : 'var(--danger)'}`
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)' }}>{account.name}</h3>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  {account.account_id || 'No ID'} • {account.broker}
                </span>
              </div>
              <Badge variant="success">Active</Badge>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
              <div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Balance</div>
                <div className="font-mono" style={{ fontSize: '18px', fontWeight: 700 }}>
                  {formatCurrency(currentBalance, preferredCurrency)}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Equity</div>
                <div className="font-mono" style={{ fontSize: '18px', fontWeight: 700 }}>
                  {formatCurrency(currentEquity, preferredCurrency)}
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', padding: '16px 0', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)', marginBottom: '16px' }}>
              <div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>P&L</div>
                <div className="font-mono" style={{ fontSize: '14px', fontWeight: 600, color: isPositive ? 'var(--success)' : 'var(--danger)' }}>
                  {isPositive ? '+' : ''}{formatCurrency(metrics.netPnL || 0, preferredCurrency)}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Profit %</div>
                <div className="font-mono" style={{ fontSize: '14px', fontWeight: 600, color: isPositive ? 'var(--success)' : 'var(--danger)' }}>
                  {isPositive ? '+' : ''}{profitPercent.toFixed(2)}%
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Target</span>
                <span style={{ fontWeight: 500 }}>N/A</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Violations</span>
                <span style={{ fontWeight: 500 }}>N/A</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Trading Days</span>
                <span style={{ fontWeight: 500 }}>{metrics.totalTrades > 0 ? new Set((metrics.dailyPnL || []).map(d => d.date)).size : 0}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Next Reward</span>
                <span style={{ fontWeight: 500 }}>N/A</span>
              </div>
            </div>
          </Card>
        )
      })}
    </div>
  )
}
