import React, { useState } from 'react'
import { useAuthStore } from '../store/authStore'
import { useTransactions, useBudgets, useSettings } from '../hooks/useFinance'
import { CategoryIcon } from './DashboardPage'
import { formatCurrency, convertAmount, getCurrencySymbol } from '../utils/currency'
import jsPDF from 'jspdf'
import 'jspdf-autotable'
import {
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer
} from 'recharts'
import {
  Calendar,
  FileSpreadsheet,
  FileText,
  Filter,
  PieChart,
  BarChart3,
  DollarSign
} from 'lucide-react'

const COLORS = ['#6366F1', '#A855F7', '#EC4899', '#EF4444', '#F59E0B', '#10B981', '#06B6D4', '#14B8A6', '#8B5CF6', '#22C55E', '#64748B']

export const ReportsPage: React.FC = () => {
  const { user } = useAuthStore()
  const { data: transactions = [] } = useTransactions(user?.id)
  const { data: budgets = [] } = useBudgets(user?.id)
  const { data: settings } = useSettings(user?.id)

  const sym = getCurrencySymbol(settings?.currency)

  // Filter States
  const [startDate, setStartDate] = useState(() => {
    const d = new Date()
    d.setDate(1) // Default to start of current month
    return d.toISOString().substring(0, 10)
  })
  const [endDate, setEndDate] = useState(() => {
    return new Date().toISOString().substring(0, 10)
  })
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense'>('all')

  // Filter Transactions
  const filteredTrans = transactions.filter(t => {
    const isWithinDate = t.date >= startDate && t.date <= endDate
    const matchesType = typeFilter === 'all' || t.type === typeFilter
    return isWithinDate && matchesType
  })

  // Aggregated Cashflow for Date Range (USD base values)
  const rangeIncome = filteredTrans.filter(t => t.type === 'income').reduce((sum, t) => sum + Number(t.amount), 0)
  const rangeExpense = filteredTrans.filter(t => t.type === 'expense').reduce((sum, t) => sum + Number(t.amount), 0)
  const rangeNet = rangeIncome - rangeExpense

  // Spend breakdown by category (Pie chart data - converted)
  const getPieChartData = () => {
    const catTotals: Record<string, { name: string; value: number }> = {}
    filteredTrans.filter(t => t.type === 'expense').forEach(t => {
      const catName = t.category?.name || 'Unclassified'
      if (!catTotals[catName]) {
        catTotals[catName] = { name: catName, value: 0 }
      }
      catTotals[catName].value += Number(t.amount)
    })
    return Object.values(catTotals).map(item => ({
      ...item,
      value: convertAmount(item.value, settings?.currency)
    }))
  }

  const pieData = getPieChartData()

  // Budgets vs Spent (Bar chart data - converted)
  const getBarChartData = () => {
    return budgets.map(b => ({
      name: b.category?.name || 'Category',
      Limit: convertAmount(Number(b.limit_amount), settings?.currency),
      Spent: convertAmount(Number(b.spent || 0), settings?.currency)
    }))
  }

  const barData = getBarChartData()

  // CSV Exporter (Exports converted values to make it matches what user sees!)
  const handleExportCSV = () => {
    if (filteredTrans.length === 0) return alert('No transactions to export.')

    const currencyHeader = `Amount (${settings?.currency || 'USD'})`
    const headers = [`Description,Category,Date,Type,${currencyHeader}\n`]
    const rows = filteredTrans.map(t => {
      const desc = `"${t.description.replace(/"/g, '""')}"`
      const cat = `"${t.category?.name || 'Unclassified'}"`
      const convertedAmt = convertAmount(Number(t.amount), settings?.currency)
      return `${desc},${cat},${t.date},${t.type},${convertedAmt.toFixed(2)}`
    })

    const csvContent = "data:text/csv;charset=utf-8," + headers.concat(rows.join('\n')).join('')
    const encodedUri = encodeURI(csvContent)
    
    const link = document.createElement("a")
    link.setAttribute("href", encodedUri)
    link.setAttribute("download", `finity_financial_report_${startDate}_to_${endDate}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // PDF Exporter (jsPDF + autotable - converted)
  const handleExportPDF = () => {
    if (filteredTrans.length === 0) return alert('No transactions to export.')

    const doc = new jsPDF()

    // 1. Report Header
    doc.setFillColor(15, 23, 42) // Dark background color (#0F172A)
    doc.rect(0, 0, 210, 45, 'F')

    doc.setTextColor(255, 255, 255)
    doc.setFontSize(22)
    doc.setFont('Helvetica', 'bold')
    doc.text('Finity.ai Financial Statement', 14, 20)

    doc.setFontSize(10)
    doc.setFont('Helvetica', 'normal')
    doc.setTextColor(203, 213, 225)
    doc.text(`Report Period: ${startDate} to ${endDate}`, 14, 29)
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 35)

    // 2. Summary Metrics Box
    doc.setFillColor(248, 250, 252) // slate-50
    doc.rect(14, 55, 182, 30, 'F')
    
    doc.setDrawColor(226, 230, 240) // border
    doc.rect(14, 55, 182, 30, 'S')

    doc.setTextColor(100, 116, 139) // slate-500
    doc.setFontSize(8)
    doc.setFont('Helvetica', 'bold')
    doc.text('TOTAL INCOME', 25, 63)
    doc.text('TOTAL EXPENSES', 85, 63)
    doc.text('NET WORTH CHANGE', 145, 63)

    doc.setTextColor(15, 23, 42)
    doc.setFontSize(13)
    doc.text(`${sym}${convertAmount(rangeIncome, settings?.currency).toFixed(2)}`, 25, 74)
    
    doc.setTextColor(239, 68, 68) // rose-500
    doc.text(`${sym}${convertAmount(rangeExpense, settings?.currency).toFixed(2)}`, 85, 74)
    
    doc.setTextColor(rangeNet >= 0 ? 16 : 239, rangeNet >= 0 ? 185 : 68, rangeNet >= 0 ? 129 : 68) // emerald vs rose
    doc.text(`${sym}${convertAmount(rangeNet, settings?.currency).toFixed(2)}`, 145, 74)

    // 3. Transactions Table (converted)
    const tableData = filteredTrans.map(t => [
      t.description || 'N/A',
      t.category?.name || 'Unclassified',
      t.date,
      t.type.toUpperCase(),
      `${t.type === 'income' ? '+' : '-'}${formatCurrency(Number(t.amount), settings?.currency)}`
    ])

    doc.setTextColor(15, 23, 42)
    doc.setFontSize(11)
    doc.setFont('Helvetica', 'bold')
    doc.text('Transaction Logs Detail', 14, 98)

    // AutoTable call
    ;(doc as any).autoTable({
      startY: 104,
      head: [['Description', 'Category', 'Date', 'Type', 'Amount']],
      body: tableData,
      theme: 'striped',
      headStyles: { fillColor: [79, 70, 229] }, // Indigo primary color
      styles: { fontSize: 8.5 },
      columnStyles: {
        4: { halign: 'right', fontStyle: 'bold' }
      }
    })

    doc.save(`finity_financial_report_${startDate}_to_${endDate}.pdf`)
  }

  const fmt = (num: number) => {
    return formatCurrency(num, settings?.currency)
  }

  return (
    <div className="space-y-8">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200/50 dark:border-slate-800/40 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Reports & Analytics</h1>
          <p className="text-xs text-slate-455">Compile and export transaction listings to PDF/CSV spreadsheets.</p>
        </div>
        
        {/* Export triggers */}
        <div className="flex gap-3 w-full sm:w-auto">
          <button
            onClick={handleExportCSV}
            className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
          >
            <FileSpreadsheet className="h-4 w-4 text-emerald-500" /> CSV Export
          </button>
          <button
            onClick={handleExportPDF}
            className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl bg-primary text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all hover:opacity-95 shadow-md shadow-primary/10 hover:scale-[1.01]"
          >
            <FileText className="h-4 w-4" /> Download PDF Statement
          </button>
        </div>
      </div>

      {/* FILTER CONTROL PANEL */}
      <div className="glass-card p-5 rounded-2xl grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1.5">Start Date</label>
          <div className="relative">
            <Calendar className="absolute left-3 top-3 h-4 w-4 text-slate-40 pointer-events-none" />
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-slate-100/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        <div>
          <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1.5">End Date</label>
          <div className="relative">
            <Calendar className="absolute left-3 top-3 h-4 w-4 text-slate-40 pointer-events-none" />
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-slate-100/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        <div>
          <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1.5">Transaction Type</label>
          <div className="relative">
            <Filter className="absolute left-3 top-3.5 h-4 w-4 text-slate-45 pointer-events-none" />
            <select
              value={typeFilter}
              onChange={(e: any) => setTypeFilter(e.target.value)}
              className="w-full pl-9 pr-8 py-2.5 bg-slate-100/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-slate-900 dark:text-slate-100 appearance-none font-bold"
            >
              <option value="all">All Inflows & Outflows</option>
              <option value="income">Inflows Only (Income)</option>
              <option value="expense">Outflows Only (Expenses)</option>
            </select>
          </div>
        </div>
      </div>

      {/* METRICS HIGHLIGHT */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-5 rounded-2xl flex flex-col justify-between">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Accumulated Inflow</p>
          <h3 className="text-2xl font-extrabold mt-1 text-emerald-600 dark:text-emerald-450">{fmt(rangeIncome)}</h3>
        </div>
        <div className="glass-card p-5 rounded-2xl flex flex-col justify-between">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Accumulated Outflow</p>
          <h3 className="text-2xl font-extrabold mt-1 text-rose-600 dark:text-rose-455">{fmt(rangeExpense)}</h3>
        </div>
        <div className="glass-card p-5 rounded-2xl flex flex-col justify-between">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Net Cashflow Change</p>
          <h3 className={`text-2xl font-extrabold mt-1 ${rangeNet >= 0 ? 'text-primary' : 'text-rose-500'}`}>
            {fmt(rangeNet)}
          </h3>
        </div>
      </div>

      {/* DUAL CHART ANALYTICS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Category breakdown (Doughnut) */}
        <div className="glass-card p-6 rounded-3xl space-y-4">
          <div>
            <h3 className="font-extrabold text-base flex items-center gap-1.5">
              <PieChart className="h-5 w-5 text-indigo-500" /> Expense Breakdown
            </h3>
            <p className="text-[10px] text-slate-450">Percentage expenditure distribution by category</p>
          </div>

          <div className="h-64">
            {pieData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                No expense recorded in date range to compile breakdown
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip
                    formatter={(value) => [`${sym}${Number(value).toLocaleString('en-US', { minimumFractionDigits: 2 })}`, 'Spend']}
                    contentStyle={{ borderRadius: '10px', fontSize: '11px' }}
                  />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" style={{ fontSize: 9 }} />
                </RechartsPieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Budgets comparison (Bar) */}
        <div className="glass-card p-6 rounded-3xl space-y-4">
          <div>
            <h3 className="font-extrabold text-base flex items-center gap-1.5">
              <BarChart3 className="h-5 w-5 text-indigo-500" /> Budget vs Spent
            </h3>
            <p className="text-[10px] text-slate-455">Active limits comparison overview</p>
          </div>

          <div className="h-64">
            {barData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                Configure category budgets to inspect allocation margins
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} margin={{ top: 20, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" className="dark:stroke-slate-800" />
                  <XAxis dataKey="name" tickLine={false} style={{ fontSize: 9, fill: '#94A3B8' }} />
                  <YAxis tickLine={false} style={{ fontSize: 9, fill: '#94A3B8' }} />
                  <RechartsTooltip
                    formatter={(value) => [`${sym}${Number(value).toLocaleString('en-US', { minimumFractionDigits: 2 })}`]}
                    contentStyle={{ borderRadius: '10px', fontSize: '11px' }}
                  />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                  <Bar dataKey="Limit" fill="#818CF8" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Spent" fill="#F43F5E" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* FILTERED TRANSACTIONS TABLE */}
      <div className="glass-card rounded-3xl overflow-hidden">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800/80 bg-slate-100/30 dark:bg-slate-900/30">
          <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-400">Filtered Statements Detail</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="text-slate-450 border-b border-slate-200 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/20">
                <th className="p-3.5 font-bold uppercase tracking-wider">Description</th>
                <th className="p-3.5 font-bold uppercase tracking-wider">Category</th>
                <th className="p-3.5 font-bold uppercase tracking-wider">Date</th>
                <th className="p-3.5 font-bold uppercase tracking-wider">Type</th>
                <th className="p-3.5 text-right font-bold uppercase tracking-wider">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
              {filteredTrans.map(t => (
                <tr key={t.id} className="hover:bg-slate-100/20 dark:hover:bg-slate-850/10">
                  <td className="p-3.5 font-semibold text-slate-800 dark:text-slate-200">{t.description}</td>
                  <td className="p-3.5">
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold text-white" style={{ backgroundColor: t.category?.color || '#3b82f6' }}>
                      <CategoryIcon name={t.category?.icon || 'HelpCircle'} className="h-3 w-3" />
                      {t.category?.name || 'Unclassified'}
                    </span>
                  </td>
                  <td className="p-3.5 text-slate-400 font-medium">{t.date}</td>
                  <td className="p-3.5">
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                      t.type === 'income' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'
                    }`}>
                      {t.type}
                    </span>
                  </td>
                  <td className={`p-3.5 text-right font-extrabold text-sm ${t.type === 'income' ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {t.type === 'income' ? '+' : '-'}{formatCurrency(Number(t.amount), settings?.currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
