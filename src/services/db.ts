import { supabase, isSupabaseConfigured } from './supabase'
import { mockDb } from './mockData'
import { Category, Transaction, Budget, Settings, Notification } from '../types'

export const db = {
  // --- CATEGORIES ---
  getCategories: async (userId: string): Promise<Category[]> => {
    if (!isSupabaseConfigured || !supabase) {
      return mockDb.getCategories(userId)
    }

    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .or(`profile_id.is.null,profile_id.eq.${userId}`)
      .order('name', { ascending: true })

    if (error) throw error
    return data as Category[]
  },

  addCategory: async (userId: string, category: Omit<Category, 'id' | 'created_at'>): Promise<Category> => {
    if (!isSupabaseConfigured || !supabase) {
      return mockDb.addCategory(userId, category)
    }

    const { data, error } = await supabase
      .from('categories')
      .insert([{ ...category, profile_id: userId }])
      .select('*')
      .single()

    if (error) throw error
    return data as Category
  },

  // --- TRANSACTIONS (INCOME & EXPENSES COMBINED) ---
  getTransactions: async (userId: string): Promise<Transaction[]> => {
    if (!isSupabaseConfigured || !supabase) {
      return mockDb.getTransactions(userId)
    }

    // 1. Fetch Income
    const { data: incomeData, error: incomeError } = await supabase
      .from('income')
      .select('*, categories(*)')
      .eq('profile_id', userId)

    // 2. Fetch Expenses
    const { data: expensesData, error: expensesError } = await supabase
      .from('expenses')
      .select('*, categories(*)')
      .eq('profile_id', userId)

    if (incomeError) throw incomeError
    if (expensesError) throw expensesError

    // Map income records
    const incomeMapped: Transaction[] = (incomeData || []).map((item: any) => ({
      id: item.id,
      profile_id: item.profile_id,
      category_id: item.category_id,
      category: item.categories,
      amount: Number(item.amount),
      description: item.description || '',
      date: item.date,
      recurring: item.recurring,
      recurrence_period: item.recurrence_period,
      type: 'income',
      created_at: item.created_at
    }))

    // Map expense records
    const expensesMapped: Transaction[] = (expensesData || []).map((item: any) => ({
      id: item.id,
      profile_id: item.profile_id,
      category_id: item.category_id,
      category: item.categories,
      amount: Number(item.amount),
      description: item.description || '',
      date: item.date,
      recurring: item.recurring,
      recurrence_period: item.recurrence_period,
      type: 'expense',
      created_at: item.created_at
    }))

    // Combine and sort by date descending
    return [...incomeMapped, ...expensesMapped].sort((a, b) => b.date.localeCompare(a.date))
  },

  addTransaction: async (
    userId: string,
    transaction: Omit<Transaction, 'id' | 'created_at' | 'profile_id'>
  ): Promise<Transaction> => {
    if (!isSupabaseConfigured || !supabase) {
      return mockDb.addTransaction(userId, transaction)
    }

    const tableName = transaction.type === 'income' ? 'income' : 'expenses'
    const insertPayload = {
      profile_id: userId,
      category_id: transaction.category_id,
      amount: transaction.amount,
      description: transaction.description,
      date: transaction.date,
      recurring: transaction.recurring,
      recurrence_period: transaction.recurrence_period
    }

    const { data, error } = await supabase
      .from(tableName)
      .insert([insertPayload])
      .select('*, categories(*)')
      .single()

    if (error) throw error

    // Check budget alert
    if (transaction.type === 'expense' && transaction.category_id) {
      await db.checkBudgetAlertsSupabase(userId, transaction.category_id)
    }

    return {
      id: data.id,
      profile_id: data.profile_id,
      category_id: data.category_id,
      category: data.categories,
      amount: Number(data.amount),
      description: data.description || '',
      date: data.date,
      recurring: data.recurring,
      recurrence_period: data.recurrence_period,
      type: transaction.type,
      created_at: data.created_at
    }
  },

  updateTransaction: async (
    userId: string,
    id: string,
    type: 'income' | 'expense',
    updates: Partial<Transaction>
  ): Promise<Transaction> => {
    if (!isSupabaseConfigured || !supabase) {
      // In local mode, type doesn't need to be passed but mockDb supports updates
      return mockDb.updateTransaction(userId, id, updates)
    }

    const tableName = type === 'income' ? 'income' : 'expenses'
    const updatePayload = {
      category_id: updates.category_id,
      amount: updates.amount,
      description: updates.description,
      date: updates.date,
      recurring: updates.recurring,
      recurrence_period: updates.recurrence_period
    }

    const { data, error } = await supabase
      .from(tableName)
      .update(updatePayload)
      .eq('id', id)
      .eq('profile_id', userId)
      .select('*, categories(*)')
      .single()

    if (error) throw error

    // Check budget alerts if category budget could be impacted
    if (type === 'expense' && data.category_id) {
      await db.checkBudgetAlertsSupabase(userId, data.category_id)
    }

    return {
      id: data.id,
      profile_id: data.profile_id,
      category_id: data.category_id,
      category: data.categories,
      amount: Number(data.amount),
      description: data.description || '',
      date: data.date,
      recurring: data.recurring,
      recurrence_period: data.recurrence_period,
      type,
      created_at: data.created_at
    }
  },

  deleteTransaction: async (userId: string, id: string, type: 'income' | 'expense'): Promise<void> => {
    if (!isSupabaseConfigured || !supabase) {
      return mockDb.deleteTransaction(userId, id)
    }

    const tableName = type === 'income' ? 'income' : 'expenses'
    const { error } = await supabase
      .from(tableName)
      .delete()
      .eq('id', id)
      .eq('profile_id', userId)

    if (error) throw error
  },

  // --- BUDGETS ---
  getBudgets: async (userId: string): Promise<Budget[]> => {
    if (!isSupabaseConfigured || !supabase) {
      return mockDb.getBudgets(userId)
    }

    // 1. Fetch budgets
    const { data: budgetsData, error: budgetError } = await supabase
      .from('budgets')
      .select('*, categories(*)')
      .eq('profile_id', userId)

    if (budgetError) throw budgetError

    // 2. Fetch expenses of current month to compute spent amount
    const currentMonthStart = new Date()
    currentMonthStart.setDate(1)
    const currentMonthStartStr = currentMonthStart.toISOString().substring(0, 10) // YYYY-MM-01

    const { data: expensesData, error: expenseError } = await supabase
      .from('expenses')
      .select('amount, category_id')
      .eq('profile_id', userId)
      .gte('date', currentMonthStartStr)

    if (expenseError) throw expenseError

    const budgets = (budgetsData || []).map((b: any) => {
      const spent = (expensesData || [])
        .filter((e: any) => e.category_id === b.category_id)
        .reduce((sum: number, e: any) => sum + Number(e.amount), 0)

      return {
        id: b.id,
        profile_id: b.profile_id,
        category_id: b.category_id,
        category: b.categories,
        limit_amount: Number(b.limit_amount),
        period: b.period,
        start_date: b.start_date,
        end_date: b.end_date,
        created_at: b.created_at,
        spent
      }
    })

    return budgets as Budget[]
  },

  addBudget: async (userId: string, budget: Omit<Budget, 'id' | 'created_at' | 'profile_id'>): Promise<Budget> => {
    if (!isSupabaseConfigured || !supabase) {
      return mockDb.addBudget(userId, budget)
    }

    // Insert or update (upsert) based on unique profile_id, category_id, period
    const { data, error } = await supabase
      .from('budgets')
      .upsert({
        profile_id: userId,
        category_id: budget.category_id,
        limit_amount: budget.limit_amount,
        period: budget.period,
        start_date: budget.start_date,
        end_date: budget.end_date
      }, {
        onConflict: 'profile_id,category_id,period'
      })
      .select('*, categories(*)')
      .single()

    if (error) throw error

    return {
      id: data.id,
      profile_id: data.profile_id,
      category_id: data.category_id,
      category: data.categories,
      limit_amount: Number(data.limit_amount),
      period: data.period,
      start_date: data.start_date,
      end_date: data.end_date,
      created_at: data.created_at
    }
  },

  deleteBudget: async (userId: string, id: string): Promise<void> => {
    if (!isSupabaseConfigured || !supabase) {
      return mockDb.deleteBudget(userId, id)
    }

    const { error } = await supabase
      .from('budgets')
      .delete()
      .eq('id', id)
      .eq('profile_id', userId)

    if (error) throw error
  },

  // --- SETTINGS ---
  getSettings: async (userId: string): Promise<Settings> => {
    if (!isSupabaseConfigured || !supabase) {
      return mockDb.getSettings(userId)
    }

    const { data, error } = await supabase
      .from('settings')
      .select('*')
      .eq('profile_id', userId)
      .single()

    if (error) throw error
    return data as Settings
  },

  updateSettings: async (userId: string, updates: Partial<Settings>): Promise<Settings> => {
    if (!isSupabaseConfigured || !supabase) {
      return mockDb.updateSettings(userId, updates)
    }

    const { data, error } = await supabase
      .from('settings')
      .update(updates)
      .eq('profile_id', userId)
      .select('*')
      .single()

    if (error) throw error
    return data as Settings
  },

  // --- NOTIFICATIONS ---
  getNotifications: async (userId: string): Promise<Notification[]> => {
    if (!isSupabaseConfigured || !supabase) {
      return mockDb.getNotifications(userId)
    }

    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('profile_id', userId)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data as Notification[]
  },

  addNotification: async (userId: string, message: string, type: Notification['type']): Promise<Notification> => {
    if (!isSupabaseConfigured || !supabase) {
      return mockDb.addNotification(userId, message, type)
    }

    const { data, error } = await supabase
      .from('notifications')
      .insert([{ profile_id: userId, message, type }])
      .select('*')
      .single()

    if (error) throw error
    return data as Notification
  },

  markNotificationsRead: async (userId: string): Promise<void> => {
    if (!isSupabaseConfigured || !supabase) {
      return mockDb.markNotificationsRead(userId)
    }

    const { error } = await supabase
      .from('notifications')
      .update({ read: true })
      .eq('profile_id', userId)

    if (error) throw error
  },

  clearNotifications: async (userId: string): Promise<void> => {
    if (!isSupabaseConfigured || !supabase) {
      return mockDb.clearNotifications(userId)
    }

    const { error } = await supabase
      .from('notifications')
      .delete()
      .eq('profile_id', userId)

    if (error) throw error
  },

  // --- BUDGET ALERTING TRIGGERS (REAL SUPABASE BACKEND) ---
  checkBudgetAlertsSupabase: async (userId: string, categoryId: string): Promise<void> => {
    if (!supabase) return

    // 1. Fetch budgets for user/category
    const { data: budgets, error: bError } = await supabase
      .from('budgets')
      .select('*, categories(*)')
      .eq('profile_id', userId)
      .eq('category_id', categoryId)

    if (bError || !budgets || budgets.length === 0) return
    const budget = budgets[0]
    const limit = Number(budget.limit_amount)

    // 2. Calculate current month spent
    const currentMonthStart = new Date()
    currentMonthStart.setDate(1)
    const startStr = currentMonthStart.toISOString().substring(0, 10)

    const { data: expenses, error: eError } = await supabase
      .from('expenses')
      .select('amount')
      .eq('profile_id', userId)
      .eq('category_id', categoryId)
      .gte('date', startStr)

    if (eError || !expenses) return
    const spent = expenses.reduce((sum, e) => sum + Number(e.amount), 0)
    const percent = (spent / limit) * 100
    const catName = budget.categories?.name || 'Category'

    if (spent >= limit) {
      await db.addNotification(
        userId,
        `Danger! You have exceeded your ${catName} budget. Limit: $${limit.toFixed(2)}, Spent: $${spent.toFixed(2)}`,
        'budget_alert'
      )
    } else if (percent >= 80) {
      await db.addNotification(
        userId,
        `Warning: Your ${catName} budget is at ${percent.toFixed(1)}% of its limit. Spent: $${spent.toFixed(2)}`,
        'budget_alert'
      )
    }
  }
}
