import React, { useState, useEffect, useRef } from 'react'
import { useAuthStore } from '../store/authStore'
import { useTransactions, useBudgets } from '../hooks/useFinance'
import { aiService } from '../services/gemini'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Sparkles,
  RefreshCw,
  Send,
  HelpCircle,
  AlertTriangle,
  Lightbulb,
  PiggyBank,
  CheckCircle,
  MessageSquare,
  ChevronRight,
  Sliders
} from 'lucide-react'

interface ChatMessage {
  id: string
  sender: 'user' | 'assistant'
  text: string
  timestamp: string
}

export const AIInsightsPage: React.FC = () => {
  const { user, customAPIKey } = useAuthStore()
  const { data: transactions = [] } = useTransactions(user?.id)
  const { data: budgets = [] } = useBudgets(user?.id)

  const queryClient = useQueryClient()

  // Chat States
  const [chatInput, setChatInput] = useState('')
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: "Hello! I am Finity, your AI wealth coach. Ask me anything about your current budget limit status, savings rate, or how you can cut back expenditures this month.",
      timestamp: new Date().toISOString()
    }
  ])
  const [isTyping, setIsTyping] = useState(false)
  
  const chatBottomRef = useRef<HTMLDivElement>(null)

  // Fetch structured insights
  const { data: insights, isLoading: loadingInsights, isRefetching } = useQuery({
    queryKey: ['structured_ai_insights', user?.id],
    queryFn: () => aiService.getFinancialAnalysis(transactions, budgets, customAPIKey || undefined),
    enabled: !!user?.id && transactions.length > 0,
    staleTime: 1000 * 60 * 30 // Cache for 30 minutes
  })

  // Trigger manual refresh mutation
  const refreshMutation = useMutation({
    mutationFn: () => aiService.getFinancialAnalysis(transactions, budgets, customAPIKey || undefined),
    onSuccess: (data) => {
      queryClient.setQueryData(['structured_ai_insights', user?.id], data)
    }
  })

  const handleRefresh = async () => {
    await refreshMutation.mutateAsync()
  }

  // Scroll to bottom helper
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatHistory, isTyping])

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!chatInput.trim()) return

    const userText = chatInput.trim()
    setChatInput('')

    const newUserMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: userText,
      timestamp: new Date().toISOString()
    }

    setChatHistory(prev => [...prev, newUserMsg])
    setIsTyping(true)

    try {
      const response = await aiService.askFinancialAssistant(
        userText,
        transactions,
        budgets,
        customAPIKey || undefined
      )
      
      const newBotMsg: ChatMessage = {
        id: `msg-${Date.now()}-bot`,
        sender: 'assistant',
        text: response,
        timestamp: new Date().toISOString()
      }

      setChatHistory(prev => [...prev, newBotMsg])
    } catch (err) {
      console.error(err)
      const errorMsg: ChatMessage = {
        id: `msg-${Date.now()}-err`,
        sender: 'assistant',
        text: "I encountered a connection error. Please verify your Gemini API key inside system Settings.",
        timestamp: new Date().toISOString()
      }
      setChatHistory(prev => [...prev, errorMsg])
    } finally {
      setIsTyping(false)
    }
  }

  const isWorking = loadingInsights || isRefetching || refreshMutation.isPending

  return (
    <div className="space-y-8">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200/50 dark:border-slate-800/40 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-gradient">AI Wealth Coach</h1>
          <p className="text-xs text-slate-455">Harness the reasoning capabilities of Gemini AI to strategize your savings.</p>
        </div>
        
        <button
          onClick={handleRefresh}
          disabled={isWorking || transactions.length === 0}
          className="px-5 py-3 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-950 text-xs font-bold flex items-center justify-center gap-1.5 transition-all hover:scale-[1.01] disabled:opacity-50"
        >
          <RefreshCw className={`h-4.5 w-4.5 ${isWorking ? 'animate-spin' : ''}`} />
          {isWorking ? 'Generating Analysis...' : 'Refresh AI Diagnostics'}
        </button>
      </div>

      {transactions.length === 0 ? (
        <div className="glass-card p-12 text-center rounded-3xl">
          <Sparkles className="h-12 w-12 text-purple-400 mx-auto mb-4 animate-pulse" />
          <h3 className="text-lg font-bold">Awaiting Transaction Entries</h3>
          <p className="text-xs text-slate-450 mt-1 max-w-sm mx-auto">
            We require recorded transactions to compile cashflow diagnostics. Once added, click the button above to run live diagnostics.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* LEFT: BOARDS PANEL (2 columns) */}
          <div className="lg:col-span-2 space-y-6">
            {/* SPENDING SUMMARY */}
            <div className="glass-card p-6 rounded-3xl space-y-4 border border-purple-500/10 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full blur-xl pointer-events-none" />
              <h3 className="font-extrabold text-base flex items-center gap-2">
                <PiggyBank className="h-5 w-5 text-purple-500" /> Cashflow Summary
              </h3>
              
              {isWorking ? (
                <div className="py-12 flex flex-col items-center justify-center gap-2">
                  <span className="h-6 w-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                  <p className="text-xs text-slate-400 font-semibold">Gemini is writing report...</p>
                </div>
              ) : insights?.spendingSummary ? (
                <div
                  className="text-xs leading-relaxed text-slate-700 dark:text-slate-350 space-y-2 font-medium"
                  dangerouslySetInnerHTML={{
                    __html: insights.spendingSummary.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                  }}
                />
              ) : (
                <p className="text-xs text-slate-450 italic">Click the Refresh button to run diagnostics.</p>
              )}
            </div>

            {/* SUITE OF BOARDS GRID */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* SAVINGS SUGGESTIONS */}
              <div className="glass-card p-6 rounded-3xl space-y-4">
                <h3 className="font-extrabold text-sm flex items-center gap-2">
                  <Lightbulb className="h-4.5 w-4.5 text-amber-500" /> Savings Recommendations
                </h3>
                
                {isWorking ? (
                  <div className="py-8 flex justify-center"><span className="h-5 w-5 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" /></div>
                ) : insights?.savingsSuggestions && insights.savingsSuggestions.length > 0 ? (
                  <ul className="space-y-3.5">
                    {insights.savingsSuggestions.map((item, idx) => (
                      <li key={idx} className="flex gap-2.5 text-xs text-slate-650 dark:text-slate-300 leading-relaxed font-medium">
                        <ChevronRight className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-400 italic">No recommendations compiled.</p>
                )}
              </div>

              {/* OVERSPENDING ALERTS */}
              <div className="glass-card p-6 rounded-3xl space-y-4">
                <h3 className="font-extrabold text-sm flex items-center gap-2">
                  <AlertTriangle className="h-4.5 w-4.5 text-rose-500" /> Overspending Alerts
                </h3>
                
                {isWorking ? (
                  <div className="py-8 flex justify-center"><span className="h-5 w-5 border-2 border-rose-500 border-t-transparent rounded-full animate-spin" /></div>
                ) : insights?.overspendingAlerts && insights.overspendingAlerts.length > 0 ? (
                  <ul className="space-y-3.5">
                    {insights.overspendingAlerts.map((item, idx) => (
                      <li key={idx} className="flex gap-2.5 text-xs text-slate-650 dark:text-slate-300 leading-relaxed font-medium">
                        <span className={`h-1.5 w-1.5 rounded-full shrink-0 mt-2 ${
                          item.toLowerCase().includes('critical') || item.toLowerCase().includes('exceeded')
                            ? 'bg-rose-500 animate-pulse' 
                            : 'bg-amber-500'
                        }`} />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-400 italic">No budget overspends detected.</p>
                )}
              </div>
            </div>

            {/* BUDGET SUGGESTIONS */}
            <div className="glass-card p-6 rounded-3xl space-y-4">
              <h3 className="font-extrabold text-sm flex items-center gap-2">
                <Sliders className="h-4.5 w-4.5 text-emerald-500" /> Smart Budget Guideline recommendations
              </h3>
              
              {isWorking ? (
                <div className="py-6 flex justify-center"><span className="h-5 w-5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" /></div>
              ) : insights?.smartBudgetGuidelines && insights.smartBudgetGuidelines.length > 0 ? (
                <ul className="space-y-3.5">
                  {insights.smartBudgetGuidelines.map((item, idx) => (
                    <li key={idx} className="flex gap-2.5 text-xs text-slate-650 dark:text-slate-300 leading-relaxed font-medium">
                      <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-slate-400 italic">No budget guide lines generated.</p>
              )}
            </div>
          </div>

          {/* RIGHT: CONVERSATIONAL ASSISTANT (1 column) */}
          <div className="glass-card rounded-3xl border border-slate-200 dark:border-slate-800 flex flex-col h-[650px] shadow-xl overflow-hidden bg-white/40 dark:bg-slate-900/25">
            {/* Header */}
            <div className="p-4 bg-slate-100/50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800/80 flex items-center gap-3.5 shrink-0">
              <div className="h-9 w-9 rounded-xl bg-gradient-primary flex items-center justify-center text-white font-bold animate-pulse-slow">
                <Sparkles className="h-4.5 w-4.5" />
              </div>
              <div>
                <h3 className="font-extrabold text-sm">Finity Wealth Coach</h3>
                <p className="text-[9px] text-emerald-500 font-bold uppercase tracking-wider flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Live Consultation
                </p>
              </div>
            </div>

            {/* Messages body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {chatHistory.map(msg => (
                <div
                  key={msg.id}
                  className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[85%] rounded-2xl p-3.5 text-xs leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-primary text-white font-medium rounded-tr-none'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-medium rounded-tl-none border border-slate-200/50 dark:border-slate-800/30'
                  }`}>
                    {/* Render message with line breaks and basic formatting */}
                    <div className="whitespace-pre-line" dangerouslySetInnerHTML={{
                      __html: msg.text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                    }} />
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-slate-100 dark:bg-slate-800 rounded-2xl rounded-tl-none p-3 border border-slate-200/50 dark:border-slate-800/30 flex items-center gap-1 shrink-0">
                    <span className="h-2 w-2 bg-slate-400 dark:bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="h-2 w-2 bg-slate-400 dark:bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="h-2 w-2 bg-slate-400 dark:bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              )}
              
              <div ref={chatBottomRef} />
            </div>

            {/* Input Form */}
            <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-200 dark:border-slate-800 bg-slate-100/30 dark:bg-slate-900/30 flex gap-2 shrink-0">
              <input
                type="text"
                placeholder="Ask Finity regarding budgets..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                className="flex-1 px-4 py-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-slate-900 dark:text-slate-100"
              />
              <button
                type="submit"
                className="p-3 bg-primary text-white rounded-xl hover:opacity-95 flex items-center justify-center shrink-0 transition-transform active:scale-95"
              >
                <Send className="h-4.5 w-4.5" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
