import { useEffect, useState } from 'react'
import { Menu, User, X } from 'lucide-react'
import { GlassButton } from '@/components/ui/GlassButton'

const NAV_LINKS = [
  { label: 'Book', href: '#book' },
  { label: 'Destinations', href: '#destinations' },
  { label: 'Cabins', href: '#cabins' },
  { label: 'Terminals', href: '#terminals' },
] as const

export function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className="fixed top-0 inset-x-0 z-50 px-4 sm:px-6 lg:px-8 pt-4 pointer-events-none">
      <div className="mx-auto max-w-[1280px] pointer-events-auto">
        <nav
          aria-label="Primary Navigation"
          className={`flex items-center justify-between rounded-full px-4 sm:px-6 h-14 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            scrolled
              ? 'glass-surface-strong shadow-[0_14px_40px_-12px_rgba(15,23,42,0.14)]'
              : 'glass-surface'
          }`}
        >
          {/* Minimalist Brand Emblem */}
          <a
            href="#top"
            className="flex items-center gap-2.5 text-slate-900 focus:outline-none"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#0071e3] to-[#3b82f6] text-white shadow-[0_4px_12px_rgba(0,113,227,0.35)]">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M3 16.5L21 7.5L13.5 19.5L11.2 13.8L3 16.5Z"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <span className="text-[15px] font-semibold tracking-[0.14em] uppercase text-slate-900">
              Meridian
            </span>
          </a>

          {/* Desktop Links */}
          <ul className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="px-4 py-1.5 rounded-full text-[13.5px] font-medium text-slate-600 hover:text-slate-950 hover:bg-white/70 transition-colors duration-200"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          {/* Right Utility Actions */}
          <div className="flex items-center gap-2">
            <a
              href="#book"
              className="hidden sm:inline-flex items-center px-3.5 py-1.5 text-[13.5px] font-medium text-slate-600 hover:text-slate-950 transition-colors"
            >
              Flight Status
            </a>
            <GlassButton
              variant="dark"
              size="sm"
              className="hidden sm:inline-flex"
              aria-label="Sign in to Meridian Account"
            >
              <User className="h-3.5 w-3.5" />
              <span>My Trips</span>
            </GlassButton>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              className="md:hidden inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/70 text-slate-800 border border-white/80"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </nav>

        {/* Mobile Drawer */}
        {mobileOpen ? (
          <div className="mt-2 rounded-[24px] glass-surface-strong p-4 md:hidden">
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-[15px] font-medium text-slate-800 hover:bg-white/80"
                >
                  {item.label}
                </a>
              ))}
              <div className="mt-2 pt-3 border-t border-slate-200/70 flex items-center justify-between gap-2">
                <span className="text-[13px] text-slate-500 px-2">
                  Meridian Miles
                </span>
                <GlassButton variant="primary" size="sm">
                  My Trips
                </GlassButton>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </header>
  )
}
