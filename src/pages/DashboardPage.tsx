import React from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { useTransactions, useBudgets, useSettings } from '../hooks/useFinance'
import { aiService } from '../services/gemini'
import { useQuery } from '@tanstack/react-query'
import { formatCurrency, convertAmount } from '../utils/currency'
import * as Icons from 'lucide-react'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts'
import {
  TrendingUp,
  TrendingDown,
  Scale,
  Sparkles,
  ArrowRight,
  PlusCircle,
  AlertTriangle,
  FolderMinus,
  CheckCircle
} from 'lucide-react'

// Icon mapper helper
export const CategoryIcon: React.FC<{ name: string; className?: string }> = ({ name, className }) => {
  const IconComponent = (Icons as any)[name] || Icons.HelpCircle
  return <IconComponent className={className} />
}

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate()
  const { user, customAPIKey } = useAuthStore()
  
  const { data: transactions = [], isLoading: transactionsLoading } = useTransactions(user?.id)
  const { data: budgets = [], isLoading: budgetsLoading } = useBudgets(user?.id)
  const { data: settings } = useSettings(user?.id)

  // Fetch AI summary snapshot (we use react-query to cache it so it doesn't refresh constantly)
  const { data: aiSnapshot, isLoading: aiLoading } = useQuery({
    queryKey: ['ai_insights_snapshot', user?.id, transactions.length, budgets.length],
    queryFn: () => aiService.getFinancialAnalysis(transactions, budgets, customAPIKey || undefined),
    enabled: !!user?.id && transactions.length > 0,
    staleTime: 1000 * 60 * 10 // Cache for 10 minutes
  })

  // Date filters for calculations
  const currentMonthStr = new Date().toISOString().substring(0, 7) // YYYY-MM
  const monthTransactions = transactions.filter(t => t.date.startsWith(currentMonthStr))

  // Calculations
  const monthlyIncome = monthTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + Number(t.amount), 0)

  const monthlyExpense = monthTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount), 0)

  const netSavings = monthlyIncome - monthlyExpense

  // Budgets summary
  const totalBudgetLimit = budgets.reduce((sum, b) => sum + Number(b.limit_amount), 0)
  const totalBudgetSpent = budgets.reduce((sum, b) => sum + Number(b.spent || 0), 0)
  const exceededBudgetsCount = budgets.filter(b => Number(b.spent || 0) > Number(b.limit_amount)).length
  const warningBudgetsCount = budgets.filter(b => {
    const spent = Number(b.spent || 0)
    const limit = Number(b.limit_amount)
    return spent >= limit * 0.8 && spent <= limit
  }).length

  // Compile Recharts line data for the current month (cumulative cashflow by day)
  const compileChartData = () => {
    const dayDataMap: Record<string, { income: number; expense: number }> = {}
    const daysInMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate()

    // Initialize days
    for (let i = 1; i <= daysInMonth; i++) {
      const dayStr = `${currentMonthStr}-${String(i).padStart(2, '0')}`
      dayDataMap[dayStr] = { income: 0, expense: 0 }
    }

    // Populate transaction data
    monthTransactions.forEach(t => {
      if (dayDataMap[t.date]) {
        if (t.type === 'income') dayDataMap[t.date].income += Number(t.amount)
        if (t.type === 'expense') dayDataMap[t.date].expense += Number(t.amount)
      }
    })

    // Compute cumulative arrays
    let cumIncome = 0
    let cumExpense = 0
    
    return Object.entries(dayDataMap)
      .map(([date, values]) => {
        cumIncome += values.income
        cumExpense += values.expense
        const dayNum = date.split('-')[2]
        return {
          day: `Jul ${dayNum}`,
          Income: convertAmount(cumIncome, settings?.currency),
          Expenses: convertAmount(cumExpense, settings?.currency),
          Cashflow: convertAmount(cumIncome - cumExpense, settings?.currency)
        }
      })
      // Slice up to current day of month (July 18, 2026 is current local date context, let's show up to 18 or full month)
      .slice(0, 20) // Show details up to current date + padding
  }

  const chartData = compileChartData()

  // Format currency
  const fmt = (num: number) => {
    return formatCurrency(num, settings?.currency)
  }

  const isLoading = transactionsLoading || budgetsLoading

  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          <p className="text-xs text-slate-400 font-medium">Assembling your command center...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* HEADER ACTIONS */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Overview</h1>
          <p className="text-xs text-slate-400">Real-time health status of your accounts.</p>
        </div>
        <div className="flex gap-3 w-full sm:w-auto">
          <Link
            to="/income"
            className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl border border-emerald-500/20 bg-emerald-500/5 hover:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
          >
            <PlusCircle className="h-4 w-4" /> Add Income
          </Link>
          <Link
            to="/expenses"
            className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl border border-rose-500/20 bg-rose-500/5 hover:bg-rose-500/10 text-rose-600 dark:text-rose-400 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
          >
            <PlusCircle className="h-4 w-4" /> Log Expense
          </Link>
        </div>
      </div>

      {/* KPI GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Net Savings */}
        <div className="glass-card p-6 rounded-2xl relative overflow-hidden group hover:scale-[1.01] transition-transform">
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-xl pointer-events-none" />
          <div className="flex justify-between items-start mb-4">
            <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Net Cashflow</span>
            <div className="p-2.5 rounded-xl bg-indigo-500/10 dark:bg-indigo-500/15 text-indigo-500">
              <Scale className="h-5 w-5" />
            </div>
          </div>
          <h3 className="text-2xl font-black tracking-tight">{fmt(netSavings)}</h3>
          <p className="text-[10px] text-slate-400 mt-2 font-medium">
            Accumulated surplus for {new Date().toLocaleString('en-US', { month: 'long' })}
          </p>
        </div>

        {/* Monthly Income */}
        <div className="glass-card p-6 rounded-2xl relative overflow-hidden group hover:scale-[1.01] transition-transform">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-xl pointer-events-none" />
          <div className="flex justify-between items-start mb-4">
            <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Total Income</span>
            <div className="p-2.5 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/15 text-emerald-500">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>
          <h3 className="text-2xl font-black tracking-tight text-emerald-600 dark:text-emerald-400">{fmt(monthlyIncome)}</h3>
          <p className="text-[10px] text-emerald-550 dark:text-emerald-500 mt-2 font-bold flex items-center gap-1">
            <TrendingUp className="h-3 w-3" /> Monthly revenue inflows
          </p>
        </div>

        {/* Monthly Expense */}
        <div className="glass-card p-6 rounded-2xl relative overflow-hidden group hover:scale-[1.01] transition-transform">
          <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/5 rounded-full blur-xl pointer-events-none" />
          <div className="flex justify-between items-start mb-4">
            <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Total Expenses</span>
            <div className="p-2.5 rounded-xl bg-rose-500/10 dark:bg-rose-500/15 text-rose-500">
              <TrendingDown className="h-5 w-5" />
            </div>
          </div>
          <h3 className="text-2xl font-black tracking-tight text-rose-600 dark:text-rose-400">{fmt(monthlyExpense)}</h3>
          <p className="text-[10px] text-rose-550 dark:text-rose-500 mt-2 font-bold flex items-center gap-1">
            <TrendingDown className="h-3 w-3" /> Monthly capital outflows
          </p>
        </div>

        {/* Budget warning card */}
        <div className="glass-card p-6 rounded-2xl relative overflow-hidden group hover:scale-[1.01] transition-transform">
          <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-xl pointer-events-none" />
          <div className="flex justify-between items-start mb-4">
            <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Active Budgets</span>
            <div className={`p-2.5 rounded-xl text-white ${exceededBudgetsCount > 0 ? 'bg-rose-500' : warningBudgetsCount > 0 ? 'bg-amber-500' : 'bg-emerald-500'}`}>
              {exceededBudgetsCount > 0 ? <AlertTriangle className="h-5 w-5" /> : <CheckCircle className="h-5 w-5" />}
            </div>
          </div>
          <h3 className="text-2xl font-black tracking-tight">
            {fmt(totalBudgetSpent)} <span className="text-xs text-slate-450 font-semibold">/ {fmt(totalBudgetLimit)}</span>
          </h3>
          <div className="text-[10px] text-slate-400 mt-2 font-medium flex gap-2">
            {exceededBudgetsCount > 0 && (
              <span className="text-rose-500 font-bold">{exceededBudgetsCount} Exceeded</span>
            )}
            {warningBudgetsCount > 0 && (
              <span className="text-amber-500 font-bold">{warningBudgetsCount} Warning</span>
            )}
            {exceededBudgetsCount === 0 && warningBudgetsCount === 0 && (
              <span className="text-emerald-500 font-bold">All Budgets Safe</span>
            )}
          </div>
        </div>
      </div>

      {/* MID PANEL: CHARTS & BUDGETS PROGRESS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cumulative area chart */}
        <div className="glass-card p-6 rounded-3xl lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center pb-2">
            <div>
              <h3 className="font-extrabold text-base">Cashflow Trend</h3>
              <p className="text-[10px] text-slate-400">Cumulative asset flow for current billing cycle</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold">
              <span className="flex items-center gap-1.5 text-emerald-500">
                <span className="h-2 w-2 rounded-full bg-emerald-500" /> Income
              </span>
              <span className="flex items-center gap-1.5 text-rose-500">
                <span className="h-2 w-2 rounded-full bg-rose-500" /> Expenses
              </span>
            </div>
          </div>

          <div className="h-72 w-full">
            {transactions.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-400 font-medium">
                No logs recorded yet to render chart
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorInc" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorExp" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#EF4444" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#EF4444" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" className="dark:stroke-slate-800" />
                  <XAxis dataKey="day" tickLine={false} style={{ fontSize: 10, fill: '#94A3B8' }} />
                  <YAxis tickLine={false} style={{ fontSize: 10, fill: '#94A3B8' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(255, 255, 255, 0.95)',
                      borderRadius: '12px',
                      border: '1px solid #E2E8F0',
                      fontSize: '11px',
                      color: '#0F172A'
                    }}
                  />
                  <Area type="monotone" dataKey="Income" stroke="#10B981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorInc)" />
                  <Area type="monotone" dataKey="Expenses" stroke="#EF4444" strokeWidth={2.5} fillOpacity={1} fill="url(#colorExp)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Budgets Progress Meter */}
        <div className="glass-card p-6 rounded-3xl space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-extrabold text-base">Active Budgets</h3>
              <p className="text-[10px] text-slate-400">Monthly limits allocation</p>
            </div>
            <Link to="/budgets" className="text-xs text-primary hover:underline font-bold flex items-center gap-0.5">
              Manage <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="space-y-4 max-h-[280px] overflow-y-auto pr-1">
            {budgets.length === 0 ? (
              <div className="text-center py-10 text-xs text-slate-400 font-medium">
                No active category budgets set.
                <Link to="/budgets" className="text-primary block mt-2 hover:underline">
                  Configure Budgets Now
                </Link>
              </div>
            ) : (
              budgets.map(b => {
                const limit = Number(b.limit_amount)
                const spent = Number(b.spent || 0)
                const percent = Math.min((spent / limit) * 100, 100)
                const isOver = spent > limit
                const isWarning = spent >= limit * 0.8 && spent <= limit

                return (
                  <div key={b.id} className="space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <div className="flex items-center gap-2">
                        <span className="p-1 rounded-lg text-white" style={{ backgroundColor: b.category?.color || '#3b82f6' }}>
                          <CategoryIcon name={b.category?.icon || 'HelpCircle'} className="h-3.5 w-3.5" />
                        </span>
                        <span className="font-bold">{b.category?.name || 'Category'}</span>
                      </div>
                      <span className="font-semibold">
                        {fmt(spent)} <span className="text-slate-400">/ {fmt(limit)}</span>
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          isOver
                            ? 'bg-rose-500'
                            : isWarning
                            ? 'bg-amber-500'
                            : 'bg-emerald-500'
                        }`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="text-slate-400 font-medium">{percent.toFixed(0)}% Utilized</span>
                      {isOver ? (
                        <span className="text-rose-500 font-bold">Over Limit!</span>
                      ) : isWarning ? (
                        <span className="text-amber-500 font-bold">Caution threshold</span>
                      ) : (
                        <span className="text-emerald-500 font-semibold">Healthy</span>
                      )}
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>
      </div>

      {/* LOWER PANEL: RECENT TRANSACTIONS & AI SUMMARY SNAPSHOT */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Transactions List */}
        <div className="glass-card p-6 rounded-3xl lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-extrabold text-base">Recent Activity</h3>
              <p className="text-[10px] text-slate-400">Last 5 transaction logs</p>
            </div>
            <div className="flex gap-2">
              <Link to="/income" className="text-xs text-emerald-500 hover:underline font-bold">
                Income Logs
              </Link>
              <span className="text-slate-300">•</span>
              <Link to="/expenses" className="text-xs text-rose-500 hover:underline font-bold">
                Expense Logs
              </Link>
            </div>
          </div>

          <div className="overflow-x-auto">
            {transactions.length === 0 ? (
              <div className="text-center py-10 text-xs text-slate-400 font-medium">
                No activity logs created. Let's record some streams!
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-slate-450 border-b border-slate-100 dark:border-slate-800 pb-2">
                    <th className="py-2.5 font-bold uppercase tracking-wider">Details</th>
                    <th className="py-2.5 font-bold uppercase tracking-wider">Category</th>
                    <th className="py-2.5 font-bold uppercase tracking-wider">Date</th>
                    <th className="py-2.5 text-right font-bold uppercase tracking-wider">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                  {transactions.slice(0, 5).map(t => (
                    <tr key={t.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/20 transition-colors">
                      <td className="py-3 font-semibold text-slate-800 dark:text-slate-200">
                        {t.description || 'Transaction log'}
                      </td>
                      <td className="py-3">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold text-white" style={{ backgroundColor: t.category?.color || '#64748b' }}>
                          <CategoryIcon name={t.category?.icon || 'HelpCircle'} className="h-3 w-3" />
                          {t.category?.name || 'Unclassified'}
                        </span>
                      </td>
                      <td className="py-3 text-slate-400 font-medium">
                        {new Date(t.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </td>
                      <td className={`py-3 text-right font-bold text-sm ${t.type === 'income' ? 'text-emerald-500' : 'text-rose-500'}`}>
                        {t.type === 'income' ? '+' : '-'}{formatCurrency(Number(t.amount), settings?.currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* AI Insight Box */}
        <div className="glass-card p-6 rounded-3xl bg-gradient-to-br from-purple-950/10 via-slate-900/10 to-indigo-950/10 dark:from-purple-950/25 dark:via-slate-900/50 dark:to-indigo-950/25 border border-purple-500/10 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-xl bg-purple-500/15 flex items-center justify-center text-purple-500 animate-pulse-slow">
                <Sparkles className="h-4.5 w-4.5" />
              </div>
              <div>
                <h3 className="font-extrabold text-sm text-gradient">AI Financial Diagnosis</h3>
                <p className="text-[9px] text-slate-400 uppercase tracking-wide font-bold">Finity Strategist</p>
              </div>
            </div>

            <div className="text-xs leading-relaxed text-slate-650 dark:text-slate-300 min-h-[120px] max-h-[180px] overflow-y-auto pr-1">
              {aiLoading ? (
                <div className="flex flex-col items-center justify-center py-10 gap-2">
                  <span className="h-5 w-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                  <p className="text-[10px] text-slate-400 font-medium">Gemini is parsing cashflow trends...</p>
                </div>
              ) : transactions.length === 0 ? (
                <p className="text-slate-450 italic">Record income and expenses logs to trigger the intelligent wealth diagnostics.</p>
              ) : aiSnapshot?.spendingSummary ? (
                // Simple regex to replace markdown bold formatting **text** with HTML bold since we use raw text insertion
                <div
                  className="space-y-2 text-slate-700 dark:text-slate-300 font-medium"
                  dangerouslySetInnerHTML={{
                    __html: aiSnapshot.spendingSummary.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                  }}
                />
              ) : (
                <p className="text-slate-450 italic">Offline model results. Verify API Key settings to unlock live model queries.</p>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200/50 dark:border-slate-800/40">
            <Link
              to="/ai-insights"
              className="w-full py-3 rounded-xl bg-white dark:bg-slate-900 border border-purple-500/25 text-purple-600 dark:text-purple-400 hover:bg-purple-500/5 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors shadow-sm"
            >
              Consult Wealth Strategist <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
