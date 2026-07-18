// Mock Database & Local Storage Seeder for offline mode
import { Category, Transaction, Budget, Settings, Notification } from '../types'

// Default categories (matching schema.sql)
const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat-inc-1', profile_id: null, name: 'Salary', type: 'income', icon: 'Briefcase', color: '#10B981', created_at: new Date().toISOString() },
  { id: 'cat-inc-2', profile_id: null, name: 'Freelance', type: 'income', icon: 'Laptop', color: '#3B82F6', created_at: new Date().toISOString() },
  { id: 'cat-inc-3', profile_id: null, name: 'Investments', type: 'income', icon: 'TrendingUp', color: '#8B5CF6', created_at: new Date().toISOString() },
  { id: 'cat-inc-4', profile_id: null, name: 'Other Income', type: 'income', icon: 'DollarSign', color: '#EC4899', created_at: new Date().toISOString() },

  { id: 'cat-exp-1', profile_id: null, name: 'Housing & Rent', type: 'expense', icon: 'Home', color: '#EF4444', created_at: new Date().toISOString() },
  { id: 'cat-exp-2', profile_id: null, name: 'Groceries', type: 'expense', icon: 'ShoppingBag', color: '#F59E0B', created_at: new Date().toISOString() },
  { id: 'cat-exp-3', profile_id: null, name: 'Dining Out', type: 'expense', icon: 'Utensils', color: '#F97316', created_at: new Date().toISOString() },
  { id: 'cat-exp-4', profile_id: null, name: 'Utilities', type: 'expense', icon: 'Zap', color: '#06B6D4', created_at: new Date().toISOString() },
  { id: 'cat-exp-5', profile_id: null, name: 'Transportation', type: 'expense', icon: 'Car', color: '#14B8A6', created_at: new Date().toISOString() },
  { id: 'cat-exp-6', profile_id: null, name: 'Entertainment', type: 'expense', icon: 'Film', color: '#EC4899', created_at: new Date().toISOString() },
  { id: 'cat-exp-7', profile_id: null, name: 'Shopping', type: 'expense', icon: 'Gift', color: '#6366F1', created_at: new Date().toISOString() },
  { id: 'cat-exp-8', profile_id: null, name: 'Healthcare', type: 'expense', icon: 'Heart', color: '#10B981', created_at: new Date().toISOString() },
  { id: 'cat-exp-9', profile_id: null, name: 'Education', type: 'expense', icon: 'BookOpen', color: '#8B5CF6', created_at: new Date().toISOString() },
  { id: 'cat-exp-10', profile_id: null, name: 'Travel', type: 'expense', icon: 'Plane', color: '#22C55E', created_at: new Date().toISOString() },
  { id: 'cat-exp-11', profile_id: null, name: 'Other Expense', type: 'expense', icon: 'HelpCircle', color: '#64748B', created_at: new Date().toISOString() },
]

