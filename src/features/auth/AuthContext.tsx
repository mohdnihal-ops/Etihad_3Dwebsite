import { useCallback, useEffect, useState, type ReactNode } from 'react'
import {
  AuthContext,
  type AuthUser,
  type SavedTicket,
  type SavedTicketPayload,
} from './useAuth'

const SKIP_STORAGE_KEY = 'etihad_guest_browse_skipped'

async function apiJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    credentials: 'include',
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  })
  const data = (await res.json().catch(() => ({}))) as T & { error?: string }
  if (!res.ok) {
    throw new Error(data.error ?? `Request failed (${res.status})`)
  }
  return data
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [skippedLogin, setSkippedLogin] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(SKIP_STORAGE_KEY) === '1'
    } catch {
      return false
    }
  })
  const [bookings, setBookings] = useState<SavedTicket[]>([])
  const [accountModalOpen, setAccountModalOpen] = useState(false)
  const [accountTab, setAccountTab] = useState<'profile' | 'cart'>('profile')

  const refreshCart = useCallback(async () => {
    try {
      const data = await apiJson<{ bookings: SavedTicket[] }>('/api/cart')
      setBookings(data.bookings)
    } catch {
      setBookings([])
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const me = await apiJson<{ user: AuthUser }>('/api/auth/me')
        if (cancelled) return
        setUser(me.user)
        const cart = await apiJson<{ bookings: SavedTicket[] }>('/api/cart')
        if (!cancelled) setBookings(cart.bookings)
      } catch {
        if (!cancelled) {
          setUser(null)
          setBookings([])
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const login = useCallback(
    async (email: string, password: string, rememberMe = true) => {
      const data = await apiJson<{ user: AuthUser }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password, rememberMe }),
      })
      try {
        window.sessionStorage.removeItem(SKIP_STORAGE_KEY)
      } catch {}
      setSkippedLogin(false)
      setUser(data.user)
      await refreshCart()
    },
    [refreshCart],
  )

  const register = useCallback(
    async (
      name: string,
      email: string,
      password: string,
      avatarUrl: string | null = null,
      rememberMe = true,
    ) => {
      const data = await apiJson<{ user: AuthUser }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password, avatarUrl, rememberMe }),
      })
      try {
        window.sessionStorage.removeItem(SKIP_STORAGE_KEY)
      } catch {}
      setSkippedLogin(false)
      setUser(data.user)
      setBookings([])
    },
    [],
  )

  const logout = useCallback(async () => {
    try {
      await apiJson<{ ok: boolean }>('/api/auth/logout', { method: 'POST' })
    } finally {
      try {
        window.sessionStorage.removeItem(SKIP_STORAGE_KEY)
      } catch {}
      setAccountModalOpen(false)
      setSkippedLogin(false)
      setUser(null)
      setBookings([])
    }
  }, [])

  const skipLogin = useCallback(() => {
    try {
      window.sessionStorage.setItem(SKIP_STORAGE_KEY, '1')
    } catch {}
    setSkippedLogin(true)
  }, [])

  const openAuthScreen = useCallback(() => {
    try {
      window.sessionStorage.removeItem(SKIP_STORAGE_KEY)
    } catch {}
    setAccountModalOpen(false)
    setSkippedLogin(false)
  }, [])

  const saveTicket = useCallback(
    async (input: {
      bookingRef: string
      status: 'card' | 'hold'
      tripType: string
      routeTitle: string
      totalDisplay: string
      currency: string
      payload: SavedTicketPayload
    }): Promise<SavedTicket | null> => {
      try {
        const data = await apiJson<{ booking: SavedTicket }>('/api/cart', {
          method: 'POST',
          body: JSON.stringify(input),
        })
        setBookings((prev) => [
          data.booking,
          ...prev.filter((item) => item.bookingRef !== data.booking.bookingRef),
        ])
        return data.booking
      } catch {
        return null
      }
    },
    [],
  )

  const removeTicket = useCallback(async (bookingRef: string) => {
    await apiJson<{ ok: boolean }>(`/api/cart/${encodeURIComponent(bookingRef)}`, {
      method: 'DELETE',
    })
    setBookings((prev) => prev.filter((item) => item.bookingRef !== bookingRef))
  }, [])

  const openProfile = useCallback(
    (tab: 'profile' | 'cart' = 'profile') => {
      if (!user) {
        openAuthScreen()
        return
      }
      setAccountTab(tab)
      setAccountModalOpen(true)
    },
    [user, openAuthScreen],
  )

  const closeProfile = useCallback(() => {
    setAccountModalOpen(false)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        skippedLogin,
        bookings,
        accountModalOpen,
        accountTab,
        setAccountTab,
        openProfile,
        closeProfile,
        skipLogin,
        openAuthScreen,
        login,
        register,
        logout,
        saveTicket,
        removeTicket,
        refreshCart,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
