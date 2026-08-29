'use client'

import React, { useEffect, useState } from 'react'
import { getTradeScreenshotsTimeline } from '@/utils/screenshots'
import { Screenshot, Trade } from '@/types/journal'
import { format } from 'date-fns'
import { ArrowUpRight, ArrowDownRight, Presentation } from 'lucide-react'

type ScreenshotWithTrade = Screenshot & { publicUrl: string; trade: Trade }

export default function PresentationDeckPage() {
  const [screenshots, setScreenshots] = useState<ScreenshotWithTrade[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchTimeline = async () => {
      try {
        setIsLoading(true)
        const data = await getTradeScreenshotsTimeline()
        setScreenshots(data)
      } catch (err: any) {
        console.error('Failed to load presentation deck:', err)
        setError(err.message || 'Failed to load timeline')
      } finally {
        setIsLoading(false)
      }
    }
    fetchTimeline()
  }, [])

  if (isLoading) {
    return (
      <div style={{ padding: '32px', display: 'flex', justifyContent: 'center' }}>
        <p style={{ color: 'var(--text-muted)' }}>Loading presentation deck...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div style={{ padding: '32px' }}>
        <div style={{ color: 'var(--danger)', padding: '16px', backgroundColor: 'var(--bg-surface)', borderRadius: 'var(--radius-card)', border: '1px solid var(--border-color)' }}>
          Error: {error}
        </div>
      </div>
    )
  }

  return (
    <div style={{ padding: '32px', maxWidth: '1400px', margin: '0 auto' }}>
      <div style={{ marginBottom: '32px', display: 'flex', alignItems: 'center', gap: '12px' }}>
        <Presentation size={24} style={{ color: 'var(--text-primary)' }} />
        <h1 style={{ fontSize: '24px', fontWeight: 600, color: 'var(--text-primary)' }}>
          Presentation Deck
        </h1>
      </div>

      {screenshots.length === 0 ? (
        <div style={{ padding: '48px', textAlign: 'center', backgroundColor: 'var(--bg-surface)', borderRadius: 'var(--radius-card)', border: '1px solid var(--border-color)' }}>
          <p style={{ color: 'var(--text-muted)', marginBottom: '8px' }}>No trade screenshots found.</p>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Upload screenshots to your trades to build your presentation deck.</p>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: '24px',
          alignItems: 'start'
        }}>
          {screenshots.map((item) => {
            const trade = item.trade
            const isWin = trade.net_pnl && trade.net_pnl > 0
            const isLoss = trade.net_pnl && trade.net_pnl < 0
            
            return (
              <div 
                key={item.id} 
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderRadius: 'var(--radius-card)',
                  border: '1px solid var(--border-color)',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'transform var(--transition-normal), box-shadow var(--transition-normal)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)'
                  e.currentTarget.style.boxShadow = 'var(--shadow-md)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)'
                  e.currentTarget.style.boxShadow = 'none'
                }}
              >
                <div style={{ position: 'relative', width: '100%', paddingTop: '56.25%', backgroundColor: '#000' }}>
                  {/* 16:9 aspect ratio wrapper */}
                  <img 
                    src={item.publicUrl} 
                    alt={item.caption || `Trade ${trade.symbol}`}
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: '100%',
                      height: '100%',
                      objectFit: 'contain'
                    }}
                    loading="lazy"
                  />
                </div>
                
                <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                        <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>
                          {trade.symbol}
                        </h3>
                        <span style={{
                          fontSize: '12px',
                          fontWeight: 500,
                          padding: '2px 6px',
                          borderRadius: '4px',
                          backgroundColor: trade.side === 'LONG' ? 'rgba(15, 123, 78, 0.1)' : 'rgba(235, 87, 87, 0.1)',
                          color: trade.side === 'LONG' ? 'var(--success)' : 'var(--danger)',
                        }}>
                          {trade.side}
                        </span>
                      </div>
                      <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                        {format(new Date(trade.entry_time), 'MMM d, yyyy h:mm a')}
                      </span>
                    </div>
                    
                    {trade.net_pnl !== null && (
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        color: isWin ? 'var(--success)' : (isLoss ? 'var(--danger)' : 'var(--text-secondary)'),
                        fontWeight: 600,
                        fontSize: '15px'
                      }}>
                        {isWin ? <ArrowUpRight size={16} /> : (isLoss ? <ArrowDownRight size={16} /> : null)}
                        {trade.net_pnl > 0 ? '+' : ''}{trade.net_pnl.toFixed(2)}
                      </div>
                    )}
                  </div>

                  {item.caption && (
                    <p style={{ 
                      fontSize: '14px', 
                      color: 'var(--text-secondary)',
                      margin: 0,
                      paddingTop: '12px',
                      borderTop: '1px solid var(--border-color)'
                    }}>
                      {item.caption}
                    </p>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
