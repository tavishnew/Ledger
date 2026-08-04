import { supabase, getCurrentUser, getIdToken } from './supabase'

const FUNCTIONS_BASE = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1`

// Type definitions matching Supabase schema
export interface Account {
  id: string
  user_id: string
  name: string
  type: 'Checking' | 'Credit' | 'Savings'
  balance: string
  number_last4: string | null
  created_at: string
}

export interface CreateAccount {
  name: string
  type: 'Checking' | 'Credit' | 'Savings'
  balance?: number
  number_last4?: string
}

export interface Transaction {
  id: string
  user_id: string
  account_id: string | null
  label: string
  category: string
  amount: string
  occurred_at: string
  created_at: string
}

export interface CreateTransaction {
  account_id?: string | null
  label: string
  category: string
  amount: number
  occurred_at: string
}

export interface Budget {
  id: string
  user_id: string
  label: string
  total_cents: number
  color_token: string
  period_month: string
  created_at: string
  spent?: number
}

export interface UpsertBudget {
  label: string
  total_cents: number
  color_token: string
  period_month: string
}

export interface Goal {
  id: string
  user_id: string
  label: string
  target_cents: number
  saved_cents: number
  color_token: string
  target_date: string | null
  created_at: string
}

export interface CreateGoal {
  label: string
  target_cents: number
  color_token: string
  target_date?: string | null
}

export interface Holding {
  id: string
  user_id: string
  ticker: string
  name: string
  shares: string
  cost_basis: string
  sector: string | null
  last_price_cents: number | null
  price_updated_at: string | null
  created_at: string
}

export interface CreateHolding {
  ticker: string
  name: string
  shares: number
  cost_basis: number
  sector?: string
  last_price_cents?: number
}

// Dashboard summary types
export interface DashboardSummary {
  totalBalance: number
  thisMonthIn: number
  thisMonthOut: number
  cashflow: Array<{ month: string; in: number; out: number }>
  budgets: Array<Budget & { total: number; spent: number; pct: number }>
  goals: Array<Goal & { target: number; saved: number; pct: number }>
  portfolio: {
    totalValue: number
    totalInvested: number
    unrealizedGain: number
    gainPercent: number
    holdings: Array<Holding & { value: number; invested: number; gain: number; pct: number }>
    sectors: Array<{ sector: string; value: number; pct: number }>
  }
}

async function getUserId(): Promise<string> {
  const user = await getCurrentUser()
  if (!user) throw new Error('Not authenticated')
  return user.id
}

function toCamelCase<T extends Record<string, any>>(obj: T): T {
  const result: any = {}
  for (const [key, value] of Object.entries(obj)) {
    const camelKey = key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase())
    result[camelKey] = value
  }
  return result
}

function toSnakeCase<T extends Record<string, any>>(obj: T): T {
  const result: any = {}
  for (const [key, value] of Object.entries(obj)) {
    const snakeKey = key.replace(/([A-Z])/g, '_$1').toLowerCase()
    result[snakeKey] = value
  }
  return result
}

export const api = {
  // Accounts
  accounts: {
    list: async () => {
      const { data, error } = await supabase
        .from('accounts')
        .select('*')
        .eq('user_id', await getUserId())
        .order('created_at', { ascending: false })
      if (error) throw error
      return { data: data?.map(toCamelCase) ?? [] }
    },

    create: async (data: CreateAccount) => {
      const { data: result, error } = await supabase
        .from('accounts')
        .insert({ ...toSnakeCase(data), user_id: await getUserId() })
        .select()
        .single()
      if (error) throw error
      return { data: toCamelCase(result) }
    },

    update: async (id: string, data: Partial<CreateAccount>) => {
      const { data: result, error } = await supabase
        .from('accounts')
        .update(toSnakeCase(data))
        .eq('id', id)
        .eq('user_id', await getUserId())
        .select()
        .single()
      if (error) throw error
      return { data: toCamelCase(result) }
    },

    delete: async (id: string) => {
      const { error } = await supabase
        .from('accounts')
        .delete()
        .eq('id', id)
        .eq('user_id', await getUserId())
      if (error) throw error
    },
  },

  // Transactions
  transactions: {
    list: async (params?: { category?: string; from?: string; to?: string; page?: number; pageSize?: number }) => {
      let query = supabase
        .from('transactions')
        .select('*', { count: 'exact' })
        .eq('user_id', await getUserId())

      if (params?.category && params.category !== 'All') {
        query = query.eq('category', params.category)
      }
      if (params?.from) {
        query = query.gte('occurred_at', params.from)
      }
      if (params?.to) {
        query = query.lte('occurred_at', params.to)
      }

      const page = params?.page ?? 1
      const pageSize = params?.pageSize ?? 20
      query = query
        .order('occurred_at', { ascending: false })
        .order('created_at', { ascending: false })
        .range((page - 1) * pageSize, page * pageSize - 1)

      const { data, error, count } = await query
      if (error) throw error
      return { data: data?.map(toCamelCase) ?? [], total: count ?? 0 }
    },

    create: async (data: CreateTransaction) => {
      const { data: result, error } = await supabase
        .from('transactions')
        .insert({ ...toSnakeCase(data), user_id: await getUserId() })
        .select()
        .single()
      if (error) throw error
      return { data: toCamelCase(result) }
    },

    update: async (id: string, data: Partial<CreateTransaction>) => {
      const { data: result, error } = await supabase
        .from('transactions')
        .update(toSnakeCase(data))
        .eq('id', id)
        .eq('user_id', await getUserId())
        .select()
        .single()
      if (error) throw error
      return { data: toCamelCase(result) }
    },

    delete: async (id: string) => {
      const { error } = await supabase
        .from('transactions')
        .delete()
        .eq('id', id)
        .eq('user_id', await getUserId())
      if (error) throw error
    },
  },

  // Budgets
  budgets: {
    list: async (month?: string) => {
      let query = supabase
        .from('budgets')
        .select('*')
        .eq('user_id', await getUserId())
        .order('created_at', { ascending: false })

      if (month) {
        query = query.eq('period_month', month)
      }

      const { data, error } = await query
      if (error) throw error
      return { data: data?.map(toCamelCase) ?? [] }
    },

    get: async (id: string) => {
      const { data, error } = await supabase
        .from('budgets')
        .select('*')
        .eq('id', id)
        .eq('user_id', await getUserId())
        .single()
      if (error) throw error
      return { data: toCamelCase(data) }
    },

    upsert: async (data: UpsertBudget) => {
      const { data: result, error } = await supabase
        .from('budgets')
        .upsert({ ...toSnakeCase(data), user_id: await getUserId() }, { onConflict: 'user_id,label,period_month' })
        .select()
        .single()
      if (error) throw error
      return { data: toCamelCase(result) }
    },

    delete: async (id: string) => {
      const { error } = await supabase
        .from('budgets')
        .delete()
        .eq('id', id)
        .eq('user_id', await getUserId())
      if (error) throw error
    },
  },

  // Goals
  goals: {
    list: async () => {
      const { data, error } = await supabase
        .from('goals')
        .select('*')
        .eq('user_id', await getUserId())
        .order('created_at', { ascending: false })
      if (error) throw error
      return { data: data?.map(toCamelCase) ?? [] }
    },

    create: async (data: CreateGoal) => {
      const { data: result, error } = await supabase
        .from('goals')
        .insert({ ...toSnakeCase(data), user_id: await getUserId() })
        .select()
        .single()
      if (error) throw error
      return { data: toCamelCase(result) }
    },

    update: async (id: string, data: Partial<CreateGoal>) => {
      const { data: result, error } = await supabase
        .from('goals')
        .update(toSnakeCase(data))
        .eq('id', id)
        .eq('user_id', await getUserId())
        .select()
        .single()
      if (error) throw error
      return { data: toCamelCase(result) }
    },

    contribute: async (id: string, amountCents: number) => {
      // Use RPC or raw SQL for atomic increment
      const { data: result, error } = await supabase
        .rpc('increment_goal', { goal_id: id, amount: amountCents })
      if (error) throw error
      return { data: toCamelCase(result) }
    },

    delete: async (id: string) => {
      const { error } = await supabase
        .from('goals')
        .delete()
        .eq('id', id)
        .eq('user_id', await getUserId())
      if (error) throw error
    },
  },

  // Holdings
  holdings: {
    list: async () => {
      const { data, error } = await supabase
        .from('holdings')
        .select('*')
        .eq('user_id', await getUserId())
        .order('created_at', { ascending: false })
      if (error) throw error
      return { data: data?.map(toCamelCase) ?? [] }
    },

    create: async (data: CreateHolding) => {
      const { data: result, error } = await supabase
        .from('holdings')
        .insert({ ...toSnakeCase(data), user_id: await getUserId() })
        .select()
        .single()
      if (error) throw error
      return { data: toCamelCase(result) }
    },

    update: async (id: string, data: Partial<CreateHolding>) => {
      const { data: result, error } = await supabase
        .from('holdings')
        .update(toSnakeCase(data))
        .eq('id', id)
        .eq('user_id', await getUserId())
        .select()
        .single()
      if (error) throw error
      return { data: toCamelCase(result) }
    },

    delete: async (id: string) => {
      const { error } = await supabase
        .from('holdings')
        .delete()
        .eq('id', id)
        .eq('user_id', await getUserId())
      if (error) throw error
    },
  },

  // Dashboard - uses Edge Function for aggregated data
  dashboard: {
    summary: async () => {
      const token = await getIdToken()
      if (!token) throw new Error('Not authenticated')
      const res = await fetch(`${FUNCTIONS_BASE}/dashboard-summary`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Failed to load dashboard' }))
        throw new Error(err.error || 'Failed to load dashboard')
      }
      const json = await res.json()
      // Edge Function returns { data: summary }, unwrap it
      return { data: json.data }
    },

    netWorth: async () => {
      const token = await getIdToken()
      if (!token) throw new Error('Not authenticated')
      const res = await fetch(`${FUNCTIONS_BASE}/net-worth`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Failed to load net worth' }))
        throw new Error(err.error || 'Failed to load net worth')
      }
      const json = await res.json()
      return { data: json.data }
    },
  },
}