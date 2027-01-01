import { createContext, useContext } from 'react'

export interface AuthUser {
  id: number
  name: string
  initials: string
  email: string
  avatarUrl: string | null
  createdAt: string
}

export interface SavedLegSummary {
  fromCity: string
  fromCode: string
  toCity: string
  toCode: string
  date: string
  departTime: string
  arriveTime: string
  cabin: string
  brandName: string
  flightNumbers: string[]
}

export interface SavedTicketPayload {
  legs: SavedLegSummary[]
  guests: string[]
  seats: string[][]
  totalDisplay: string
  currency: string
  method: 'card' | 'hold'
}

export interface SavedTicket {
  bookingRef: string
  status: 'confirmed' | 'held'
  tripType: string
  routeTitle: string
  totalDisplay: string
  currency: string
  createdAt: string
  payload: SavedTicketPayload
}

export interface AuthContextValue {
  user: AuthUser | null
  loading: boolean
  skippedLogin: boolean
  bookings: SavedTicket[]
  accountModalOpen: boolean
  accountTab: 'profile' | 'cart'
  setAccountTab: (tab: 'profile' | 'cart') => void
  openProfile: (tab?: 'profile' | 'cart') => void
  closeProfile: () => void
  skipLogin: () => void
  openAuthScreen: () => void
  login: (email: string, password: string, rememberMe?: boolean) => Promise<void>
  register: (
    name: string,
    email: string,
    password: string,
    avatarUrl?: string | null,
    rememberMe?: boolean,
  ) => Promise<void>
  logout: () => Promise<void>
  saveTicket: (input: {
    bookingRef: string
    status: 'card' | 'hold'
    tripType: string
    routeTitle: string
    totalDisplay: string
    currency: string
    payload: SavedTicketPayload
  }) => Promise<SavedTicket | null>
  removeTicket: (bookingRef: string) => Promise<void>
  refreshCart: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