// Default transactions (placed in July 2026, aligning with system local date 2026-07-18)
const DEFAULT_TRANSACTIONS = (userId: string): Transaction[] => [
  {
    id: 't-1',
    profile_id: userId,
    category_id: 'cat-inc-1',
    amount: 5200.0,
    description: 'Monthly Corporate Salary',
    date: '2026-07-01',
    recurring: true,
    recurrence_period: 'monthly',
    type: 'income',
    created_at: new Date('2026-07-01').toISOString()
  },
  {
    id: 't-2',
    profile_id: userId,
    category_id: 'cat-exp-1',
    amount: 1400.0,
    description: 'Apartment Rent payment',
    date: '2026-07-01',
    recurring: true,
    recurrence_period: 'monthly',
    type: 'expense',
    created_at: new Date('2026-07-01').toISOString()
  },
  {
    id: 't-3',
    profile_id: userId,
    category_id: 'cat-exp-2',
    amount: 185.5,
    description: 'Whole Foods Grocery Run',
    date: '2026-07-03',
    recurring: false,
    recurrence_period: null,
    type: 'expense',
    created_at: new Date('2026-07-03').toISOString()
  },
  {
    id: 't-4',
    profile_id: userId,
    category_id: 'cat-exp-3',
    amount: 72.3,
    description: 'Sushi Dinner with friends',
    date: '2026-07-05',
    recurring: false,
    recurrence_period: null,
    type: 'expense',
    created_at: new Date('2026-07-05').toISOString()
  },
  {
    id: 't-5',
    profile_id: userId,
    category_id: 'cat-inc-2',
    amount: 850.0,
    description: 'UI Design Freelance Project',
    date: '2026-07-07',
    recurring: false,
    recurrence_period: null,
    type: 'income',
    created_at: new Date('2026-07-07').toISOString()
  },
  {
    id: 't-6',
    profile_id: userId,
    category_id: 'cat-exp-4',
    amount: 98.4,
    description: 'Electric & Gas Utility Bill',
    date: '2026-07-08',
    recurring: true,
    recurrence_period: 'monthly',
    type: 'expense',
    created_at: new Date('2026-07-08').toISOString()
  },
  {
    id: 't-7',
    profile_id: userId,
    category_id: 'cat-exp-7',
    amount: 220.0,
    description: 'Nike Running Shoes & Gym Gear',
    date: '2026-07-10',
    recurring: false,
    recurrence_period: null,
    type: 'expense',
    created_at: new Date('2026-07-10').toISOString()
  },
  {
    id: 't-8',
    profile_id: userId,
    category_id: 'cat-inc-3',
    amount: 310.0,
    description: 'Quarterly Stock Dividend Pay',
    date: '2026-07-12',
    recurring: false,
    recurrence_period: null,
    type: 'income',
    created_at: new Date('2026-07-12').toISOString()
  },
  {
    id: 't-9',
    profile_id: userId,
    category_id: 'cat-exp-2',
    amount: 145.2,
    description: 'Weekly Groceries Trader Joes',
    date: '2026-07-14',
    recurring: false,
    recurrence_period: null,
    type: 'expense',
    created_at: new Date('2026-07-14').toISOString()
  },
  {
    id: 't-10',
    profile_id: userId,
    category_id: 'cat-exp-3',
    amount: 88.0,
    description: 'Cocktails and Appetizers Club',
    date: '2026-07-16',
    recurring: false,
    recurrence_period: null,
    type: 'expense',
    created_at: new Date('2026-07-16').toISOString()
  },
  {
    id: 't-11',
    profile_id: userId,
    category_id: 'cat-exp-5',
    amount: 45.0,
    description: 'Gas station refill',
    date: '2026-07-17',
    recurring: false,
    recurrence_period: null,
    type: 'expense',
    created_at: new Date('2026-07-17').toISOString()
  }
]

// Default Budgets
const DEFAULT_BUDGETS = (userId: string): Budget[] => [
  {
    id: 'b-1',
    profile_id: userId,
    category_id: 'cat-exp-2', // Groceries
    limit_amount: 450.0,
    period: 'monthly',
    start_date: '2026-07-01',
    end_date: null,
    created_at: new Date().toISOString()
  },
  {
    id: 'b-2',
    profile_id: userId,
    category_id: 'cat-exp-3', // Dining Out
    limit_amount: 250.0,
    period: 'monthly',
    start_date: '2026-07-01',
    end_date: null,
    created_at: new Date().toISOString()
  },
  {
    id: 'b-3',
    profile_id: userId,
    category_id: 'cat-exp-7', // Shopping
    limit_amount: 300.0,
    period: 'monthly',
    start_date: '2026-07-01',
    end_date: null,
    created_at: new Date().toISOString()
  },
  {
    id: 'b-4',
    profile_id: userId,
    category_id: 'cat-exp-4', // Utilities
    limit_amount: 150.0,
    period: 'monthly',
    start_date: '2026-07-01',
    end_date: null,
    created_at: new Date().toISOString()
  }
]

