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

    const [
      { data: accounts },
      { data: holdings },
    ] = await Promise.all([
      supabaseClient.from('accounts').select('balance, type').eq('user_id', userId),
      supabaseClient.from('holdings').select('shares, cost_basis, last_price_cents').eq('user_id', userId),
    ])

    // Cash balance - subtract Credit type balances (debt)
    const cash = accounts?.reduce((sum: number, a) => {
      const balance = Number(a.balance)
      return a.type === 'Credit' ? sum - balance : sum + balance
    }, 0) ?? 0

    const portfolioValue = holdings?.reduce((sum: number, h) => {
      const price = h.last_price_cents ? h.last_price_cents / 100 : Number(h.cost_basis)
      return sum + (Number(h.shares) * price)
    }, 0) ?? 0

    const netWorth = cash + portfolioValue

    return new Response(JSON.stringify({ data: { netWorth } }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (error) {
    console.error('Net worth error:', error)
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})