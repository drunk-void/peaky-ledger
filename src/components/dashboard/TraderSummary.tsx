import React from 'react'
import { Card } from '@/components/ui/Card'
import { Profile } from '@/types/journal'
import { TradingMetrics } from '@/utils/metrics'
import { User, ShieldCheck } from 'lucide-react'

interface TraderSummaryProps {
  profile: Profile | null
  metrics: TradingMetrics
}

export function TraderSummary({ profile, metrics }: TraderSummaryProps) {
  // Simple sensible score out of 100
  // Win rate contributes up to 50 points
  // Profit factor contributes up to 50 points (capped at 3.0)
  const winRateScore = metrics.winRate * 0.5
  const pfScore = Math.min(metrics.profitFactor === 999 ? 3 : metrics.profitFactor, 3) * (50 / 3)
  const rawScore = winRateScore + pfScore
  const score = isNaN(rawScore) ? 0 : Math.round(Math.min(100, Math.max(0, rawScore)))

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'var(--success)'
    if (score >= 60) return 'var(--primary)'
    if (score >= 40) return 'var(--warning)'
    return 'var(--danger)'
  }

  return (
    <Card style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px', height: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <div style={{ 
            width: '48px', 
            height: '48px', 
            borderRadius: '50%', 
            backgroundColor: 'var(--bg-surface)', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            border: '1px solid var(--border-color)'
          }}>
            <User size={24} style={{ color: 'var(--text-secondary)' }} />
          </div>
          <div>
            <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)' }}>
              {profile?.display_name || 'Trader'}
            </h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--success)' }}>
              <ShieldCheck size={14} />
              <span style={{ fontWeight: 500 }}>Active Trader</span>
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flex: 1, gap: '24px' }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '16px', backgroundColor: 'var(--bg-surface)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Score Index
          </span>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px', marginTop: '8px' }}>
            <span style={{ fontSize: '36px', fontWeight: 700, lineHeight: 1, color: getScoreColor(score) }}>
              {score}
            </span>
            <span style={{ fontSize: '14px', color: 'var(--text-muted)', fontWeight: 500 }}>/ 100</span>
          </div>
        </div>

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '12px', justifyContent: 'center' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Reward Count</span>
            <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>N/A</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Rewards Amount</span>
            <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>N/A</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Highest Reward</span>
            <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>N/A</span>
          </div>
        </div>
      </div>
    </Card>
  )
}
