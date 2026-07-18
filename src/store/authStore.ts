import { create } from 'zustand'
import { Profile } from '../types'
import { supabase, isSupabaseConfigured } from '../services/supabase'

interface AuthState {
  user: Profile | null
  loading: boolean
  customAPIKey: string | null
  initialize: () => Promise<void>
  signIn: (email: string, password: string) => Promise<{ error: any }>
  signUp: (email: string, password: string, displayName: string) => Promise<{ error: any; needsVerification?: boolean }>
  signOut: () => Promise<void>
  updateProfile: (updates: Partial<Profile>) => Promise<{ error: any }>
  setCustomAPIKey: (key: string | null) => void
}

const MOCK_USER_PROFILE: Profile = {
  id: 'usr-mock-123',
  email: 'user@finance.ai',
  display_name: 'Alex WealthBuilder',
  avatar_url: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Alex',
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString()
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  loading: true,
  customAPIKey: localStorage.getItem('user_custom_gemini_key'),

  initialize: async () => {
    set({ loading: true })

    if (!isSupabaseConfigured || !supabase) {
      // Offline mode: check if we have a saved mock user session
      const savedMockUser = localStorage.getItem('mock_user_profile')
      if (savedMockUser) {
        set({ user: JSON.parse(savedMockUser), loading: false })
      } else {
        // Start logged out by default to force auth page interaction
        set({ user: null, loading: false })
      }
      return
    }

    try {
      // Real Supabase Auth initialization
      const { data: { session } } = await supabase.auth.getSession()

      if (session?.user) {
        // Fetch profile
        const { data: profile, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single()

        if (!error && profile) {
          set({ user: profile as Profile })
        } else {
          // If profile fetch fails, build from session user meta
          const tempProfile: Profile = {
            id: session.user.id,
            email: session.user.email || '',
            display_name: session.user.user_metadata?.display_name || '',
            avatar_url: session.user.user_metadata?.avatar_url || '',
            created_at: session.user.created_at,
            updated_at: new Date().toISOString()
          }
          set({ user: tempProfile })
        }
      }

      // Listen to auth changes
      supabase!.auth.onAuthStateChange(async (_event, session) => {
        if (session?.user) {
          const { data: profile } = await supabase!
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single()

          set({ user: (profile as Profile) || null })
        } else {
          set({ user: null })
        }
      })
    } catch (err) {
      console.error('Failed to initialize auth:', err)
    } finally {
      set({ loading: false })
    }
  },

  signIn: async (email, password) => {
    if (!isSupabaseConfigured || !supabase) {
      // Local Mock signin
      const mockUser: Profile = {
        id: 'usr-mock-123',
        email: email,
        display_name: email.split('@')[0],
        avatar_url: `https://api.dicebear.com/7.x/adventurer/svg?seed=${email.split('@')[0]}`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
      localStorage.setItem('mock_user_profile', JSON.stringify(mockUser))
      set({ user: mockUser })
      return { error: null }
    }

    const { error } = await supabase.auth.signInWithPassword({ email, password })
    return { error }
  },

  signUp: async (email, password, displayName) => {
    if (!isSupabaseConfigured || !supabase) {
      // Local Mock signup
      const mockUser: Profile = {
        id: `usr-mock-${Date.now()}`,
        email: email,
        display_name: displayName,
        avatar_url: `https://api.dicebear.com/7.x/adventurer/svg?seed=${displayName}`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
      localStorage.setItem('mock_user_profile', JSON.stringify(mockUser))
      set({ user: mockUser })
      return { error: null, needsVerification: false }
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          display_name: displayName,
          avatar_url: `https://api.dicebear.com/7.x/adventurer/svg?seed=${displayName}`
        }
      }
    })

    // Supabase usually requires email verification by default
    const needsVerification = data.user !== null && data.session === null

    return { error, needsVerification }
  },

  signOut: async () => {
    if (!isSupabaseConfigured || !supabase) {
      localStorage.removeItem('mock_user_profile')
      set({ user: null })
      return
    }

    await supabase.auth.signOut()
    set({ user: null })
  },

  updateProfile: async (updates) => {
    const currentUser = get().user
    if (!currentUser) return { error: 'No authenticated user' }

    if (!isSupabaseConfigured || !supabase) {
      const updated = { ...currentUser, ...updates, updated_at: new Date().toISOString() }
      localStorage.setItem('mock_user_profile', JSON.stringify(updated))
      set({ user: updated })
      return { error: null }
    }

    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', currentUser.id)
      .select('*')
      .single()

    if (!error && data) {
      set({ user: data as Profile })
    }

    return { error }
  },

  setCustomAPIKey: (key) => {
    if (key) {
      localStorage.setItem('user_custom_gemini_key', key)
    } else {
      localStorage.removeItem('user_custom_gemini_key')
    }
    set({ customAPIKey: key })
  }
}))
