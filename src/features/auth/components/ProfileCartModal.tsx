import {
  ArrowRight,
  Calendar,
  LogOut,
  Mail,
  Plane,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  User,
  X,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { useAuth } from '@/features/auth/useAuth'
import { navigate } from '@/lib/hashRoute'

/** Frosted-glass Account Profile & Backend Ticket Cart dialog opened from the top-right avatar pill. */
export function ProfileCartModal() {
  const {
    user,
    bookings,
    accountModalOpen,
    accountTab: tab,
    setAccountTab: setTab,
    closeProfile,
    logout,
    removeTicket,
  } = useAuth()
  const [removingRef, setRemovingRef] = useState<string | null>(null)

  useEffect(() => {
    if (!accountModalOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeProfile()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [accountModalOpen, closeProfile])

  if (!accountModalOpen || !user) return null

  const memberSince = new Date(user.createdAt).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Account profile and booked ticket cart"
      onClick={(event) => {
        if (event.target === event.currentTarget) closeProfile()
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#181A1F]/45 p-3 sm:p-5 backdrop-blur-[10px]"
    >
      <div className="w-full max-w-[640px] max-h-[88vh] flex flex-col overflow-hidden rounded-[26px] border border-white/80 bg-[#F4F6F9]/94 text-[#181A1F] shadow-[0_32px_80px_-20px_rgba(15,23,42,0.45)] backdrop-blur-[28px]">
        {/* Dark Etihad Account Header */}
        <div
          className="px-5 sm:px-6 py-5 text-white flex items-center justify-between gap-4"
          style={{
            background:
              'linear-gradient(135deg, #2A3945 0%, #1D2730 55%, #161A20 100%)',
          }}
        >
          <div className="flex items-center gap-3.5 min-w-0">
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.name}
                className="h-12 w-12 shrink-0 rounded-full object-cover border-2 border-white/90 shadow-md"
              />
            ) : (
              <span className="h-12 w-12 shrink-0 rounded-full bg-[#C9D5E6] border-2 border-white/90 text-[#1E2A35] text-[15px] font-bold flex items-center justify-center shadow-md">
                {user.initials}
              </span>
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-[18px] font-semibold tracking-[-0.02em] text-white truncate">
                  {user.name}
                </h2>
                <span className="rounded-full bg-[#B68B4E]/25 border border-[#D8B986]/50 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#F2DEC0]">
                  Etihad Guest
                </span>
              </div>
              <p className="mt-0.5 text-[12.5px] text-white/75 truncate">{user.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void logout()}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/12 hover:bg-white/20 border border-white/20 px-3 py-1.5 text-[12px] font-medium text-white transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
            <button
              type="button"
              aria-label="Close profile dialog"
              onClick={closeProfile}
              className="h-8 w-8 rounded-full bg-white/12 hover:bg-white/20 border border-white/20 flex items-center justify-center text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Profile / Cart Tabs */}
        <div className="px-5 sm:px-6 pt-4">
          <div
            role="tablist"
            aria-label="Profile sections"
            className="grid grid-cols-2 rounded-full bg-white/75 border border-white p-1 shadow-xs"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'profile'}
              onClick={() => setTab('profile')}
              className={`h-9 rounded-full text-[13px] font-medium inline-flex items-center justify-center gap-2 transition-all cursor-pointer ${
                tab === 'profile'
                  ? 'bg-[#181A1F] text-white shadow-sm'
                  : 'text-slate-600 hover:text-[#181A1F]'
              }`}
            >
              <User className="h-3.5 w-3.5" />
              <span>My Profile</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={tab === 'cart'}
              onClick={() => setTab('cart')}
              className={`h-9 rounded-full text-[13px] font-medium inline-flex items-center justify-center gap-2 transition-all cursor-pointer ${
                tab === 'cart'
                  ? 'bg-[#181A1F] text-white shadow-sm'
                  : 'text-slate-600 hover:text-[#181A1F]'
              }`}
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>My Cart</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10.5px] font-semibold tabular-nums ${
                  tab === 'cart'
                    ? 'bg-white/20 text-white'
                    : 'bg-[#2A3945]/10 text-[#2A3945]'
                }`}
              >
                {bookings.length}
              </span>
            </button>
          </div>
        </div>

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-4 space-y-4">
          {tab === 'profile' ? (
            <>
              <div className="rounded-[20px] border border-white bg-white/75 p-4 space-y-3 shadow-xs">
                <h3 className="text-[14px] font-semibold text-[#181A1F]">
                  Account details
                </h3>
                <dl className="divide-y divide-slate-200/75 text-[13px]">
                  <div className="flex items-center justify-between py-2.5 gap-4">
                    <dt className="flex items-center gap-2 text-slate-600">
                      <User className="h-3.5 w-3.5 text-[#2A3945]" />
                      Full name
                    </dt>
                    <dd className="font-medium text-[#181A1F]">{user.name}</dd>
                  </div>
                  <div className="flex items-center justify-between py-2.5 gap-4">
                    <dt className="flex items-center gap-2 text-slate-600">
                      <Mail className="h-3.5 w-3.5 text-[#2A3945]" />
                      Registered email
                    </dt>
                    <dd className="font-medium text-[#181A1F] truncate">{user.email}</dd>
                  </div>
                  <div className="flex items-center justify-between py-2.5 gap-4">
                    <dt className="flex items-center gap-2 text-slate-600">
                      <Calendar className="h-3.5 w-3.5 text-[#2A3945]" />
                      Member since
                    </dt>
                    <dd className="font-medium text-[#181A1F]">{memberSince}</dd>
                  </div>
                  <div className="flex items-center justify-between py-2.5 gap-4">
                    <dt className="flex items-center gap-2 text-slate-600">
                      <ShieldCheck className="h-3.5 w-3.5 text-[#00837B]" />
                      Session status
                    </dt>
                    <dd className="inline-flex items-center gap-1.5 font-medium text-[#00837B]">
                      <span className="h-2 w-2 rounded-full bg-[#00837B]" />
                      Active session
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="rounded-[20px] border border-white bg-white/75 p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
                <div>
                  <p className="text-[14px] font-semibold text-[#181A1F]">
                    Saved tickets in cart: {bookings.length}
                  </p>
                  <p className="mt-0.5 text-[12.5px] text-slate-600">
                    All flights you confirm or hold stay saved here across visits.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTab('cart')}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#181A1F] hover:bg-[#2A3945] px-4 py-2 text-[12.5px] font-medium text-white transition-colors cursor-pointer"
                >
                  <span>Open cart</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </>
          ) : bookings.length === 0 ? (
            <div className="rounded-[20px] border border-white bg-white/75 px-5 py-10 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#2A3945]/10 text-[#2A3945]">
                <ShoppingBag className="h-5 w-5" />
              </span>
              <h3 className="mt-3 text-[16px] font-semibold text-[#181A1F]">
                Your ticket cart is empty
              </h3>
              <p className="mt-1 text-[13px] text-slate-600 max-w-[36ch] mx-auto">
                Once you confirm or hold a booking, your ticket will appear here whenever you return.
              </p>
              <button
                type="button"
                onClick={() => {
                  closeProfile()
                  navigate('#booking')
                }}
                className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#181A1F] hover:bg-[#2A3945] px-5 py-2.5 text-[13px] font-medium text-white transition-colors cursor-pointer"
              >
                <Plane className="h-3.5 w-3.5" />
                <span>Book a flight</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {bookings.map((ticket) => (
                <article
                  key={ticket.bookingRef}
                  className="rounded-[20px] border border-white bg-white/80 p-4 shadow-xs space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[15px] font-semibold text-[#181A1F]">
                          {ticket.routeTitle}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${
                            ticket.status === 'held'
                              ? 'bg-[#B68B4E]/15 text-[#8E6936]'
                              : 'bg-[#00837B]/12 text-[#00837B]'
                          }`}
                        >
                          {ticket.status === 'held' ? 'Held · 24h' : 'Confirmed'}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[12px] text-slate-600">
                        Ref{' '}
                        <strong className="font-semibold tracking-[0.06em] text-[#181A1F]">
                          {ticket.bookingRef}
                        </strong>{' '}
                        · Booked{' '}
                        {new Date(ticket.createdAt).toLocaleDateString('en-GB', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <span className="text-[15.5px] font-bold text-[#181A1F] tabular-nums">
                        {ticket.totalDisplay}
                      </span>
                      <button
                        type="button"
                        aria-label={`Remove booking ${ticket.bookingRef}`}
                        disabled={removingRef === ticket.bookingRef}
                        onClick={async () => {
                          setRemovingRef(ticket.bookingRef)
                          try {
                            await removeTicket(ticket.bookingRef)
                          } finally {
                            setRemovingRef(null)
                          }
                        }}
                        className="h-8 w-8 rounded-full bg-slate-100 hover:bg-[#A33A1B]/12 text-slate-500 hover:text-[#A33A1B] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2 border-t border-slate-200/75 pt-2.5">
                    {ticket.payload.legs.map((leg, idx) => (
                      <div
                        key={`${leg.fromCode}-${leg.toCode}-${idx}`}
                        className="flex flex-wrap items-center justify-between gap-2 text-[12.5px]"
                      >
                        <div className="flex items-center gap-2 font-medium text-[#181A1F]">
                          <span className="tabular-nums">{leg.departTime}</span>
                          <span>{leg.fromCode}</span>
                          <ArrowRight className="h-3 w-3 text-[#B68B4E]" />
                          <span className="tabular-nums">{leg.arriveTime}</span>
                          <span>{leg.toCode}</span>
                          <span className="text-slate-500 font-normal">({leg.date})</span>
                        </div>
                        <span className="text-slate-600">
                          {leg.cabin} {leg.brandName} · {leg.flightNumbers.join(' / ')}
                        </span>
                      </div>
                    ))}
                  </div>

                  {ticket.payload.guests.length > 0 && (
                    <div className="border-t border-slate-200/75 pt-2 text-[12px] text-slate-600 flex flex-wrap gap-x-4 gap-y-1">
                      <span>Guests: {ticket.payload.guests.join(', ')}</span>
                      {ticket.payload.seats.flat().length > 0 && (
                        <span>
                          Seats: {ticket.payload.seats.map((row) => row.join(', ')).join(' / ')}
                        </span>
                      )}
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
