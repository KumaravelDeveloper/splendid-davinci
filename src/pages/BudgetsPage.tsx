import React, { useState } from 'react'
import { useAuthStore } from '../store/authStore'
import { useBudgets, useCategories, useFinanceMutations, useSettings } from '../hooks/useFinance'
import { CategoryIcon } from './DashboardPage'
import { formatCurrency, getCurrencySymbol } from '../utils/currency'
import {
  Plus,
  Trash2,
  X,
  Wallet,
  AlertTriangle,
  CheckCircle2,
  Sliders,
  DollarSign
} from 'lucide-react'

export const BudgetsPage: React.FC = () => {
  const { user } = useAuthStore()
  const { data: budgets = [], isLoading: budgetsLoading } = useBudgets(user?.id)
  const { data: categories = [] } = useCategories(user?.id)
  const { data: settings } = useSettings(user?.id)
  const { addBudget, deleteBudget } = useFinanceMutations(user?.id)

  const currencySymbol = getCurrencySymbol(settings?.currency)
  const expenseCategories = categories.filter(c => c.type === 'expense')

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [categoryId, setCategoryId] = useState('')
  const [limitAmount, setLimitAmount] = useState('')
  const [period, setPeriod] = useState<'monthly' | 'yearly'>('monthly')
  
  const [submitting, setSubmitting] = useState(false)

  const handleOpenModal = () => {
    setCategoryId(expenseCategories[0]?.id || '')
    setLimitAmount('')
    setPeriod('monthly')
    setIsModalOpen(true)
  }

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!limitAmount || Number(limitAmount) <= 0 || !categoryId) return

    setSubmitting(true)
    try {
      const payload = {
        category_id: categoryId,
        limit_amount: Number(limitAmount),
        period,
        start_date: new Date().toISOString().substring(0, 10),
        end_date: null
      }
      await addBudget(payload)
      setIsModalOpen(false)
    } catch (err) {
      console.error(err)
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this budget limit?')) {
      try {
        await deleteBudget(id)
      } catch (err) {
        console.error(err)
      }
    }
  }

  const fmt = (num: number) => {
    return formatCurrency(num, settings?.currency)
  }

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200/50 dark:border-slate-800/40 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Budgets & Limits</h1>
          <p className="text-xs text-slate-450">Set up strict monthly category caps to regulate expenditures.</p>
        </div>
        <button
          onClick={handleOpenModal}
          className="px-5 py-3 rounded-xl bg-primary hover:opacity-95 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-primary/20 w-full sm:w-auto justify-center transition-transform hover:scale-[1.01]"
        >
          <Plus className="h-4.5 w-4.5" /> Define Limit
        </button>
      </div>

      {/* OVERVIEW PANEL */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-6 rounded-2xl flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
            <Wallet className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Total Budgets Set</p>
            <h3 className="text-xl font-extrabold mt-0.5">{budgets.length} Categories</h3>
          </div>
        </div>

        <div className="glass-card p-6 rounded-2xl flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Near Limit (80%+)</p>
            <h3 className="text-xl font-extrabold mt-0.5">
              {budgets.filter(b => {
                const spent = b.spent || 0
                const limit = b.limit_amount
                return spent >= limit * 0.8 && spent <= limit
              }).length} Categories
            </h3>
          </div>
        </div>

        <div className="glass-card p-6 rounded-2xl flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-rose-500/10 text-rose-500 flex items-center justify-center">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Exceeded Limits</p>
            <h3 className="text-xl font-extrabold mt-0.5">
              {budgets.filter(b => (b.spent || 0) > b.limit_amount).length} Categories
            </h3>
          </div>
        </div>
      </div>

      {/* GRID DISPLAY */}
      {budgetsLoading ? (
        <div className="text-center py-20 text-xs text-slate-400">Loading budgets dashboard...</div>
      ) : budgets.length === 0 ? (
        <div className="glass-card p-12 text-center rounded-3xl">
          <Wallet className="h-12 w-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold">No active budget allocations</h3>
          <p className="text-xs text-slate-450 mt-1 max-w-sm mx-auto">
            Set limits on variables like Shopping, Dining Out, or Entertainment to receive real-time dashboard safety warnings.
          </p>
          <button
            onClick={handleOpenModal}
            className="mt-6 px-5 py-3 rounded-xl bg-primary text-white text-xs font-bold transition-all hover:scale-[1.01]"
          >
            Create Budget Limit
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {budgets.map(b => {
            const limit = Number(b.limit_amount)
            const spent = Number(b.spent || 0)
            const percent = Math.min((spent / limit) * 100, 100)
            const remaining = Math.max(limit - spent, 0)
            const isOver = spent > limit
            const isWarning = spent >= limit * 0.8 && spent <= limit

            return (
              <div key={b.id} className={`glass-card p-6 rounded-3xl border transition-all hover:scale-[1.01] flex flex-col justify-between h-[230px] ${
                isOver 
                  ? 'border-rose-500/20 shadow-lg shadow-rose-500/5' 
                  : isWarning 
                  ? 'border-amber-500/20 shadow-lg shadow-amber-500/5' 
                  : 'border-slate-200 dark:border-slate-800'
              }`}>
                {/* Upper section */}
                <div className="space-y-3.5">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <span className="h-10 w-10 rounded-xl text-white flex items-center justify-center" style={{ backgroundColor: b.category?.color || '#3b82f6' }}>
                        <CategoryIcon name={b.category?.icon || 'HelpCircle'} className="h-5 w-5" />
                      </span>
                      <div>
                        <h3 className="font-extrabold text-sm">{b.category?.name || 'Category'}</h3>
                        <p className="text-[9px] text-slate-400 uppercase tracking-wider font-bold">{b.period} cycle</p>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => handleDelete(b.id)}
                      className="p-2 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-rose-550/10 transition-colors"
                      title="Delete Budget"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Limit vs Spent values */}
                  <div className="flex justify-between items-baseline">
                    <div>
                      <p className="text-[9px] text-slate-400 uppercase tracking-wider font-bold">Spent</p>
                      <h4 className={`text-xl font-black ${isOver ? 'text-rose-500' : isWarning ? 'text-amber-500' : 'text-slate-800 dark:text-slate-200'}`}>
                        {fmt(spent)}
                      </h4>
                    </div>
                    <div className="text-right">
                      <p className="text-[9px] text-slate-400 uppercase tracking-wider font-bold">Limit</p>
                      <h4 className="text-sm font-extrabold text-slate-450">{fmt(limit)}</h4>
                    </div>
                  </div>
                </div>

                {/* Progress bar and warnings */}
                <div className="space-y-2 mt-4">
                  <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800/80 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isOver
                          ? 'bg-rose-500 animate-pulse'
                          : isWarning
                          ? 'bg-amber-500'
                          : 'bg-emerald-500'
                      }`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                  
                  <div className="flex justify-between items-center text-[10px] font-bold">
                    <span className="text-slate-400">{percent.toFixed(0)}% consumed</span>
                    {isOver ? (
                      <span className="text-rose-500 uppercase tracking-wide">Exceeded by {fmt(spent - limit)}</span>
                    ) : (
                      <span className="text-emerald-500 uppercase tracking-wide">{fmt(remaining)} left</span>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* DEFINE LIMIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="p-6 border-b border-slate-150 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/30">
              <h3 className="font-extrabold text-base flex items-center gap-2">
                <Sliders className="h-5 w-5 text-primary" />
                Define Budget Limit
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
              <div>
                <label className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1.5">Select Category</label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full px-3 py-3 bg-slate-100/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-slate-900 dark:text-slate-100"
                  required
                >
                  {expenseCategories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1.5">Limit Amount ({currencySymbol})</label>
                <input
                  type="number"
                  placeholder="e.g. 500.00"
                  value={limitAmount}
                  onChange={(e) => setLimitAmount(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-100/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-slate-900 dark:text-slate-100"
                  required
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1.5">Budget Interval</label>
                <select
                  value={period}
                  onChange={(e: any) => setPeriod(e.target.value)}
                  className="w-full px-3 py-3 bg-slate-100/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-slate-900 dark:text-slate-100"
                >
                  <option value="monthly">Monthly</option>
                  <option value="yearly">Yearly</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-xl font-bold bg-primary hover:opacity-95 text-white flex items-center justify-center gap-1.5 text-sm shadow-lg shadow-primary/20 disabled:opacity-60 transition-transform hover:scale-[1.01] mt-6"
              >
                {submitting ? (
                  <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  'Add Category Budget'
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
