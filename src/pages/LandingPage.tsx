import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Sparkles,
  ArrowUpRight,
  TrendingUp,
  Wallet,
  Shield,
  ArrowRight,
  CheckCircle,
  Sun,
  Moon,
  BarChart3,
  DollarSign
} from 'lucide-react'
import { useAuthStore } from '../store/authStore'

export const LandingPage: React.FC = () => {
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const [theme, setTheme] = useState<'light' | 'dark'>('dark')

  useEffect(() => {
    // Default to dark mode for landing
    document.documentElement.classList.add('dark')
  }, [])

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark'
    setTheme(nextTheme)
    if (nextTheme === 'dark') {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }

  const handleGetStarted = () => {
    if (user) {
      navigate('/dashboard')
    } else {
      navigate('/auth')
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-slate-950 dark:text-slate-50 relative overflow-hidden">
      {/* GLOWING ORBS */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-purple-500/10 dark:bg-purple-500/10 blur-[140px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-500/10 dark:bg-indigo-500/10 blur-[140px] rounded-full pointer-events-none" />

      {/* HEADER */}
      <header className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between relative z-10">
        <div className="flex items-center gap-2">
          <div className="h-10 w-10 rounded-xl bg-gradient-primary flex items-center justify-center text-white font-extrabold shadow-lg shadow-purple-500/25">
            <DollarSign className="h-5 w-5" />
          </div>
          <span className="font-extrabold text-xl tracking-tight">Finity<span className="text-primary">.ai</span></span>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={toggleTheme}
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {theme === 'dark' ? <Sun className="h-4.5 w-4.5 text-amber-400" /> : <Moon className="h-4.5 w-4.5 text-slate-600" />}
          </button>

          <Link
            to={user ? "/dashboard" : "/auth"}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors"
          >
            Sign In
          </Link>
          <button
            onClick={handleGetStarted}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-gradient-primary hover:opacity-95 text-white flex items-center gap-1.5 shadow-lg shadow-purple-500/25 transition-transform hover:scale-[1.02]"
          >
            Start Free <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="max-w-7xl mx-auto px-6 pt-16 pb-24 text-center relative z-10">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-purple-500/20 bg-purple-500/5 text-purple-600 dark:text-purple-300 text-xs font-semibold mb-6">
          <Sparkles className="h-3.5 w-3.5 animate-pulse-slow" />
          Next-Gen AI Wealth Assistant is Live
        </div>

        <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight max-w-4xl mx-auto leading-[1.1] mb-6">
          Master Your Money, <br />
          <span className="text-gradient">Guided by AI Intelligence</span>
        </h1>

        <p className="text-slate-500 dark:text-slate-400 text-lg sm:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
          Finity is the ultimate command center for your personal finances. Automate logging, build category budgets, export PDF tax reports, and receive real-time financial advising powered by Google Gemini.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-20">
          <button
            onClick={handleGetStarted}
            className="w-full sm:w-auto px-8 py-4 rounded-xl font-bold bg-primary text-white hover:opacity-95 shadow-xl shadow-primary/20 flex items-center justify-center gap-2 text-base transition-transform hover:scale-[1.02]"
          >
            Create Your Account <ArrowRight className="h-5 w-5" />
          </button>
          <Link
            to="/auth"
            className="w-full sm:w-auto px-8 py-4 rounded-xl font-bold border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors flex items-center justify-center text-base"
          >
            Try Interactive Demo
          </Link>
        </div>

        {/* HERO MOCKUP CARD */}
        <div className="relative max-w-5xl mx-auto rounded-2xl border border-white/10 dark:border-border/30 p-2 bg-slate-200/40 dark:bg-slate-900/40 backdrop-blur-2xl shadow-2xl">
          <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 via-purple-500/5 to-pink-500/10 rounded-2xl pointer-events-none" />
          <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-6 md:p-8 text-left">
            {/* Dashboard Mockup Representation */}
            <div className="flex items-center justify-between mb-8 border-b border-slate-100 dark:border-slate-800/60 pb-5">
              <div className="flex items-center gap-3">
                <span className="h-3 w-3 rounded-full bg-rose-500" />
                <span className="h-3 w-3 rounded-full bg-amber-500" />
                <span className="h-3 w-3 rounded-full bg-emerald-500" />
                <span className="text-xs text-slate-400 font-semibold ml-4">Finity Finance Dashboard v1.0</span>
              </div>
              <div className="h-6 w-32 rounded-lg bg-slate-100 dark:bg-slate-900 flex items-center justify-center text-[10px] text-slate-400 font-bold">
                $6,550.00 Net Worth
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="p-5 rounded-2xl bg-emerald-500/5 dark:bg-emerald-500/5 border border-emerald-500/20">
                <p className="text-xs text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-wider">Total Income</p>
                <h3 className="text-2xl font-bold mt-1 text-emerald-600 dark:text-emerald-400">$6,550.00</h3>
                <span className="text-[10px] text-slate-400">Includes freelance bonus</span>
              </div>
              <div className="p-5 rounded-2xl bg-rose-500/5 dark:bg-rose-500/5 border border-rose-500/20">
                <p className="text-xs text-rose-600 dark:text-rose-400 font-bold uppercase tracking-wider">Total Expenses</p>
                <h3 className="text-2xl font-bold mt-1 text-rose-600 dark:text-rose-400">$1,955.00</h3>
                <span className="text-[10px] text-slate-400">Rent, Groceries & Dining Out</span>
              </div>
              <div className="p-5 rounded-2xl bg-indigo-500/5 dark:bg-indigo-500/5 border border-indigo-500/20">
                <p className="text-xs text-indigo-600 dark:text-indigo-400 font-bold uppercase tracking-wider">AI Saving Rate</p>
                <h3 className="text-2xl font-bold mt-1 text-gradient">70.1%</h3>
                <span className="text-[10px] text-slate-400">Excellent target status</span>
              </div>
            </div>

            {/* AI Banner Mockup */}
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800 flex gap-4">
              <div className="h-10 w-10 shrink-0 rounded-xl bg-purple-500/10 flex items-center justify-center">
                <Sparkles className="h-5 w-5 text-purple-500" />
              </div>
              <div>
                <h4 className="font-bold text-xs text-purple-500 dark:text-purple-400 uppercase tracking-wide">Finity Wealth Coach Insights</h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                  "Your cashflow is highly positive. Shifting **$400** from your unallocated savings straight into index investments on July 10th will yield an estimated **$1,450** addition over 5 years. Warning: Dining out is at **88%** of budget cap."
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES GRID */}
      <section className="max-w-7xl mx-auto px-6 py-20 border-t border-slate-200 dark:border-slate-900 relative z-10">
        <h2 className="text-3xl sm:text-5xl font-extrabold text-center mb-16 tracking-tight">
          Everything You Need to <span className="text-primary">Master Personal Wealth</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-8 rounded-2xl bg-white dark:bg-slate-900/30 border border-slate-200 dark:border-slate-850 shadow-sm hover:shadow-xl transition-all duration-300 group">
            <div className="h-12 w-12 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Sparkles className="h-6 w-6" />
            </div>
            <h3 className="font-bold text-xl mb-3">Google Gemini AI Insights</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Unlock customized advice about your budgets, receive monthly savings tips, detect hidden overspending, and interact with a live conversational financial coach.
            </p>
          </div>

          <div className="p-8 rounded-2xl bg-white dark:bg-slate-900/30 border border-slate-200 dark:border-slate-850 shadow-sm hover:shadow-xl transition-all duration-300 group">
            <div className="h-12 w-12 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Wallet className="h-6 w-6" />
            </div>
            <h3 className="font-bold text-xl mb-3">Flexible Budget Controls</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Set specific spending limits on categories. Get warned at 80% and alerted at 100% capacity in your notification center before you make accidental over-purchases.
            </p>
          </div>

          <div className="p-8 rounded-2xl bg-white dark:bg-slate-900/30 border border-slate-200 dark:border-slate-850 shadow-sm hover:shadow-xl transition-all duration-300 group">
            <div className="h-12 w-12 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <BarChart3 className="h-6 w-6" />
            </div>
            <h3 className="font-bold text-xl mb-3">Interactive Reports & Exports</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Visualize spending breakdowns with interactive charts. Download formatted CSV files or print professional PDF spending records directly to simplify taxes.
            </p>
          </div>
        </div>
      </section>

      {/* STATS & SECURITY */}
      <section className="bg-slate-100/50 dark:bg-slate-900/10 border-t border-b border-slate-200 dark:border-slate-900 py-16 text-center z-10 relative">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-4xl font-extrabold text-primary mb-1">$4.2M+</h3>
            <p className="text-xs text-slate-450 font-bold uppercase tracking-wider">Transactions Tracked</p>
          </div>
          <div>
            <h3 className="text-4xl font-extrabold text-primary mb-1">99.9%</h3>
            <p className="text-xs text-slate-450 font-bold uppercase tracking-wider">System Uptime</p>
          </div>
          <div>
            <h3 className="text-4xl font-extrabold text-primary mb-1">20,000+</h3>
            <p className="text-xs text-slate-450 font-bold uppercase tracking-wider">Financial Plans Made</p>
          </div>
          <div>
            <h3 className="text-4xl font-extrabold text-primary mb-1">256-Bit</h3>
            <p className="text-xs text-slate-450 font-bold uppercase tracking-wider">Supabase Encryption</p>
          </div>
        </div>
      </section>

      {/* CTA SECTION */}
      <section className="max-w-5xl mx-auto px-6 py-24 text-center z-10 relative">
        <div className="p-8 md:p-16 rounded-3xl bg-gradient-to-r from-purple-900/40 to-indigo-900/40 border border-purple-500/20 backdrop-blur-xl">
          <h2 className="text-3xl md:text-5xl font-extrabold mb-6">Take Control of Your Wealth Today</h2>
          <p className="text-slate-350 max-w-xl mx-auto text-sm sm:text-base mb-10 leading-relaxed">
            Stop losing track of subscriptions, groceries, and dining tabs. Empower your planning with live analytical feedback. Join our community of wealth builders.
          </p>
          <button
            onClick={handleGetStarted}
            className="px-8 py-4 rounded-xl font-bold bg-white text-slate-950 hover:bg-slate-100 flex items-center justify-center gap-2 mx-auto shadow-2xl transition-transform hover:scale-[1.02]"
          >
            Launch Finity Free <ArrowRight className="h-5 w-5 text-slate-950" />
          </button>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="max-w-7xl mx-auto px-6 py-12 border-t border-slate-200 dark:border-slate-900 flex flex-col md:flex-row items-center justify-between text-xs text-slate-400 relative z-10">
        <div className="flex items-center gap-2 mb-4 md:mb-0">
          <div className="h-6 w-6 rounded-md bg-gradient-primary flex items-center justify-center text-white font-bold text-[10px]">
            <DollarSign className="h-3 w-3" />
          </div>
          <span className="font-extrabold text-slate-900 dark:text-white">Finity.ai</span>
        </div>
        <p className="mb-4 md:mb-0">© 2026 Finity AI Personal Wealth Inc. All Rights Reserved. Built with Supabase RLS.</p>
        <div className="flex gap-6">
          <a href="#" className="hover:underline">Privacy Policy</a>
          <a href="#" className="hover:underline">Terms of Service</a>
          <a href="#" className="hover:underline">Security Architecture</a>
        </div>
      </footer>
    </div>
  )
}
