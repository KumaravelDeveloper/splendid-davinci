// Core TypeScript Types for Personal Finance Tracker

export interface Profile {
  id: string
  email: string
  display_name: string | null
  avatar_url: string | null
  created_at: string
  updated_at: string
}

export interface Settings {
  profile_id: string
  currency: string // e.g., 'USD', 'EUR', 'INR'
  theme: 'light' | 'dark' | 'system'
  monthly_start_day: number // default 1
  updated_at: string
}

export interface Category {
  id: string
  profile_id: string | null // null for default global categories
  name: string
  type: 'income' | 'expense'
  icon: string // Lucide icon key
  color: string // Hex color string
  created_at: string
}

export interface Transaction {
  id: string
  profile_id: string
  category_id: string | null
  category?: Category // Joined object
  amount: number
  description: string
  date: string // YYYY-MM-DD
  recurring: boolean
  recurrence_period: 'weekly' | 'monthly' | 'yearly' | null
  type: 'income' | 'expense'
  created_at: string
}

export interface Budget {
  id: string
  profile_id: string
  category_id: string | null // null for total overall budget
  category?: Category // Joined object
  limit_amount: number
  period: 'monthly' | 'yearly'
  start_date: string // YYYY-MM-DD
  end_date: string | null // YYYY-MM-DD
  created_at: string
  // Calculated locally
  spent?: number
}

export interface Notification {
  id: string
  profile_id: string
  message: string
  read: boolean
  type: 'general' | 'budget_alert' | 'ai_suggestion'
  created_at: string
}

export interface AIHistory {
  id: string
  profile_id: string
  prompt: string
  response: string
  created_at: string
}

// AI structured output for financial analysis
export interface AIFinancialInsights {
  spendingSummary: string
  savingsSuggestions: string[]
  overspendingAlerts: string[]
  smartBudgetGuidelines: string[]
  timestamp: string
}
