import React, { useState } from 'react'
import { useAuthStore } from '../store/authStore'
import { useTransactions, useCategories, useFinanceMutations, useSettings } from '../hooks/useFinance'
import { CategoryIcon } from './DashboardPage'
import { formatCurrency, getCurrencySymbol } from '../utils/currency'
import {
  Plus,
  Search,
  Filter,
  Trash2,
  Edit2,
  Calendar,
  X,
  RefreshCw,
  TrendingUp,
  ArrowUpDown
} from 'lucide-react'

export const IncomePage: React.FC = () => {
  const { user } = useAuthStore()
  const { data: transactions = [], isLoading: loadingTrans } = useTransactions(user?.id)
  const { data: categories = [] } = useCategories(user?.id)
  const { data: settings } = useSettings(user?.id)
  const { addTransaction, updateTransaction, deleteTransaction } = useFinanceMutations(user?.id)

  const currencySymbol = getCurrencySymbol(settings?.currency)
  const incomeCategories = categories.filter(c => c.type === 'income')
  const incomes = transactions.filter(t => t.type === 'income')

  // Search & Filter state
  const [search, setSearch] = useState('')
  const [selectedCat, setSelectedCat] = useState('all')
  const [sortField, setSortField] = useState<'date' | 'amount'>('date')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)

  // Form states
  const [amount, setAmount] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [description, setDescription] = useState('')
  const [date, setDate] = useState(new Date().toISOString().substring(0, 10))
  const [recurring, setRecurring] = useState(false)
  const [recurrencePeriod, setRecurrencePeriod] = useState<'weekly' | 'monthly' | 'yearly'>('monthly')

  // Loading state for operations
  const [submitting, setSubmitting] = useState(false)

  const handleOpenAddModal = () => {
    setEditingId(null)
    setAmount('')
    setCategoryId(incomeCategories[0]?.id || '')
    setDescription('')
    setDate(new Date().toISOString().substring(0, 10))
    setRecurring(false)
    setRecurrencePeriod('monthly')
    setIsModalOpen(true)
  }

  const handleOpenEditModal = (t: any) => {
    setEditingId(t.id)
    setAmount(t.amount.toString())
    setCategoryId(t.category_id || '')
    setDescription(t.description)
    setDate(t.date)
    setRecurring(t.recurring)
    setRecurrencePeriod(t.recurrence_period || 'monthly')
    setIsModalOpen(true)
  }

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!amount || Number(amount) <= 0 || !categoryId) return

    setSubmitting(true)
    try {
      const payload = {
        category_id: categoryId,
        amount: Number(amount),
        description: description.trim(),
        date,
        recurring,
        recurrence_period: recurring ? recurrencePeriod : null,
        type: 'income' as const
      }

      if (editingId) {
        await updateTransaction({ id: editingId, type: 'income', updates: payload })
      } else {
        await addTransaction(payload)
      }
      setIsModalOpen(false)
    } catch (err) {
      console.error(err)
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this income record?')) {
      try {
        await deleteTransaction({ id, type: 'income' })
      } catch (err) {
        console.error(err)
      }
    }
  }

  const handleSort = (field: 'date' | 'amount') => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortOrder('desc')
    }
  }

  // Filter & Sort logic
  const filteredIncomes = incomes
    .filter(t => {
      const matchSearch = (t.description || '').toLowerCase().includes(search.toLowerCase())
      const matchCat = selectedCat === 'all' || t.category_id === selectedCat
      return matchSearch && matchCat
    })
    .sort((a, b) => {
      let multiplier = sortOrder === 'asc' ? 1 : -1
      if (sortField === 'date') {
        return a.date.localeCompare(b.date) * multiplier
      } else {
        return (Number(a.amount) - Number(b.amount)) * multiplier
      }
    })

  const totalFilteredIncome = filteredIncomes.reduce((sum, t) => sum + Number(t.amount), 0)

  return (
    <div className="space-y-6">
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200/50 dark:border-slate-800/40 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Income Streams</h1>
          <p className="text-xs text-slate-450">Track, monitor, and configure salary and freelance cash inflows.</p>
        </div>
        <button
          onClick={handleOpenAddModal}
          className="px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-emerald-500/20 w-full sm:w-auto justify-center transition-transform hover:scale-[1.01]"
        >
          <Plus className="h-4.5 w-4.5" /> Record Income
        </button>
      </div>

      {/* FILTER PANEL */}
      <div className="glass-card p-5 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-450" />
          <input
            type="text"
            placeholder="Search description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-slate-100/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-slate-900 dark:text-slate-100"
          />
        </div>

        {/* Category filter + metrics */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full md:w-auto">
          <div className="relative flex-1 sm:flex-initial">
            <Filter className="absolute left-3 top-3.5 h-4 w-4 text-slate-400 pointer-events-none" />
            <select
              value={selectedCat}
              onChange={(e) => setSelectedCat(e.target.value)}
              className="w-full pl-9 pr-8 py-3 bg-slate-100/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-slate-900 dark:text-slate-100 appearance-none font-bold"
            >
              <option value="all">All Categories</option>
              {incomeCategories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="px-5 py-3 rounded-xl bg-emerald-500/5 dark:bg-emerald-500/5 border border-emerald-500/25 flex items-center justify-between gap-6">
            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-wider">Filtered Total</span>
            <span className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
              {formatCurrency(totalFilteredIncome, settings?.currency)}
            </span>
          </div>
        </div>
      </div>

      {/* TABLE DATA LIST */}
      <div className="glass-card rounded-3xl overflow-hidden shadow-xl">
        {loadingTrans ? (
          <div className="text-center py-20 text-xs text-slate-400">Loading income logs...</div>
        ) : filteredIncomes.length === 0 ? (
          <div className="text-center py-20 text-xs text-slate-400 font-medium">
            No income logs matched your active filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100/50 dark:bg-slate-900/60 text-slate-450 border-b border-slate-200 dark:border-slate-800/80">
                  <th className="p-4 font-bold uppercase tracking-wider">Description</th>
                  <th className="p-4 font-bold uppercase tracking-wider">Category</th>
                  <th className="p-4 font-bold uppercase tracking-wider cursor-pointer select-none hover:text-slate-800 dark:hover:text-slate-200" onClick={() => handleSort('date')}>
                    <span className="flex items-center gap-1">Date <ArrowUpDown className="h-3 w-3" /></span>
                  </th>
                  <th className="p-4 font-bold uppercase tracking-wider">Recurrence</th>
                  <th className="p-4 font-bold uppercase tracking-wider cursor-pointer select-none text-right hover:text-slate-800 dark:hover:text-slate-200" onClick={() => handleSort('amount')}>
                    <span className="flex items-center gap-1 justify-end">Amount <ArrowUpDown className="h-3 w-3" /></span>
                  </th>
                  <th className="p-4 text-center font-bold uppercase tracking-wider w-24">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
                {filteredIncomes.map(t => (
                  <tr key={t.id} className="hover:bg-slate-100/20 dark:hover:bg-slate-850/10 transition-colors">
                    <td className="p-4 font-semibold text-slate-800 dark:text-slate-200">{t.description || 'Corporate Salary'}</td>
                    <td className="p-4">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold text-white" style={{ backgroundColor: t.category?.color || '#10b981' }}>
                        <CategoryIcon name={t.category?.icon || 'Briefcase'} className="h-3.5 w-3.5" />
                        {t.category?.name || 'Income'}
                      </span>
                    </td>
                    <td className="p-4 text-slate-400 font-medium">
                      {new Date(t.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                    </td>
                    <td className="p-4 text-slate-400 font-semibold">
                      {t.recurring ? (
                        <span className="inline-flex items-center gap-1 text-[10px] text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full uppercase tracking-wider">
                          <RefreshCw className="h-2.5 w-2.5 animate-spin-slow" /> {t.recurrence_period}
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-450 uppercase tracking-wider">One-time</span>
                      )}
                    </td>
                    <td className="p-4 text-right font-extrabold text-emerald-500 text-sm">
                      +{formatCurrency(Number(t.amount), settings?.currency)}
                    </td>
                    <td className="p-4 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => handleOpenEditModal(t)}
                          className="p-1.5 text-slate-400 hover:text-primary hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(t.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CRUD MODAL FORM */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="p-6 border-b border-slate-150 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/30">
              <h3 className="font-extrabold text-base flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-emerald-500" />
                {editingId ? 'Edit Income Log' : 'Add Income Stream'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
              <div>
                <label className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1.5">Amount ({currencySymbol})</label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="3000.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-100/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-slate-900 dark:text-slate-100"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1.5">Category</label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full px-3 py-3 bg-slate-100/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-slate-900 dark:text-slate-100"
                    required
                  >
                    {incomeCategories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1.5">Date</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-100/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-slate-900 dark:text-slate-100"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1.5">Description</label>
                <input
                  type="text"
                  placeholder="e.g. Freelance Web Dev Design"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-100/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-slate-900 dark:text-slate-100"
                  required
                />
              </div>

              {/* Recurring setting */}
              <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Recurring Stream</span>
                  <span className="text-[10px] text-slate-400">Log this income stream periodically</span>
                </div>
                <input
                  type="checkbox"
                  checked={recurring}
                  onChange={(e) => setRecurring(e.target.checked)}
                  className="h-4.5 w-4.5 rounded text-primary focus:ring-primary/20 bg-slate-100 dark:bg-slate-800 border-slate-350"
                />
              </div>

              {recurring && (
                <div className="animate-in fade-in slide-in-from-top-2 duration-150">
                  <label className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1.5">Recurrence Interval</label>
                  <select
                    value={recurrencePeriod}
                    onChange={(e: any) => setRecurrencePeriod(e.target.value)}
                    className="w-full px-3 py-3 bg-slate-100/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-slate-900 dark:text-slate-100"
                  >
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                    <option value="yearly">Yearly</option>
                  </select>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-xl font-bold bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center gap-1.5 text-sm shadow-lg shadow-emerald-500/20 disabled:opacity-60 transition-transform hover:scale-[1.01] mt-6"
              >
                {submitting ? (
                  <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    {editingId ? 'Save Updates' : 'Confirm Inflow'}
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
