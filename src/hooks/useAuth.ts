import { useEffect } from 'react'
import { supabase } from '@/config/supabase'
import { useAuthStore } from '@/stores/authStore'
import type { Profile } from '@/types'

export function useAuth() {
  const { user, session, isLoading, setUser, setSession, setLoading, signOut } = useAuthStore()

  useEffect(() => {
    let mounted = true

    async function fetchProfileWithTimeout(userId: string) {
      try {
        const profilePromise = supabase.from('profiles').select('*').eq('id', userId).single()
        const timeoutPromise = new Promise<{data: any, error: any}>((_, reject) => setTimeout(() => reject(new Error('Profile timeout')), 4000))
        
        const { data, error } = await Promise.race([profilePromise, timeoutPromise])
        if (error) throw error
        if (data && mounted) setUser(data as Profile)
      } catch (err) {
        console.error('Fetch profile error:', err)
        // If profile fetch fails, we still have a session, but user is null.
        // The app might be stuck. We can force a signout or retry.
      }
    }

    async function initAuth() {
      try {
        const sessionPromise = supabase.auth.getSession()
        const timeoutPromise = new Promise<{data: any, error: any}>((_, reject) => setTimeout(() => reject(new Error('Session timeout')), 3000))
        const { data: { session } } = await Promise.race([sessionPromise, timeoutPromise])
        
        if (!mounted) return

        if (session) {
          setSession(session as never)
          await fetchProfileWithTimeout(session.user.id)
        } else {
          setSession(null)
          setUser(null)
        }
      } catch (err) {
        console.error('Auth init error:', err)
      } finally {
        if (mounted) setLoading(false)
      }
    }

    initAuth()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (!mounted) return
        
        setSession(session as never)
        if (session?.user) {
          if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
            await fetchProfileWithTimeout(session.user.id)
          }
        } else {
          setUser(null)
        }
        if (mounted) setLoading(false)
      }
    )

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  return { user, session, isLoading, signOut }
}
