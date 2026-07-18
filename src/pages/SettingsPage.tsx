import React, { useState } from 'react'
import { useAuthStore } from '../store/authStore'
import { useSettings, useFinanceMutations, useTransactions, useBudgets } from '../hooks/useFinance'
import { supabase, isSupabaseConfigured } from '../services/supabase'
import {
  Settings as SettingsIcon,
  User,
  Mail,
  Lock,
  Camera,
  CheckCircle,
  ShieldAlert,
  DollarSign,
  Sun,
  Key,
  Database,
  RefreshCcw,
  Eye,
  EyeOff
} from 'lucide-react'

const AVATAR_SEEDS = ['Alex', 'Jordan', 'Taylor', 'Morgan', 'Casey', 'Sam', 'Jamie', 'Robin']

export const SettingsPage: React.FC = () => {
  const { user, customAPIKey, setCustomAPIKey, updateProfile } = useAuthStore()
  const { data: settings, isLoading: loadingSettings } = useSettings(user?.id)
  const { data: transactions = [] } = useTransactions(user?.id)
  const { data: budgets = [] } = useBudgets(user?.id)
  const { updateSettings } = useFinanceMutations(user?.id)

  const currencySymbol = settings?.currency === 'EUR' ? '€' : settings?.currency === 'INR' ? '₹' : '$'

  // --- PROFILE STATES ---
  const [displayName, setDisplayName] = useState(user?.display_name || '')
  const [avatarSeed, setAvatarSeed] = useState(() => {
    const url = user?.avatar_url || ''
    const match = url.match(/seed=([^&]+)/)
    return match ? match[1] : 'Alex'
  })
  const [profileLoading, setProfileLoading] = useState(false)
  const [profileSuccess, setProfileSuccess] = useState(false)
  const [profileError, setProfileError] = useState<string | null>(null)

  // --- SECURITY STATES ---
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passLoading, setPassLoading] = useState(false)
  const [passSuccess, setPassSuccess] = useState(false)
  const [passError, setPassError] = useState<string | null>(null)

  // --- PREFERENCES STATES ---
  const [currency, setCurrency] = useState(settings?.currency || 'INR')
  const [themeSetting, setThemeSetting] = useState(settings?.theme || 'dark')
  const [prefSaving, setPrefSaving] = useState(false)
  const [prefSuccess, setPrefSuccess] = useState(false)

  // --- API KEY STATES ---
  const [apiKeyInput, setApiKeyInput] = useState(customAPIKey || '')
  const [showKey, setShowKey] = useState(false)
  const [keySuccess, setKeySuccess] = useState(false)

  // --- HANDLERS ---
  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setProfileError(null)
    setProfileSuccess(false)
    setProfileLoading(true)

    try {
      const avatarUrl = `https://api.dicebear.com/7.x/adventurer/svg?seed=${avatarSeed}`
      const { error } = await updateProfile({
        display_name: displayName,
        avatar_url: avatarUrl
      })

      if (error) {
        setProfileError(error)
      } else {
        setProfileSuccess(true)
        setTimeout(() => setProfileSuccess(false), 3000)
      }
    } catch (err: any) {
      setProfileError(err.message || 'Failed to update profile.')
    } finally {
      setProfileLoading(false)
    }
  }

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setPassError(null)
    setPassSuccess(false)

    if (password !== confirmPassword) {
      setPassError('Passwords do not match.')
      return
    }

    if (password.length < 6) {
      setPassError('Password must be at least 6 characters.')
      return
    }

    setPassLoading(true)
    try {
      if (!isSupabaseConfigured || !supabase) {
        // Mock password update
        await new Promise(resolve => setTimeout(resolve, 800))
        setPassSuccess(true)
        setPassword('')
        setConfirmPassword('')
        setTimeout(() => setPassSuccess(false), 3000)
        return
      }

      const { error } = await supabase.auth.updateUser({ password })
      if (error) {
        setPassError(error.message)
      } else {
        setPassSuccess(true)
        setPassword('')
        setConfirmPassword('')
        setTimeout(() => setPassSuccess(false), 3000)
      }
    } catch (err: any) {
      setPassError(err.message || 'Failed to update password.')
    } finally {
      setPassLoading(false)
    }
  }

  const handleSavePreferences = async (e: React.FormEvent) => {
    e.preventDefault()
    setPrefSaving(true)
    setPrefSuccess(false)

    try {
      await updateSettings({
        currency,
        theme: themeSetting as any
      })
      setPrefSuccess(true)
      setTimeout(() => setPrefSuccess(false), 3000)
    } catch (err) {
      console.error(err)
    } finally {
      setPrefSaving(false)
    }
  }

  const handleSaveAPIKey = (e: React.FormEvent) => {
    e.preventDefault()
    setCustomAPIKey(apiKeyInput.trim() || null)
    setKeySuccess(true)
    setTimeout(() => setKeySuccess(false), 3000)
  }

  const handleResetData = () => {
    if (window.confirm("WARNING: This will delete all custom transaction logs, budgets, and settings, and restore defaults. Proceed?")) {
      const keys = [
        `mock_categories_${user?.id}`,
        `mock_transactions_${user?.id}`,
        `mock_budgets_${user?.id}`,
        `mock_settings_${user?.id}`,
        `mock_notifications_${user?.id}`
      ]
      keys.forEach(k => localStorage.removeItem(k))
      window.location.reload()
    }
  }

  if (loadingSettings) {
    return <div className="text-center py-20 text-xs text-slate-400">Loading configurations...</div>
  }

  return (
    <div className="space-y-8 max-w-3xl mx-auto">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Settings & Account Control</h1>
        <p className="text-xs text-slate-450">Configure your profile details, password security, currency metrics, and AI modules.</p>
      </div>

      {/* 1. PROFILE DETAILS */}
      <div className="glass-card p-6 md:p-8 rounded-3xl space-y-6">
        <h3 className="font-extrabold text-base flex items-center gap-2">
          <User className="h-5 w-5 text-primary" /> Profile Details
        </h3>

        {profileSuccess && (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-450 text-xs font-bold flex gap-2">
            <CheckCircle className="h-4.5 w-4.5" /> Profile successfully updated.
          </div>
        )}

        {profileError && (
          <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-455 text-xs flex gap-2.5">
            <ShieldAlert className="h-4.5 w-4.5" /> {profileError}
          </div>
        )}

        <form onSubmit={handleUpdateProfile} className="space-y-6">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="relative">
              <img
                src={`https://api.dicebear.com/7.x/adventurer/svg?seed=${avatarSeed}`}
                alt="Avatar Mockup"
                className="h-20 w-20 rounded-2xl bg-slate-105 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 object-cover"
              />
              <div className="absolute -bottom-1 -right-1 p-1.5 bg-primary text-white rounded-lg border border-white dark:border-slate-900 shadow">
                <Camera className="h-3 w-3" />
              </div>
            </div>

            <div className="flex-1 space-y-2">
              <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Choose Avatar Style</label>
              <div className="flex flex-wrap gap-2">
                {AVATAR_SEEDS.map(seed => (
                  <button
                    key={seed}
                    type="button"
                    onClick={() => setAvatarSeed(seed)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                      avatarSeed === seed
                        ? 'bg-primary text-white border-primary shadow-sm'
                        : 'bg-slate-100/50 border-slate-200 dark:border-slate-800 dark:bg-slate-900/50 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {seed}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-40 pointer-events-none" />
                <input
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-100 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800/80 rounded-xl text-xs text-slate-400 cursor-not-allowed"
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1.5">Display Name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-40 pointer-events-none" />
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-100/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-slate-900 dark:text-slate-100 font-semibold"
                  required
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={profileLoading}
            className="px-5 py-3 rounded-xl bg-primary hover:opacity-95 text-white text-xs font-bold transition-all shadow-md shadow-primary/10 disabled:opacity-65"
          >
            {profileLoading ? 'Saving...' : 'Save Profile Changes'}
          </button>
        </form>
      </div>

      {/* 2. SECURITY & PASSWORDS */}
      <div className="glass-card p-6 md:p-8 rounded-3xl space-y-6">
        <h3 className="font-extrabold text-base flex items-center gap-2">
          <Lock className="h-5 w-5 text-primary" /> Security & Passwords
        </h3>

        {passSuccess && (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-bold flex gap-2">
            <CheckCircle className="h-4.5 w-4.5" /> Password reset successfully.
          </div>
        )}

        {passError && (
          <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-455 text-xs flex gap-2.5">
            <ShieldAlert className="h-4.5 w-4.5" /> {passError}
          </div>
        )}

        <form onSubmit={handleUpdatePassword} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1.5">New Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-40 pointer-events-none" />
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-100/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-slate-900 dark:text-slate-100"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1.5">Confirm New Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-45 pointer-events-none" />
                <input
                  type="password"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-100/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-slate-900 dark:text-slate-100"
                  required
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={passLoading}
            className="px-5 py-3 rounded-xl bg-primary hover:opacity-95 text-white text-xs font-bold transition-all shadow-md shadow-primary/10 disabled:opacity-65"
          >
            {passLoading ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>

      {/* 3. APPLICATION PREFERENCES */}
      <div className="glass-card p-6 md:p-8 rounded-3xl space-y-6">
        <h3 className="font-extrabold text-base flex items-center gap-2">
          <SettingsIcon className="h-5 w-5 text-primary" /> Application Preferences
        </h3>

        {prefSuccess && (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-450 text-xs font-bold flex gap-2">
            <CheckCircle className="h-4.5 w-4.5" /> Preferences saved successfully.
          </div>
        )}

        <form onSubmit={handleSavePreferences} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="text-xs text-slate-450 font-bold uppercase tracking-wider block mb-1.5">Default Currency</label>
              <div className="relative">
                <DollarSign className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-40 pointer-events-none" />
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full pl-10 pr-8 py-3 bg-slate-100/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-slate-900 dark:text-slate-100 appearance-none font-bold"
                >
                  <option value="USD">USD ($) - United States Dollar</option>
                  <option value="EUR">EUR (€) - Eurozone Euro</option>
                  <option value="INR">INR (₹) - Indian Rupee</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs text-slate-455 font-bold uppercase tracking-wider block mb-1.5">Color Palette Theme</label>
              <div className="relative">
                <Sun className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-40 pointer-events-none" />
                <select
                  value={themeSetting}
                  onChange={(e) => setThemeSetting(e.target.value as 'light' | 'dark' | 'system')}
                  className="w-full pl-10 pr-8 py-3 bg-slate-100/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-slate-900 dark:text-slate-100 appearance-none font-bold"
                >
                  <option value="light">Light Aesthetic</option>
                  <option value="dark">Dark Theme (Recommended)</option>
                  <option value="system">Sync System Theme</option>
                </select>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={prefSaving}
            className="px-5 py-3 rounded-xl bg-primary hover:opacity-95 text-white text-xs font-bold transition-all shadow-md shadow-primary/10 disabled:opacity-65"
          >
            {prefSaving ? 'Applying...' : 'Apply Preferences'}
          </button>
        </form>
      </div>

      {/* 4. GOOGLE GEMINI API KEY OVERRIDE */}
      <div className="glass-card p-6 md:p-8 rounded-3xl space-y-6">
        <h3 className="font-extrabold text-base flex items-center gap-2">
          <Key className="h-5 w-5 text-primary" /> Google Gemini API Key
        </h3>

        {keySuccess && (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-bold flex gap-2">
            <CheckCircle className="h-4.5 w-4.5" /> API Key saved successfully.
          </div>
        )}

        <form onSubmit={handleSaveAPIKey} className="space-y-4">
          <p className="text-xs text-slate-400 leading-relaxed font-medium">
            To power the Live AI chat assistant and financial assessments on your own custom details, provide a Google Gemini API Key. Keys are kept safe in your local browser storage. Get a free key at{' '}
            <a href="https://aistudio.google.com/" target="_blank" rel="noreferrer" className="text-primary hover:underline font-extrabold">
              Google AI Studio
            </a>.
          </p>

          <div className="relative">
            <input
              type={showKey ? 'text' : 'password'}
              placeholder="AIzaSy..."
              value={apiKeyInput}
              onChange={(e) => setApiKeyInput(e.target.value)}
              className="w-full pl-4 pr-11 py-3 bg-slate-100/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-slate-900 dark:text-slate-100 font-mono"
            />
            <button
              type="button"
              onClick={() => setShowKey(!showKey)}
              className="absolute right-3 top-3 text-slate-400 hover:text-slate-650"
            >
              {showKey ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
            </button>
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              className="px-5 py-3 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-950 text-xs font-bold transition-all hover:scale-[1.01]"
            >
              Store Credentials
            </button>
            {customAPIKey && (
              <button
                type="button"
                onClick={() => {
                  setCustomAPIKey(null)
                  setApiKeyInput('')
                  alert('API credentials cleared. Reverting to local simulations.')
                }}
                className="px-5 py-3 rounded-xl border border-rose-500/20 bg-rose-500/5 text-rose-600 dark:text-rose-455 text-xs font-bold transition-all"
              >
                Clear Key
              </button>
            )}
          </div>
        </form>
      </div>

      {/* 5. DATABASE STATS & UTILITIES */}
      <div className="glass-card p-6 md:p-8 rounded-3xl space-y-6">
        <h3 className="font-extrabold text-base flex items-center gap-2">
          <Database className="h-5 w-5 text-primary" /> Database Utilities
        </h3>

        <div className="grid grid-cols-2 gap-4 text-xs font-semibold">
          <div className="p-4 rounded-2xl bg-slate-100/40 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
            <p className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Transaction Records</p>
            <h4 className="text-lg font-extrabold mt-1">{transactions.length} entries logged</h4>
          </div>
          <div className="p-4 rounded-2xl bg-slate-100/40 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
            <p className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Budget Monitors</p>
            <h4 className="text-lg font-extrabold mt-1">{budgets.length} limits active</h4>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs font-medium">
            <p className="font-bold">Need a fresh testing canvas?</p>
            <p className="text-[10px] text-slate-400 mt-0.5">Clears custom logs and populates default cashflow mock inputs.</p>
          </div>

          <button
            onClick={handleResetData}
            className="w-full sm:w-auto px-5 py-3 rounded-xl border border-rose-500/20 bg-rose-500/5 text-rose-600 dark:text-rose-455 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-rose-500/10 transition-colors"
          >
            <RefreshCcw className="h-4.5 w-4.5" /> Reset Demo Database
          </button>
        </div>
      </div>
    </div>
  )
}
