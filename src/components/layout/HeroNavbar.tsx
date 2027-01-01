import { Menu, Navigation, ShoppingBag, User, X } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '@/features/auth/useAuth'
import { navigate } from '@/lib/hashRoute'

const HERO_NAV_ITEMS = [
  { label: 'Explore', href: '#/plan' },
  { label: 'Manage Booking', href: '#/manage' },
  { label: 'Support', href: '#/help' },
] as const

export function HeroNavbar() {
  const { user, bookings, openProfile } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <header className="relative z-30 w-full px-5 sm:px-8 lg:px-12 pt-5 sm:pt-7">
      <nav
        aria-label="Hero Navigation"
        className="mx-auto max-w-[1620px] flex items-center justify-between gap-4"
      >
        {/* Top-Left Etihad Beyond Borders Brand Pill */}
        <a
          href="#top"
          aria-label="Etihad Beyond Borders Home"
          className="inline-flex items-center rounded-full bg-[#2A3945] px-3.5 py-1.5 shadow-[0_8px_20px_-6px_rgba(42,57,69,0.5)] ring-1 ring-white/45 transition-transform duration-300 hover:scale-[1.03] focus:outline-none overflow-hidden"
        >
          <img
            src="/images/etihad-logo.png"
            alt="Etihad — Beyond Borders"
            className="h-7 sm:h-8 w-auto object-contain select-none"
          />
        </a>

        {/* Minimal Center Navigation */}
        <ul className="hidden md:flex items-center gap-1 rounded-full studio-glass-pill px-2 py-1">
          {HERO_NAV_ITEMS.map((item) => (
            <li key={item.label}>
              <a
                href={item.href}
                className="px-4 py-1.5 rounded-full text-[13.5px] font-medium text-[#4A505C] hover:text-[#181A1F] hover:bg-white/60 transition-colors duration-200 inline-block"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        {/* Top-Right Profile Avatar & Minimal Route Action */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-full studio-glass-pill p-1">
            <button
              type="button"
              onClick={() => openProfile('profile')}
              aria-label={user ? 'Open passenger profile' : 'Sign in'}
              title={user ? `${user.name} · Open profile` : 'Sign in to Etihad Guest'}
              className="h-8 w-8 rounded-full overflow-hidden bg-gradient-to-br from-[#d8e0ec] to-[#9fb0c9] flex items-center justify-center text-[11.5px] font-semibold text-[#181A1F] ring-1 ring-white/80 cursor-pointer"
            >
              {user?.avatarUrl ? (
                <img src={user.avatarUrl} alt={user.name} className="h-full w-full object-cover" />
              ) : user ? (
                user.initials
              ) : (
                <User className="h-3.5 w-3.5" strokeWidth={1.9} />
              )}
            </button>
            <button
              type="button"
              onClick={() => openProfile('cart')}
              aria-label={`Open ticket cart (${bookings.length} saved)`}
              title="My Ticket Cart"
              className="relative h-8 w-8 rounded-full bg-white/80 hover:bg-white flex items-center justify-center text-[#181A1F] transition-colors cursor-pointer"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              {bookings.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[14px] h-[14px] rounded-full bg-[#00837B] px-1 text-[9px] font-bold text-white flex items-center justify-center tabular-nums">
                  {bookings.length}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => navigate('#top')}
              aria-label="Return to flight search"
              title="Flight search"
              className="h-8 w-8 rounded-full bg-white/80 hover:bg-white flex items-center justify-center text-[#181A1F] transition-colors cursor-pointer"
            >
              <Navigation className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'}
            className="md:hidden h-9 w-9 rounded-full studio-glass-pill flex items-center justify-center text-[#181A1F]"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      {mobileOpen ? (
        <div className="mt-3 mx-auto max-w-[1360px] rounded-[22px] studio-glass-panel p-3 md:hidden">
          <ul className="flex flex-col gap-1">
            {HERO_NAV_ITEMS.map((item) => (
              <li key={item.label}>
                <a
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="block px-4 py-2.5 rounded-xl text-[14px] font-medium text-[#181A1F] hover:bg-white/60"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </header>
  )
}
