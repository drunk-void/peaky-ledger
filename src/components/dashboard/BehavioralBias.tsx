import React from 'react'
import { Card } from '@/components/ui/Card'
import { Trade } from '@/types/journal'
import { Brain, TrendingUp, TrendingDown } from 'lucide-react'

interface BehavioralBiasProps {
  trades: Trade[]
}

export function BehavioralBias({ trades }: BehavioralBiasProps) {
  const totalTrades = trades.length
  let longCount = 0
  let shortCount = 0

  trades.forEach(t => {
    if (t.side === 'LONG') longCount++
    if (t.side === 'SHORT') shortCount++
  })

  const hasData = totalTrades > 0
  const longPercent = hasData ? (longCount / totalTrades) * 100 : 0
  const shortPercent = hasData ? (shortCount / totalTrades) * 100 : 0

  return (
    <Card style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <Brain size={18} style={{ color: 'var(--primary)' }} />
        <h3 style={{ fontSize: '16px', fontWeight: 600 }}>Behavioral Bias</h3>
      </div>

      {!hasData ? (
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '14px', minHeight: '100px' }}>
          No trades recorded
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '10px' }}>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--success)', fontWeight: 600 }}>
                <TrendingUp size={16} /> Bull
              </div>
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Long Bias</span>
            </div>
            <span className="font-mono" style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-primary)' }}>
              {longPercent.toFixed(0)}%
            </span>
          </div>

          <div style={{ display: 'flex', width: '100%', height: '12px', borderRadius: '6px', overflow: 'hidden' }}>
            <div style={{ width: `${longPercent}%`, backgroundColor: 'var(--success)', transition: 'width 1s ease-in-out' }} />
            <div style={{ width: `${shortPercent}%`, backgroundColor: 'var(--danger)', transition: 'width 1s ease-in-out' }} />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--danger)', fontWeight: 600 }}>
                <TrendingDown size={16} /> Bear
              </div>
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Short Bias</span>
            </div>
            <span className="font-mono" style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-primary)' }}>
              {shortPercent.toFixed(0)}%
            </span>
          </div>
          
        </div>
      )}
    </Card>
  )
}
