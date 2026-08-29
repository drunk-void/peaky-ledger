import React from 'react'
import { Card } from '@/components/ui/Card'
import { Trade } from '@/types/journal'
import { Globe } from 'lucide-react'

interface SessionWinRatesProps {
  trades: Trade[]
}

type SessionName = 'Asian' | 'London' | 'Overlap' | 'New York'

export function SessionWinRates({ trades }: SessionWinRatesProps) {
  const closedTrades = trades.filter(t => t.status === 'CLOSED' && t.net_pnl !== null)
  
  const sessions: Record<SessionName, { wins: number, total: number }> = {
    'Asian': { wins: 0, total: 0 },
    'London': { wins: 0, total: 0 },
    'Overlap': { wins: 0, total: 0 },
    'New York': { wins: 0, total: 0 }
  }

  closedTrades.forEach(t => {
    const date = new Date(t.entry_time)
    const hourUTC = date.getUTCHours()
    const isWin = (t.net_pnl || 0) > 0

    let session: SessionName | null = null
    
    // Rough UTC session definitions
    if (hourUTC >= 0 && hourUTC < 8) {
      session = 'Asian'
    } else if (hourUTC >= 8 && hourUTC < 13) {
      session = 'London'
    } else if (hourUTC >= 13 && hourUTC < 16) {
      session = 'Overlap' // London / NY overlap
    } else if (hourUTC >= 16 && hourUTC < 21) {
      session = 'New York'
    }

    if (session) {
      sessions[session].total++
      if (isWin) {
        sessions[session].wins++
      }
    }
  })

  const hasData = closedTrades.length > 0 && Object.values(sessions).some(s => s.total > 0)

  return (
    <Card style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <Globe size={18} style={{ color: 'var(--primary)' }} />
        <h3 style={{ fontSize: '16px', fontWeight: 600 }}>Session Win Rates</h3>
      </div>

      {!hasData ? (
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '14px', minHeight: '150px' }}>
          No session data available
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {(Object.keys(sessions) as SessionName[]).map(sessionName => {
            const stat = sessions[sessionName]
            const winRate = stat.total > 0 ? (stat.wins / stat.total) * 100 : 0
            
            return (
              <div key={sessionName} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                  <span style={{ fontWeight: 500, color: 'var(--text-primary)' }}>
                    {sessionName === 'Overlap' ? 'London/NY Overlap' : sessionName}
                  </span>
                  <span className="font-mono" style={{ color: 'var(--text-secondary)' }}>
                    {stat.total > 0 ? `${winRate.toFixed(1)}% (${stat.total} trades)` : 'No trades'}
                  </span>
                </div>
                <div style={{ width: '100%', height: '8px', backgroundColor: 'var(--bg-surface)', borderRadius: '4px', overflow: 'hidden' }}>
                  {stat.total > 0 && (
                    <div style={{ 
                      width: `${winRate}%`, 
                      height: '100%', 
                      backgroundColor: winRate >= 50 ? 'var(--success)' : 'var(--danger)',
                      transition: 'width 1s ease-in-out'
                    }} />
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </Card>
  )
}
