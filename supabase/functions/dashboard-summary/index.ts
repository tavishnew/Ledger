import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: req.headers.get('Authorization')! } } }
    )

    const { data: { user }, error: authError } = await supabaseClient.auth.getUser()
    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const userId = user.id

    // Fetch all data in parallel
    const [
      { data: accounts },
      { data: transactions },
      { data: budgets },
      { data: goals },
      { data: holdings },
    ] = await Promise.all([
      supabaseClient.from('accounts').select('balance, type').eq('user_id', userId),
      supabaseClient.from('transactions').select('amount, occurred_at, category').eq('user_id', userId),
      supabaseClient.from('budgets').select('*').eq('user_id', userId),
      supabaseClient.from('goals').select('*').eq('user_id', userId),
      supabaseClient.from('holdings').select('*').eq('user_id', userId),
    ])

    // Total balance - subtract Credit type balances (debt)
    const totalBalance = accounts?.reduce((sum: number, a) => {
      const balance = Number(a.balance)
      return a.type === 'Credit' ? sum - balance : sum + balance
    }, 0) ?? 0

    // Cashflow (last 6 months)
    const now = new Date()
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1)
    const cashflowMap = new Map<string, { month: string; in: number; out: number }>()

    for (let i = 0; i < 6; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const month = d.toLocaleString('en-US', { month: 'short' })
      cashflowMap.set(month, { month, in: 0, out: 0 })
    }

    transactions?.forEach((t) => {
      const date = new Date(t.occurred_at)
      if (date >= sixMonthsAgo) {
        const month = date.toLocaleString('en-US', { month: 'short' })
        const entry = cashflowMap.get(month)
        if (entry) {
          if (Number(t.amount) > 0) entry.in += Number(t.amount)
          else entry.out += Math.abs(Number(t.amount))
        }
      }
    })

    const cashflow = Array.from(cashflowMap.values()).reverse()

    // This month
    const thisMonth = now.toLocaleString('en-US', { month: 'short' })
    const thisMonthIn = cashflow.find(c => c.month === thisMonth)?.in ?? 0
    const thisMonthOut = cashflow.find(c => c.month === thisMonth)?.out ?? 0

    // Budgets with spending - compute spent from transactions
    const budgetsWithSpent = budgets?.map((b) => {
      const total = b.total_cents / 100
      // Compute spent by summing transactions matching this budget's category/label
      // within the budget's period_month, summing only negative (expense) amounts
      const spent = transactions?.reduce((sum: number, t) => {
        const txDate = new Date(t.occurred_at)
        const budgetMonth = new Date(b.period_month)
        const matchesCategory = t.category === b.label
        const matchesMonth = txDate.getMonth() === budgetMonth.getMonth() && 
                            txDate.getFullYear() === budgetMonth.getFullYear()
        const isExpense = Number(t.amount) < 0
        return (matchesCategory && matchesMonth && isExpense) ? sum + Math.abs(Number(t.amount)) : sum
      }, 0) ?? 0
      const pct = total > 0 ? Math.round((spent / total) * 100) : 0
      return { ...b, total, spent, pct }
    }) ?? []

    // Goals with progress
    const goalsWithProgress = goals?.map((g) => {
      const target = g.target_cents / 100
      const saved = g.saved_cents / 100
      const pct = target > 0 ? Math.round((saved / target) * 100) : 0
      return { ...g, target, saved, pct }
    }) ?? []

    // Portfolio
    const enrichedHoldings = holdings?.map((h) => {
      const price = h.last_price_cents ? h.last_price_cents / 100 : Number(h.cost_basis)
      const value = Number(h.shares) * price
      const invested = Number(h.shares) * Number(h.cost_basis)
      const gain = value - invested
      const pct = invested > 0 ? (gain / invested) * 100 : 0
      return { ...h, value, invested, gain, pct }
    }) ?? []

    const totalValue = enrichedHoldings.reduce((sum: number, h) => sum + h.value, 0)
    const totalInvested = enrichedHoldings.reduce((sum: number, h) => sum + h.invested, 0)
    const unrealizedGain = totalValue - totalInvested
    const gainPercent = totalInvested > 0 ? (unrealizedGain / totalInvested) * 100 : 0

    // Sectors
    const sectorMap = new Map<string, number>()
    for (const h of enrichedHoldings) {
      const sector = h.sector ?? 'Other'
      sectorMap.set(sector, (sectorMap.get(sector) ?? 0) + h.value)
    }
    const sectors = Array.from(sectorMap.entries()).map(([sector, value]) => ({
      sector,
      value,
      pct: totalValue > 0 ? (value / totalValue) * 100 : 0,
    }))

    const summary = {
      totalBalance,
      thisMonthIn,
      thisMonthOut,
      cashflow,
      budgets: budgetsWithSpent,
      goals: goalsWithProgress,
      portfolio: {
        totalValue,
        totalInvested,
        unrealizedGain,
        gainPercent,
        holdings: enrichedHoldings,
        sectors,
      },
    }

    return new Response(JSON.stringify({ data: summary }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (error) {
    console.error('Dashboard summary error:', error)
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})