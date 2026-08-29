'use client'

import React, { useEffect, useState } from 'react'
import { DateRangeFilter } from '@/components/layout/DateRangeFilter'
import { QuickSyncButton } from '@/components/layout/QuickSyncButton'
import { useJournalStore } from '@/store/useJournalStore'
import { getTrades, getAccounts } from '@/utils/supabase/queries'
import { calculateMetrics, TradingMetrics } from '@/utils/metrics'
import { Trade, Account, Profile } from '@/types/journal'
import { useCurrency } from '@/utils/useCurrency'
import { formatCurrency } from '@/utils/currency'
import { createClient } from '@/utils/supabase/client'
import { Plus, BookOpen, Calendar as CalendarIcon, Briefcase } from 'lucide-react'

// New Dashboard Components
import { TraderSummary } from '@/components/dashboard/TraderSummary'
import { ActiveAccounts } from '@/components/dashboard/ActiveAccounts'
import { RiskOverview } from '@/components/dashboard/RiskOverview'
import { ExecutionStats } from '@/components/dashboard/ExecutionStats'
import { TradingWeekPerformance } from '@/components/dashboard/TradingWeekPerformance'
import { EquityCurveChart } from '@/components/ui/EquityCurveChart'
import { SessionWinRates } from '@/components/dashboard/SessionWinRates'
import { BehavioralBias } from '@/components/dashboard/BehavioralBias'
import { InstrumentAnalytics } from '@/components/dashboard/InstrumentAnalytics'
import { RecentTradingActivity } from '@/components/dashboard/RecentTradingActivity'
import { Card } from '@/components/ui/Card'