// Helper to initialize local storage
export const initializeMockDatabase = (userId: string) => {
  const categoriesKey = `mock_categories_${userId}`
  const transactionsKey = `mock_transactions_${userId}`
  const budgetsKey = `mock_budgets_${userId}`
  const settingsKey = `mock_settings_${userId}`
  const notificationsKey = `mock_notifications_${userId}`

  if (!localStorage.getItem(categoriesKey)) {
    localStorage.setItem(categoriesKey, JSON.stringify(DEFAULT_CATEGORIES))
  }
  if (!localStorage.getItem(transactionsKey)) {
    localStorage.setItem(transactionsKey, JSON.stringify(DEFAULT_TRANSACTIONS(userId)))
  }
  if (!localStorage.getItem(budgetsKey)) {
    localStorage.setItem(budgetsKey, JSON.stringify(DEFAULT_BUDGETS(userId)))
  }
  if (!localStorage.getItem(settingsKey)) {
    const defaultSettings: Settings = {
      profile_id: userId,
      currency: 'INR',
      theme: 'dark',
      monthly_start_day: 1,
      updated_at: new Date().toISOString()
    }
    localStorage.setItem(settingsKey, JSON.stringify(defaultSettings))
  } else {
    // Migration: automatically force existing 'USD' settings to 'INR'
    try {
      const existingSettings = localStorage.getItem(settingsKey)
      if (existingSettings) {
        const parsed = JSON.parse(existingSettings)
        if (parsed.currency === 'USD') {
          parsed.currency = 'INR'
          localStorage.setItem(settingsKey, JSON.stringify(parsed))
        }
      }
    } catch (err) {
      console.error('Failed to migrate default settings:', err)
    }
  }
  if (!localStorage.getItem(notificationsKey)) {
    const initialNotifications: Notification[] = [
      {
        id: 'n-1',
        profile_id: userId,
        message: 'Welcome to your AI Personal Finance Tracker! Configure budgets to receive alerts.',
        read: false,
        type: 'general',
        created_at: new Date().toISOString()
      },
      {
        id: 'n-2',
        profile_id: userId,
        message: 'Alert: Your Groceries budget is at 73.4% of its monthly limit.',
        read: false,
        type: 'budget_alert',
        created_at: new Date().toISOString()
      }
    ]
    localStorage.setItem(notificationsKey, JSON.stringify(initialNotifications))
  }
}

