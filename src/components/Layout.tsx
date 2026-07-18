import React, { useState, useEffect } from 'react'
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { useNotifications, useFinanceMutations, useSettings } from '../hooks/useFinance'
import {
  LayoutDashboard,
  ArrowUpRight,
  ArrowDownRight,
  Wallet,
  PieChart,
  Sparkles,
  Settings,
  LogOut,
  Bell,
  Sun,
  Moon,
  Menu,
  X,
  Check,
  Trash2,
  DollarSign
} from 'lucide-react'

export const Layout: React.FC = () => {
  const { user, signOut } = useAuthStore()
  const { data: settings } = useSettings(user?.id)
  const { data: notifications = [] } = useNotifications(user?.id)
  const { markNotificationsRead, clearNotifications } = useFinanceMutations(user?.id)

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false)
  const [theme, setTheme] = useState<'light' | 'dark'>('dark') // Default dark for premium aesthetic

  const navigate = useNavigate()
  const location = useLocation()

  // Sync theme
  useEffect(() => {
    const savedTheme = settings?.theme || 'dark'
    const resolvedTheme = savedTheme === 'system' 
      ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
      : savedTheme
    
    setTheme(resolvedTheme as 'light' | 'dark')
    if (resolvedTheme === 'dark') {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [settings?.theme])

  const toggleLocalTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark'
    setTheme(nextTheme)
    if (nextTheme === 'dark') {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }

  const activeLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
      isActive
        ? 'bg-primary text-white shadow-lg shadow-primary/30 font-medium scale-[1.02]'
        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-100'
    }`

  const unreadCount = notifications.filter(n => !n.read).length

  const handleLogout = async () => {
    await signOut()
    navigate('/auth')
  }

  const getPageTitle = () => {
    const path = location.pathname
    if (path.includes('dashboard')) return 'Financial Command Center'
    if (path.includes('income')) return 'Income Tracking'
    if (path.includes('expenses')) return 'Expense Logging'
    if (path.includes('budgets')) return 'Budget Limits & Controls'
    if (path.includes('reports')) return 'Analytics & Reports'
    if (path.includes('ai-insights')) return 'AI Wealth Strategist'
    if (path.includes('settings')) return 'System Preferences'
    return 'Dashboard'
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-200 dark:bg-slate-950 dark:text-slate-100 flex">
      {/* BACKGROUND GRAPHICS */}
      <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-b from-primary/5 via-transparent to-transparent pointer-events-none z-0" />
      <div className="absolute top-1/4 right-0 w-[400px] h-[400px] bg-purple-500/5 blur-[120px] rounded-full pointer-events-none z-0" />
      <div className="absolute bottom-10 left-10 w-[350px] h-[350px] bg-indigo-500/5 blur-[100px] rounded-full pointer-events-none z-0" />

      {/* DESKTOP SIDEBAR */}
      <aside className="hidden md:flex flex-col w-72 border-r border-slate-200/80 dark:border-slate-800/80 h-screen sticky top-0 bg-white/70 dark:bg-slate-900/50 backdrop-blur-xl z-20">
        {/* LOGO */}
        <div className="h-20 flex items-center gap-2.5 px-8 border-b border-slate-200/80 dark:border-slate-800/80">
          <div className="h-10 w-10 rounded-xl bg-gradient-primary flex items-center justify-center text-white font-bold shadow-md shadow-purple-500/20">
            <DollarSign className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-extrabold text-lg leading-none tracking-tight">Finity<span className="text-primary">.ai</span></h1>
            <p className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase">AI Wealth Coach</p>
          </div>
        </div>

        {/* NAVIGATION LINKS */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          <NavLink to="/dashboard" className={activeLinkClass}>
            <LayoutDashboard className="h-5 w-5" />
            <span>Dashboard</span>
          </NavLink>
          <NavLink to="/income" className={activeLinkClass}>
            <ArrowUpRight className="h-5 w-5 text-emerald-500" />
            <span>Income Stream</span>
          </NavLink>
          <NavLink to="/expenses" className={activeLinkClass}>
            <ArrowDownRight className="h-5 w-5 text-rose-500" />
            <span>Expense Stream</span>
          </NavLink>
          <NavLink to="/budgets" className={activeLinkClass}>
            <Wallet className="h-5 w-5" />
            <span>Budgets</span>
          </NavLink>
          <NavLink to="/reports" className={activeLinkClass}>
            <PieChart className="h-5 w-5" />
            <span>Reports</span>
          </NavLink>
          <NavLink to="/ai-insights" className={activeLinkClass}>
            <div className="relative">
              <Sparkles className="h-5 w-5 text-indigo-500 animate-pulse-slow" />
              <span className="absolute -top-1 -right-1 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-pink-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-pink-500"></span>
              </span>
            </div>
            <span className="font-semibold text-gradient">AI Insights</span>
          </NavLink>
          <NavLink to="/settings" className={activeLinkClass}>
            <Settings className="h-5 w-5" />
            <span>Settings</span>
          </NavLink>
        </nav>

        {/* FOOTER USER CAP */}
        <div className="p-4 border-t border-slate-200/80 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/30">
          <div className="flex items-center gap-3 px-2 py-1.5">
            <img
              src={user?.avatar_url || 'https://api.dicebear.com/7.x/adventurer/svg'}
              alt="Avatar"
              className="h-10 w-10 rounded-xl bg-slate-200 dark:bg-slate-800 object-cover"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate">{user?.display_name || 'User Profile'}</p>
              <p className="text-xs text-slate-400 truncate">{user?.email}</p>
            </div>
            <button
              onClick={handleLogout}
              className="p-2 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-rose-500/10 transition-colors"
              title="Sign Out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* MOBILE HEADER BAR */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 border-b border-slate-200 dark:border-slate-800/80 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md flex items-center justify-between px-6 z-30">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-gradient-primary flex items-center justify-center text-white font-bold">
            <DollarSign className="h-4 w-4" />
          </div>
          <span className="font-extrabold text-sm tracking-tight">Finity<span className="text-primary">.ai</span></span>
        </div>

        <div className="flex items-center gap-3">
          {/* Notification Button */}
          <button
            onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
            className="p-2 text-slate-600 dark:text-slate-300 rounded-xl bg-slate-100 dark:bg-slate-800/80 relative"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white">
                {unreadCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 text-slate-600 dark:text-slate-300 rounded-xl bg-slate-100 dark:bg-slate-800/80"
          >
            <Menu className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* MOBILE NAV DRAWER (SIDE-SLIDE) */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 transition-opacity">
          <div className="absolute right-0 top-0 bottom-0 w-80 bg-white dark:bg-slate-900 p-6 flex flex-col shadow-2xl">
            <div className="flex items-center justify-between pb-6 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-gradient-primary flex items-center justify-center text-white font-bold">
                  <DollarSign className="h-4 w-4" />
                </div>
                <span className="font-extrabold tracking-tight">Finity<span className="text-primary">.ai</span></span>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex-1 py-6 space-y-2" onClick={() => setMobileMenuOpen(false)}>
              <NavLink to="/dashboard" className={activeLinkClass}>
                <LayoutDashboard className="h-5 w-5" />
                <span>Dashboard</span>
              </NavLink>
              <NavLink to="/income" className={activeLinkClass}>
                <ArrowUpRight className="h-5 w-5 text-emerald-500" />
                <span>Income Stream</span>
              </NavLink>
              <NavLink to="/expenses" className={activeLinkClass}>
                <ArrowDownRight className="h-5 w-5 text-rose-500" />
                <span>Expense Stream</span>
              </NavLink>
              <NavLink to="/budgets" className={activeLinkClass}>
                <Wallet className="h-5 w-5" />
                <span>Budgets</span>
              </NavLink>
              <NavLink to="/reports" className={activeLinkClass}>
                <PieChart className="h-5 w-5" />
                <span>Reports</span>
              </NavLink>
              <NavLink to="/ai-insights" className={activeLinkClass}>
                <Sparkles className="h-5 w-5 text-indigo-500 animate-pulse-slow" />
                <span className="text-gradient font-bold">AI Insights</span>
              </NavLink>
              <NavLink to="/settings" className={activeLinkClass}>
                <Settings className="h-5 w-5" />
                <span>Settings</span>
              </NavLink>
            </nav>

            <div className="pt-6 border-t border-slate-100 dark:border-slate-800" onClick={() => setMobileMenuOpen(false)}>
              <div className="flex items-center gap-3">
                <img
                  src={user?.avatar_url || 'https://api.dicebear.com/7.x/adventurer/svg'}
                  alt="Avatar"
                  className="h-10 w-10 rounded-xl"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate">{user?.display_name || 'User Profile'}</p>
                  <p className="text-xs text-slate-400 truncate">{user?.email}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2 text-rose-500 hover:bg-rose-500/10 rounded-lg"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MAIN CONTAINER */}
      <main className="flex-1 flex flex-col min-w-0 pt-16 md:pt-0 z-10 relative">
        {/* HEADER BAR (DESKTOP) */}
        <header className="h-20 hidden md:flex items-center justify-between px-8 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/20 dark:bg-slate-900/10 backdrop-blur-md">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight">{getPageTitle()}</h2>
            <p className="text-xs text-slate-400 font-medium">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>

          <div className="flex items-center gap-4 relative">
            {/* Theme Toggle Button */}
            <button
              onClick={toggleLocalTheme}
              className="p-2.5 text-slate-600 dark:text-slate-300 hover:text-primary dark:hover:text-primary hover:bg-slate-100 dark:hover:bg-slate-800/60 rounded-xl transition-all duration-200"
              title="Toggle Dark/Light Mode"
            >
              {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>

            {/* Notification Button & Center Dropdown */}
            <div className="relative">
              <button
                onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                className={`p-2.5 rounded-xl transition-all duration-200 relative ${
                  notifDropdownOpen 
                    ? 'bg-primary/10 text-primary' 
                    : 'text-slate-600 dark:text-slate-300 hover:text-primary hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white shadow-sm ring-1 ring-white dark:ring-slate-950">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifDropdownOpen && (
                <div className="absolute right-0 mt-3 w-96 rounded-2xl glass-card z-50 overflow-hidden shadow-2xl animate-in fade-in slide-in-from-top-3 duration-200">
                  <div className="p-4 bg-slate-100/50 dark:bg-slate-800/50 border-b border-slate-200/50 dark:border-slate-800/50 flex items-center justify-between">
                    <h3 className="font-bold text-sm">Notifications</h3>
                    <div className="flex gap-2">
                      {unreadCount > 0 && (
                        <button
                          onClick={() => markNotificationsRead()}
                          className="text-[11px] text-primary hover:underline flex items-center gap-1 font-semibold"
                        >
                          <Check className="h-3 w-3" /> Mark read
                        </button>
                      )}
                      <button
                        onClick={() => {
                          clearNotifications()
                          setNotifDropdownOpen(false)
                        }}
                        className="text-[11px] text-slate-400 hover:text-rose-500 flex items-center gap-1 font-semibold"
                      >
                        <Trash2 className="h-3 w-3" /> Clear all
                      </button>
                    </div>
                  </div>
                  <div className="max-h-[350px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/50">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-400 font-medium">
                        No notifications to display
                      </div>
                    ) : (
                      notifications.map(n => (
                        <div
                          key={n.id}
                          className={`p-4 flex gap-3 text-xs leading-relaxed transition-colors ${
                            !n.read ? 'bg-primary/5 dark:bg-primary/5 font-medium' : 'hover:bg-slate-50/50 dark:hover:bg-slate-800/20'
                          }`}
                        >
                          <span className={`h-2 w-2 rounded-full shrink-0 mt-1.5 ${
                            n.type === 'budget_alert' 
                              ? 'bg-rose-500 animate-pulse' 
                              : n.type === 'ai_suggestion' 
                              ? 'bg-indigo-500' 
                              : 'bg-emerald-500'
                          }`} />
                          <div className="flex-1">
                            <p className="text-slate-700 dark:text-slate-300">{n.message}</p>
                            <p className="text-[10px] text-slate-400 mt-1">
                              {new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Quick Profile display */}
            <div className="h-10 w-1px bg-slate-200 dark:bg-slate-800/80 mx-1" />
            <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => navigate('/settings')}>
              <img
                src={user?.avatar_url || 'https://api.dicebear.com/7.x/adventurer/svg'}
                alt="Profile"
                className="h-9 w-9 rounded-xl border border-slate-200/50 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 object-cover"
              />
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 transition-colors">
                {user?.display_name || 'My Space'}
              </span>
            </div>
          </div>
        </header>

        {/* PAGE SCREEN OUTLET */}
        <section className="flex-1 p-6 md:p-8 overflow-y-auto max-w-[1400px] w-full mx-auto">
          <Outlet />
        </section>
      </main>

      {/* GLOBAL DISMISS NOTIFICATION OUTSIDE CLICK */}
      {notifDropdownOpen && (
        <div 
          className="fixed inset-0 z-40 bg-transparent" 
          onClick={() => setNotifDropdownOpen(false)} 
        />
      )}
    </div>
  )
}