export default function DashboardPage() {
  const { dateRange, selectedAccountId } = useJournalStore()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [closedTrades, setClosedTrades] = useState<Trade[]>([])
  const [allTrades, setAllTrades] = useState<Trade[]>([])
  const [accounts, setAccounts] = useState<Account[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshKey, setRefreshKey] = useState(0)
  
  const { preferredCurrency, rates } = useCurrency()

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true)
      try {
        const supabase = createClient()
        const { data: { user } } = await supabase.auth.getUser()
        
        if (user) {
          const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
          if (data) setProfile(data)
        }

        const activeAccounts = await getAccounts()
        setAccounts(activeAccounts)

        // Query closed trades in the date range (for performance metrics)
        const closedTradesPromise = getTrades({
          accountId: selectedAccountId,
          fromDate: dateRange.from,
          toDate: dateRange.to,
          status: 'CLOSED',
        })

        // Query all trades (for history/behavior, we can use the same date range)
        const allTradesPromise = getTrades({
          accountId: selectedAccountId,
          fromDate: dateRange.from,
          toDate: dateRange.to,
        })

        const [fetchedClosed, fetchedAll] = await Promise.all([
          closedTradesPromise,
          allTradesPromise
        ])

        setClosedTrades(fetchedClosed)
        setAllTrades(fetchedAll)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [dateRange, selectedAccountId, refreshKey])

  // Get active account starting balance
  let startingBalanceRaw = 0
  let startingBalanceCurrency = preferredCurrency
  
  if (selectedAccountId && selectedAccountId !== 'all') {
    const activeAccount = accounts.find((a) => a.id === selectedAccountId)
    startingBalanceRaw = activeAccount ? Number(activeAccount.starting_balance) : 0
    startingBalanceCurrency = activeAccount ? activeAccount.currency : preferredCurrency
  } else {
    startingBalanceRaw = accounts.reduce((sum, account) => {
      const rate = rates[account.currency.toUpperCase()] !== undefined ? rates[account.currency.toUpperCase()] : 1
      return sum + (Number(account.starting_balance) * rate)
    }, 0)
  }

  const startingBalanceRate = (selectedAccountId && selectedAccountId !== 'all') && rates[startingBalanceCurrency.toUpperCase()] !== undefined ? rates[startingBalanceCurrency.toUpperCase()] : 1
  const startingBalance = (selectedAccountId && selectedAccountId !== 'all') ? startingBalanceRaw * startingBalanceRate : startingBalanceRaw

  // Convert closed trades to preferred currency before calculating overall metrics
  const convertedClosedTrades = closedTrades.map((t) => {
    const rate = rates[(t.currency || 'INR').toUpperCase()] !== undefined ? rates[(t.currency || 'INR').toUpperCase()] : 1
    return {
      ...t,
      entry_price: t.entry_price * rate,
      exit_price: t.exit_price !== null ? t.exit_price * rate : null,
      gross_pnl: t.gross_pnl !== null ? t.gross_pnl * rate : null,
      fees: t.fees * rate,
      net_pnl: t.net_pnl !== null ? t.net_pnl * rate : null,
    }
  })

  const overallMetrics = calculateMetrics(convertedClosedTrades, startingBalance)

  // Calculate metrics per account for ActiveAccounts
  const metricsMap: Record<string, TradingMetrics> = {}
  accounts.forEach(acc => {
    const accTrades = convertedClosedTrades.filter(t => t.account_id === acc.id)
    const accRate = rates[acc.currency.toUpperCase()] || 1
    metricsMap[acc.id] = calculateMetrics(accTrades, Number(acc.starting_balance) * accRate)
  })

  // Calculate Portfolio Allocation
  const primeCapital = startingBalance + overallMetrics.netPnL
  // Free Allocation/Max Allocation logic (not defined in schema, mock based on capital for prop-firm feel)
  const maxAllocation = startingBalance > 0 ? startingBalance * 1.5 : 100000 // Just a placeholder formula
  
  if (loading) {
    return <div style={{ textAlign: 'center', padding: '48px 0', color: 'var(--text-muted)' }}>Loading Trade Desk...</div>
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }} className="animate-fade-in">
      
      {/* Top Header - Trade Desk */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <span style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 500 }}>Welcome back,</span>
          <h1 style={{ fontSize: '28px', fontWeight: 700, letterSpacing: '-0.025em', color: 'var(--text-primary)', marginTop: '2px' }}>Trade Desk</h1>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginTop: '4px' }}>
            Accounts, rewards, risk, and execution in one view.
          </p>
        </div>
        
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          {/* Quick Actions */}
          <div style={{ display: 'flex', gap: '8px', marginRight: '16px', borderRight: '1px solid var(--border-color)', paddingRight: '16px' }}>
            <a href="/trades?new=true" className="btn btn-primary" style={{ height: '36px', padding: '0 12px' }}>
              <Plus size={16} /> <span style={{ display: 'none' }}>Add Trade</span>
            </a>
            <a href="/calendar" className="btn btn-secondary" style={{ height: '36px', width: '36px', padding: '0' }}>
              <CalendarIcon size={16} />
            </a>
            <a href="/diary" className="btn btn-secondary" style={{ height: '36px', width: '36px', padding: '0' }}>
              <BookOpen size={16} />
            </a>
            <a href="/playbook" className="btn btn-secondary" style={{ height: '36px', width: '36px', padding: '0' }}>
              <Briefcase size={16} />
            </a>
          </div>

          <QuickSyncButton onSyncComplete={() => setRefreshKey(prev => prev + 1)} />
          <DateRangeFilter />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        <TraderSummary profile={profile} metrics={overallMetrics} />
        
        {/* Portfolio Allocation Card */}
        <Card style={{ padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '24px' }}>Portfolio Allocation</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '13px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Prime Capital</span>
                <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{formatCurrency(primeCapital, preferredCurrency)} / {formatCurrency(maxAllocation, preferredCurrency)}</span>
              </div>
              <div style={{ width: '100%', height: '8px', backgroundColor: 'var(--bg-surface)', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: `${Math.min((primeCapital/maxAllocation)*100, 100) || 0}%`, height: '100%', backgroundColor: 'var(--primary)' }} />
              </div>
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '13px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Free Allocation</span>
                <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{formatCurrency(Math.max(0, maxAllocation - primeCapital), preferredCurrency)}</span>
              </div>
              <div style={{ width: '100%', height: '8px', backgroundColor: 'var(--bg-surface)', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: '20%', height: '100%', backgroundColor: 'var(--text-muted)' }} />
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Active Accounts Section */}
      <div>
        <h2 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '16px' }}>Active Accounts</h2>
        <ActiveAccounts 
          accounts={accounts} 
          metricsMap={metricsMap} 
          preferredCurrency={preferredCurrency} 
          rates={rates} 
          onAccountClick={(id) => {
            // Ideally navigate or set global state
            const store = useJournalStore.getState()
            store.setSelectedAccountId(id)
          }} 
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
        <ExecutionStats metrics={overallMetrics} trades={allTrades} preferredCurrency={preferredCurrency} />
        <RiskOverview metrics={overallMetrics} preferredCurrency={preferredCurrency} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1.5fr', gap: '24px' }}>
        {/* Equity Curve */}
        <Card style={{ display: 'flex', flexDirection: 'column', padding: '24px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '20px' }}>Equity Curve</h3>
          <div style={{ flex: 1, minHeight: '300px' }}>
            <EquityCurveChart 
              data={overallMetrics.equityCurve.map(p => ({ time: p.date, value: p.balance }))} 
            />
          </div>
        </Card>

        <TradingWeekPerformance metrics={overallMetrics} preferredCurrency={preferredCurrency} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px' }}>
        <SessionWinRates trades={convertedClosedTrades} />
        <BehavioralBias trades={convertedClosedTrades} />
        
        {/* Profitability Donut (simplified as stats since recharts donut can be verbose, but let's use a simple progress circle or stats) */}
        <Card style={{ padding: '24px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 600, alignSelf: 'flex-start' }}>Profitability</h3>
          
          <div style={{ 
            width: '160px', height: '160px', borderRadius: '50%', 
            background: `conic-gradient(var(--success) ${overallMetrics.winRate}%, var(--danger) 0)`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            position: 'relative'
          }}>
            <div style={{ 
              width: '130px', height: '130px', borderRadius: '50%', 
              backgroundColor: 'var(--bg-surface)',
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'
            }}>
              <span className="font-mono" style={{ fontSize: '28px', fontWeight: 700 }}>{overallMetrics.winRate.toFixed(0)}%</span>
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Win Rate</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '24px', width: '100%', justifyContent: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: 'var(--success)' }} />
              <span style={{ fontSize: '13px' }}>{overallMetrics.winningTrades} Won</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: 'var(--danger)' }} />
              <span style={{ fontSize: '13px' }}>{overallMetrics.losingTrades} Lost</span>
            </div>
          </div>
        </Card>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 2fr', gap: '24px' }}>
        <InstrumentAnalytics trades={convertedClosedTrades} preferredCurrency={preferredCurrency} />
        <RecentTradingActivity trades={allTrades} accounts={accounts} preferredCurrency={preferredCurrency} />
      </div>

    </div>
  )
}