// Fetchers and Mutators for Local Storage Mock Mode
export const mockDb = {
  getCategories: (userId: string): Category[] => {
    initializeMockDatabase(userId)
    return JSON.parse(localStorage.getItem(`mock_categories_${userId}`) || '[]')
  },
  
  addCategory: (userId: string, category: Omit<Category, 'id' | 'created_at'>): Category => {
    const categories = mockDb.getCategories(userId)
    const newCategory: Category = {
      ...category,
      id: `cat-custom-${Date.now()}`,
      created_at: new Date().toISOString()
    }
    categories.push(newCategory)
    localStorage.setItem(`mock_categories_${userId}`, JSON.stringify(categories))
    return newCategory
  },

  getTransactions: (userId: string): Transaction[] => {
    initializeMockDatabase(userId)
    const transactions: Transaction[] = JSON.parse(localStorage.getItem(`mock_transactions_${userId}`) || '[]')
    const categories = mockDb.getCategories(userId)
    
    // Resolve category joins
    return transactions.map(t => ({
      ...t,
      category: categories.find(c => c.id === t.category_id)
    }))
  },

  addTransaction: (userId: string, transaction: Omit<Transaction, 'id' | 'created_at' | 'profile_id'>): Transaction => {
    const transactions = JSON.parse(localStorage.getItem(`mock_transactions_${userId}`) || '[]')
    const newTransaction: Transaction = {
      ...transaction,
      id: `t-${Date.now()}`,
      profile_id: userId,
      created_at: new Date().toISOString()
    }
    transactions.unshift(newTransaction) // Add to top
    localStorage.setItem(`mock_transactions_${userId}`, JSON.stringify(transactions))
    
    // Check budget alert conditions on addition
    mockDb.checkBudgetAlerts(userId, transaction.category_id, transaction.type)
    
    const categories = mockDb.getCategories(userId)
    return {
      ...newTransaction,
      category: categories.find(c => c.id === transaction.category_id)
    }
  },

  updateTransaction: (userId: string, id: string, updates: Partial<Transaction>): Transaction => {
    const transactions = JSON.parse(localStorage.getItem(`mock_transactions_${userId}`) || '[]')
    const index = transactions.findIndex((t: any) => t.id === id)
    if (index === -1) throw new Error('Transaction not found')
    
    transactions[index] = { ...transactions[index], ...updates }
    localStorage.setItem(`mock_transactions_${userId}`, JSON.stringify(transactions))
    
    // Recalculate/check budgets
    mockDb.checkBudgetAlerts(userId, transactions[index].category_id, transactions[index].type)
    
    const categories = mockDb.getCategories(userId)
    return {
      ...transactions[index],
      category: categories.find(c => c.id === transactions[index].category_id)
    }
  },

  deleteTransaction: (userId: string, id: string): void => {
    const transactions = JSON.parse(localStorage.getItem(`mock_transactions_${userId}`) || '[]')
    const filtered = transactions.filter((t: any) => t.id !== id)
    localStorage.setItem(`mock_transactions_${userId}`, JSON.stringify(filtered))
  },

  getBudgets: (userId: string): Budget[] => {
    initializeMockDatabase(userId)
    const budgets: Budget[] = JSON.parse(localStorage.getItem(`mock_budgets_${userId}`) || '[]')
    const categories = mockDb.getCategories(userId)
    const transactions = mockDb.getTransactions(userId)

    // Calculate dynamic spent amount for each budget based on transaction filters
    return budgets.map(b => {
      const category = categories.find(c => c.id === b.category_id)
      
      // Filter expenses of the current month and category
      const currentMonth = new Date().toISOString().substring(0, 7) // YYYY-MM
      const spent = transactions
        .filter(t => t.type === 'expense' && t.category_id === b.category_id && t.date.startsWith(currentMonth))
        .reduce((sum, t) => sum + Number(t.amount), 0)

      return {
        ...b,
        category,
        spent
      }
    })
  },

  addBudget: (userId: string, budget: Omit<Budget, 'id' | 'created_at' | 'profile_id'>): Budget => {
    const budgets = JSON.parse(localStorage.getItem(`mock_budgets_${userId}`) || '[]')
    const newBudget: Budget = {
      ...budget,
      id: `b-${Date.now()}`,
      profile_id: userId,
      created_at: new Date().toISOString()
    }
    
    // Check duplicate
    const index = budgets.findIndex((b: any) => b.category_id === budget.category_id && b.period === budget.period)
    if (index !== -1) {
      budgets[index] = newBudget // Overwrite
    } else {
      budgets.push(newBudget)
    }
    
    localStorage.setItem(`mock_budgets_${userId}`, JSON.stringify(budgets))
    
    const categories = mockDb.getCategories(userId)
    return {
      ...newBudget,
      category: categories.find(c => c.id === budget.category_id)
    }
  },

  deleteBudget: (userId: string, id: string): void => {
    const budgets = JSON.parse(localStorage.getItem(`mock_budgets_${userId}`) || '[]')
    const filtered = budgets.filter((b: any) => b.id !== id)
    localStorage.setItem(`mock_budgets_${userId}`, JSON.stringify(filtered))
  },

  getSettings: (userId: string): Settings => {
    initializeMockDatabase(userId)
    return JSON.parse(localStorage.getItem(`mock_settings_${userId}`) || '{}')
  },

  updateSettings: (userId: string, updates: Partial<Settings>): Settings => {
    const current = mockDb.getSettings(userId)
    const updated = { ...current, ...updates, updated_at: new Date().toISOString() }
    localStorage.setItem(`mock_settings_${userId}`, JSON.stringify(updated))
    return updated
  },

  getNotifications: (userId: string): Notification[] => {
    initializeMockDatabase(userId)
    return JSON.parse(localStorage.getItem(`mock_notifications_${userId}`) || '[]')
  },

  addNotification: (userId: string, message: string, type: Notification['type']): Notification => {
    const notifications = mockDb.getNotifications(userId)
    const newNotif: Notification = {
      id: `n-${Date.now()}`,
      profile_id: userId,
      message,
      read: false,
      type,
      created_at: new Date().toISOString()
    }
    notifications.unshift(newNotif)
    localStorage.setItem(`mock_notifications_${userId}`, JSON.stringify(notifications))
    return newNotif
  },

  markNotificationsRead: (userId: string): void => {
    const notifications = mockDb.getNotifications(userId)
    const updated = notifications.map(n => ({ ...n, read: true }))
    localStorage.setItem(`mock_notifications_${userId}`, JSON.stringify(updated))
  },

  clearNotifications: (userId: string): void => {
    localStorage.setItem(`mock_notifications_${userId}`, JSON.stringify([]))
  },

  // Helper trigger to see if an expense addition pushes a category budget above 80% or 100%
  checkBudgetAlerts: (userId: string, categoryId: string | null, type: 'income' | 'expense') => {
    if (type !== 'expense' || !categoryId) return

    const budgets = mockDb.getBudgets(userId)
    const budget = budgets.find(b => b.category_id === categoryId)
    if (!budget) return

    const limit = Number(budget.limit_amount)
    const spent = Number(budget.spent || 0)
    const percent = (spent / limit) * 100

    const catName = budget.category?.name || 'Category'

    if (spent >= limit) {
      mockDb.addNotification(
        userId,
        `Danger! You have exceeded your ${catName} budget. Limit: ${budget.limit_amount}, Spent: ${spent.toFixed(2)}`,
        'budget_alert'
      )
    } else if (percent >= 80) {
      mockDb.addNotification(
        userId,
        `Warning: Your ${catName} budget is at ${percent.toFixed(1)}% of its limit. Spent: ${spent.toFixed(2)}`,
        'budget_alert'
      )
    }
  }
}
