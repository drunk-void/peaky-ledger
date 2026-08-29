import React from 'react'
import { Card } from '@/components/ui/Card'
import { TradingMetrics } from '@/utils/metrics'
import { formatCurrency } from '@/utils/currency'
import { ShieldAlert, ShieldCheck, Shield } from 'lucide-react'

interface RiskOverviewProps {
  metrics: TradingMetrics
  preferredCurrency: string
}

export function RiskOverview({ metrics, preferredCurrency }: RiskOverviewProps) {
  // Calculate Drawdowns
  let peak = 0
  let maxDrawdownValue = 0
  let maxDrawdownPercent = 0
  let currentDrawdownValue = 0
  let currentDrawdownPercent = 0

  if (metrics.equityCurve && metrics.equityCurve.length > 0) {
    const currentBalance = metrics.equityCurve[metrics.equityCurve.length - 1].balance
    
    metrics.equityCurve.forEach(point => {
      if (point.balance > peak) {
        peak = point.balance
      }
      const ddValue = peak - point.balance
      const ddPercent = peak > 0 ? (ddValue / peak) * 100 : 0
      
      if (ddValue > maxDrawdownValue) {
        maxDrawdownValue = ddValue
        maxDrawdownPercent = ddPercent
      }
    })

    currentDrawdownValue = peak - currentBalance
    currentDrawdownPercent = peak > 0 ? (currentDrawdownValue / peak) * 100 : 0
  }

  // Determine status based on current drawdown (arbitrary thresholds for visual purposes since we lack real config)
  // Safe: < 3%, Warning: 3% - 6%, Danger: > 6%
  let status = 'SAFE'
  let StatusIcon = ShieldCheck
  let statusColor = 'var(--success)'
  let statusBg = 'rgba(16, 185, 129, 0.1)'

  if (currentDrawdownPercent >= 6) {
    status = 'DANGER'
    StatusIcon = ShieldAlert
    statusColor = 'var(--danger)'
    statusBg = 'rgba(239, 68, 68, 0.1)'
  } else if (currentDrawdownPercent >= 3) {
    status = 'WARNING'
    StatusIcon = Shield
    statusColor = 'var(--warning)'
    statusBg = 'rgba(245, 158, 11, 0.1)'
  }

  return (
    <Card style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)' }}>Risk Overview</h3>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '6px', 
          padding: '4px 10px', 
          borderRadius: '20px', 
          backgroundColor: statusBg, 
          color: statusColor,
          fontSize: '12px',
          fontWeight: 600
        }}>
          <StatusIcon size={14} />
          {status}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {/* Daily Loss Limit - Not configured */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '13px' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Daily Loss Limit</span>
            <span style={{ fontWeight: 500 }}>Not Configured</span>
          </div>
          <div style={{ width: '100%', height: '8px', backgroundColor: 'var(--bg-surface)', borderRadius: '4px', overflow: 'hidden' }}>
            <div style={{ width: '0%', height: '100%', backgroundColor: 'var(--border-color)' }} />
          </div>
        </div>

        {/* Current Drawdown */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '13px' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Current Drawdown</span>
            <span style={{ fontWeight: 600, color: currentDrawdownValue > 0 ? 'var(--danger)' : 'var(--text-primary)' }}>
              {formatCurrency(currentDrawdownValue, preferredCurrency)} ({currentDrawdownPercent.toFixed(2)}%)
            </span>
          </div>
          <div style={{ width: '100%', height: '8px', backgroundColor: 'var(--bg-surface)', borderRadius: '4px', overflow: 'hidden' }}>
            <div style={{ 
              width: `${Math.min(currentDrawdownPercent, 100)}%`, 
              height: '100%', 
              backgroundColor: currentDrawdownPercent > 5 ? 'var(--danger)' : 'var(--warning)',
              transition: 'width 1s ease-in-out'
            }} />
          </div>
        </div>

        {/* Max Drawdown */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '13px' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Max Drawdown (Hist.)</span>
            <span style={{ fontWeight: 600, color: 'var(--danger)' }}>
              {formatCurrency(maxDrawdownValue, preferredCurrency)} ({maxDrawdownPercent.toFixed(2)}%)
            </span>
          </div>
          <div style={{ width: '100%', height: '8px', backgroundColor: 'var(--bg-surface)', borderRadius: '4px', overflow: 'hidden' }}>
            <div style={{ 
              width: `${Math.min(maxDrawdownPercent, 100)}%`, 
              height: '100%', 
              backgroundColor: 'var(--danger)',
              opacity: 0.6
            }} />
          </div>
        </div>
      </div>
    </Card>
  )
}
