import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { supabase } from '@/config/supabase'
import type { Profile } from '@/types'

interface AuthState {
  user: Profile | null
  session: { access_token: string } | null
  isLoading: boolean
  setUser: (user: Profile | null) => void
  setSession: (session: { access_token: string } | null) => void
  setLoading: (v: boolean) => void
  signOut: () => Promise<void>
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      session: null,
      isLoading: true,
      setUser: (user) => set({ user }),
      setSession: (session) => set({ session }),
      setLoading: (isLoading) => set({ isLoading }),
      signOut: async () => {
        // 1. Nuke state immediately so UI reacts instantly (Optimistic Logout)
        set({ user: null, session: null })
        localStorage.removeItem('bengkelin-auth')

        try {
          // 2. Call Supabase signout with a strict timeout so it doesn't hang forever
          const signOutPromise = supabase.auth.signOut()
          const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error('Signout timeout')), 2000))
          await Promise.race([signOutPromise, timeoutPromise])
        } catch (e) {
          console.warn('Sign out warning:', e)
        }

        // 3. Clear Supabase default token storage reliably
        Object.keys(localStorage).forEach((key) => {
          if (key.startsWith('sb-') && key.endsWith('-auth-token')) {
            localStorage.removeItem(key)
          }
        })
      },
    }),
    {
      name: 'bengkelin-auth',
      partialize: (s) => ({ user: s.user }),
    }
  )
)
