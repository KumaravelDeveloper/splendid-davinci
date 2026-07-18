import React, { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useAuthStore } from './store/authStore'
import { ProtectedRoute } from './components/ProtectedRoute'
import { Layout } from './components/Layout'

// Pages
import { LandingPage } from './pages/LandingPage'
import { AuthPage } from './pages/AuthPage'
import { DashboardPage } from './pages/DashboardPage'
import { IncomePage } from './pages/IncomePage'
import { ExpensesPage } from './pages/ExpensesPage'
import { BudgetsPage } from './pages/BudgetsPage'
import { ReportsPage } from './pages/ReportsPage'
import { AIInsightsPage } from './pages/AIInsightsPage'
import { SettingsPage } from './pages/SettingsPage'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1
    }
  }
})

const App: React.FC = () => {
  const { initialize } = useAuthStore()

  useEffect(() => {
    // Boot up the session (Supabase or Mock fallback check)
    initialize()
  }, [initialize])

  const basename = import.meta.env.DEV ? '/' : '/splendid-davinci'

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter basename={basename}>
        <Routes>
          {/* Public Marketing Route */}
          <Route path="/" element={<LandingPage />} />
          
          {/* Sign In & Sign Up Form Route */}
          <Route path="/auth" element={<AuthPage />} />

          {/* Secure Financial Command Center Layout */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            {/* Redirect root dashboard queries to dashboard */}
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="income" element={<IncomePage />} />
            <Route path="expenses" element={<ExpensesPage />} />
            <Route path="budgets" element={<BudgetsPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="ai-insights" element={<AIInsightsPage />} />
            <Route path="profile" element={<SettingsPage />} />
            <Route path="settings" element={<SettingsPage />} />
            
            {/* Wildcard nested redirect */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Route>

          {/* Catch-all general redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  )
}

export default App
