import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { isSupabaseConfigured } from '../services/supabase'
import {
  Mail,
  Lock,
  User,
  ArrowRight,
  ShieldAlert,
  Sparkles,
  LockKeyhole,
  CheckCircle2,
  DollarSign
} from 'lucide-react'

export const AuthPage: React.FC = () => {
  const navigate = useNavigate()
  const { signIn, signUp } = useAuthStore()

  const [isSignUp, setIsSignUp] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')

  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [verificationSent, setVerificationSent] = useState(false)

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)
    setLoading(true)

    try {
      if (isSignUp) {
        if (!displayName) {
          setErrorMsg('Please specify a display name.')
          setLoading(false)
          return
        }
        const { error, needsVerification } = await signUp(email, password, displayName)
        if (error) {
          setErrorMsg(error.message || 'Failed to sign up.')
        } else if (needsVerification) {
          setVerificationSent(true)
        } else {
          // Direct login or mock success
          navigate('/dashboard')
        }
      } else {
        const { error } = await signIn(email, password)
        if (error) {
          setErrorMsg(error.message || 'Invalid credentials or login failure.')
        } else {
          navigate('/dashboard')
        }
      }
    } catch (err: any) {
      console.error(err)
      setErrorMsg(err.message || 'An unexpected error occurred.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex relative overflow-hidden">
      {/* Background blobs */}
      <div className="absolute top-[-20%] right-[-20%] w-[60%] h-[60%] bg-purple-500/10 dark:bg-purple-500/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-500/10 dark:bg-indigo-500/5 blur-[100px] rounded-full pointer-events-none" />

      {/* LEFT PANEL: PROMOTIONAL VISUALS (DESKTOP ONLY) */}
      <div className="hidden lg:flex flex-col justify-between w-[45%] bg-slate-900 text-white p-12 relative overflow-hidden border-r border-slate-800">
        <div className="absolute inset-0 bg-gradient-primary opacity-5 mix-blend-color-dodge pointer-events-none" />
        <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-purple-600/20 blur-[130px] rounded-full" />
        
        {/* LOGO */}
        <div className="flex items-center gap-2.5 relative z-10">
          <div className="h-10 w-10 rounded-xl bg-gradient-primary flex items-center justify-center text-white font-bold">
            <DollarSign className="h-5 w-5" />
          </div>
          <span className="font-extrabold text-xl tracking-tight">Finity<span className="text-primary">.ai</span></span>
        </div>

        {/* QUOTE / COPY */}
        <div className="space-y-6 relative z-10 max-w-md">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-semibold text-purple-300">
            <Sparkles className="h-3.5 w-3.5" /> AI Wealth Guidance
          </div>
          <h2 className="text-3xl md:text-4xl font-extrabold leading-tight">
            "Budgeting isn't about restricting spending. It is about aligning your funds with what matters."
          </h2>
          <p className="text-slate-400 text-sm">
            Finity analyzes transaction patterns to recommend specific goals and alert you before you exceed them, giving you structural clarity on your path to financial freedom.
          </p>
        </div>

        {/* FOOTER */}
        <div className="flex justify-between items-center text-xs text-slate-500 relative z-10 border-t border-slate-800/80 pt-6">
          <p>Powered by Supabase Security & Gemini AI</p>
          <div className="flex gap-4">
            <span className="flex items-center gap-1"><LockKeyhole className="h-3 w-3" /> Encrypted</span>
          </div>
        </div>
      </div>

      {/* RIGHT PANEL: AUTH FORMS */}
      <div className="flex-1 flex items-center justify-center p-6 md:p-12 relative z-10">
        <div className="w-full max-w-md">
          {/* MOBILE LOGO DISPLAY */}
          <div className="flex lg:hidden items-center gap-2.5 mb-8 justify-center">
            <div className="h-10 w-10 rounded-xl bg-gradient-primary flex items-center justify-center text-white font-bold">
              <DollarSign className="h-5 w-5" />
            </div>
            <span className="font-extrabold text-xl tracking-tight">Finity<span className="text-primary">.ai</span></span>
          </div>

          {/* VERIFICATION SENT VIEW */}
          {verificationSent ? (
            <div className="glass-card rounded-3xl p-8 border border-emerald-500/20 text-center shadow-xl">
              <div className="h-16 w-16 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h2 className="text-2xl font-extrabold mb-3">Check your email</h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm mb-6 leading-relaxed">
                We sent an email verification link to <span className="font-bold text-slate-850 dark:text-white">{email}</span>. 
                Please click the link in your email to complete registration and log in.
              </p>
              <button
                onClick={() => {
                  setVerificationSent(false)
                  setIsSignUp(false)
                }}
                className="w-full py-3.5 rounded-xl font-bold bg-primary text-white hover:opacity-95 text-sm"
              >
                Back to Sign In
              </button>
            </div>
          ) : (
            <div className="glass-card rounded-3xl p-8 shadow-xl">
              {/* Header Title */}
              <div className="mb-8">
                <h3 className="text-2xl font-extrabold tracking-tight">
                  {isSignUp ? 'Create your account' : 'Welcome back'}
                </h3>
                <p className="text-xs text-slate-400 mt-1.5 font-medium">
                  {!isSupabaseConfigured && (
                    <span className="text-amber-500 dark:text-amber-400 font-bold block mb-1">
                      ⚠️ running offline in Mock-Auth mode (Any credentials work).
                    </span>
                  )}
                  {isSignUp ? 'Start automating your finance management.' : 'Log in to view your financial snapshot.'}
                </p>
              </div>

              {/* Error messages */}
              {errorMsg && (
                <div className="p-4 mb-6 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs flex gap-2.5 items-start">
                  <ShieldAlert className="h-4.5 w-4.5 shrink-0" />
                  <p className="leading-relaxed">{errorMsg}</p>
                </div>
              )}

              {/* Auth Form */}
              <form onSubmit={handleAuthSubmit} className="space-y-4">
                {isSignUp && (
                  <div>
                    <label className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1.5">
                      Display Name
                    </label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Alex WealthBuilder"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        className="w-full pl-11 pr-4 py-3 bg-slate-100/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-slate-900 dark:text-slate-100"
                        required
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
                    <input
                      type="email"
                      placeholder="alex@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-11 pr-4 py-3 bg-slate-100/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-slate-900 dark:text-slate-100"
                      required
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-xs text-slate-400 font-bold uppercase tracking-wider">
                      Password
                    </label>
                    {!isSignUp && (
                      <a href="#" className="text-xs text-primary hover:underline font-bold">
                        Forgot?
                      </a>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-11 pr-4 py-3 bg-slate-100/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-slate-900 dark:text-slate-100"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-4 py-3.5 rounded-xl font-bold bg-primary hover:opacity-95 text-white flex items-center justify-center gap-1.5 text-sm shadow-lg shadow-primary/20 transition-all hover:scale-[1.01] disabled:opacity-60"
                >
                  {loading ? (
                    <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      {isSignUp ? 'Create Account' : 'Sign In'}
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>

              {/* Toggle signup/signin link */}
              <div className="mt-8 text-center text-xs text-slate-400 font-medium">
                {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
                <button
                  onClick={() => {
                    setIsSignUp(!isSignUp)
                    setErrorMsg(null)
                  }}
                  className="text-primary hover:underline font-extrabold ml-1"
                >
                  {isSignUp ? 'Sign In' : 'Sign Up'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
