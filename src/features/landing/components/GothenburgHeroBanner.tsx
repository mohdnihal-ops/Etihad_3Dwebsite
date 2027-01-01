import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Navigation,
  Search,
  ShoppingBag,
  User,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useAuth } from '@/features/auth/useAuth'
import { navigate } from '@/lib/hashRoute'
import {
  HERO_CAROUSEL_SLIDES,
  type HeroCarouselSlide,
} from '@/features/landing/data/landingData'
import { gsap, MOTION_EASE } from '@/lib/gsap'

const REGIONS = [
  { code: 'IN', label: 'India · INR' },
  { code: 'AE', label: 'UAE · AED' },
  { code: 'GB', label: 'UK · GBP' },
  { code: 'US', label: 'USA · USD' },
]

const AUTO_ADVANCE_MS = 4500

interface GothenburgHeroBannerProps {
  onBookSlide: (slide: HeroCarouselSlide) => void
  onFocusDestinationSearch: () => void
}

export function GothenburgHeroBanner({
  onBookSlide,
  onFocusDestinationSearch,
}: GothenburgHeroBannerProps) {
  const { user, bookings, openProfile } = useAuth()
  const [regionCode, setRegionCode] = useState('IN')
  const [regionOpen, setRegionOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const copyRef = useRef<HTMLDivElement>(null)

  const totalSlides = HERO_CAROUSEL_SLIDES.length
  const currentSlide = HERO_CAROUSEL_SLIDES[activeIndex]

  useEffect(() => {
    if (isPaused) return
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % totalSlides)
    }, AUTO_ADVANCE_MS)

    return () => window.clearInterval(timer)
  }, [isPaused, totalSlides, activeIndex])

  useEffect(() => {
    if (!copyRef.current) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-slide-copy]',
        { y: 12, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          stagger: 0.055,
          ease: MOTION_EASE,
          clearProps: 'transform,opacity',
        },
      )
    }, copyRef)

    return () => ctx.revert()
  }, [activeIndex])

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + totalSlides) % totalSlides)
  }

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % totalSlides)
  }

  return (
    <div
      data-landing-reveal
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative overflow-hidden rounded-[26px] sm:rounded-[28px] min-h-[380px] sm:min-h-[430px] lg:min-h-[456px] border border-white/45 shadow-[0_24px_60px_-24px_rgba(15,23,42,0.34)] select-none"
    >
      {/* Cross-fading Photorealistic Hero Backgrounds */}
      {HERO_CAROUSEL_SLIDES.map((slide, idx) => {
        const active = idx === activeIndex
        return (
          <img
            key={slide.id}
            src={slide.imageUrl}
            alt={slide.imageAlt}
            className={`absolute inset-0 h-full w-full object-cover object-[center_45%] transition-all duration-700 ease-out ${
              active ? 'opacity-100 scale-100' : 'opacity-0 scale-[1.03]'
            }`}
          />
        )
      })}

      {/* Atmospheric Contrast Scrim (maintains crisp typography across all 5 destinations) */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(16,22,29,0.58) 0%, rgba(16,22,29,0.34) 48%, rgba(16,22,29,0.08) 100%), linear-gradient(180deg, rgba(12,18,24,0.20) 0%, rgba(12,18,24,0.08) 54%, rgba(12,18,24,0.46) 100%)',
        }}
      />

      {/* Top-Right Frosted Utility Pills */}
      <div className="absolute top-4 right-4 sm:top-5 sm:right-5 z-20 flex items-center gap-2.5">
        <div className="relative">
          <div className="flex items-center rounded-full bg-white/88 backdrop-blur-xl border border-white/95 shadow-[0_8px_24px_-8px_rgba(15,23,42,0.22)] px-2.5 py-1.5 gap-2">
            <button
              type="button"
              onClick={() => setRegionOpen((prev) => !prev)}
              aria-label="Select country and currency"
              className="flex items-center gap-1.5 text-[12px] font-semibold text-[#181A1F] cursor-pointer pr-1"
            >
              {regionCode === 'IN' ? (
                <span className="h-4 w-4 rounded-full overflow-hidden border border-black/10 shrink-0 flex flex-col">
                  <span className="h-1/3 w-full bg-[#FF9933]" />
                  <span className="h-1/3 w-full bg-white flex items-center justify-center">
                    <span className="h-1 w-1 rounded-full bg-[#000080]" />
                  </span>
                  <span className="h-1/3 w-full bg-[#138808]" />
                </span>
              ) : (
                <span className="h-4 w-4 rounded-full bg-[#2A3945] text-white text-[9px] flex items-center justify-center font-bold">
                  {regionCode}
                </span>
              )}
              <span>{regionCode}</span>
              <ChevronDown className="h-3 w-3 text-slate-500" />
            </button>

            <span className="h-3.5 w-px bg-slate-300/80" />

            <button
              type="button"
              onClick={onFocusDestinationSearch}
              aria-label="Search destinations"
              className="p-0.5 text-[#181A1F] hover:text-[#2A3945] transition-colors cursor-pointer"
            >
              <Search className="h-3.5 w-3.5" strokeWidth={2} />
            </button>
          </div>

          {regionOpen && (
            <div className="absolute right-0 mt-2 w-36 rounded-[14px] bg-white/95 backdrop-blur-xl border border-white shadow-[0_16px_36px_-10px_rgba(15,23,42,0.22)] p-1.5 z-30">
              {REGIONS.map((reg) => (
                <button
                  key={reg.code}
                  type="button"
                  onClick={() => {
                    setRegionCode(reg.code)
                    setRegionOpen(false)
                  }}
                  className={`w-full text-left px-2.5 py-1.5 rounded-[10px] text-[12px] font-medium transition-colors cursor-pointer ${
                    regionCode === reg.code
                      ? 'bg-[#2A3945] text-white'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {reg.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1 rounded-full bg-white/88 backdrop-blur-xl border border-white/95 shadow-[0_8px_24px_-8px_rgba(15,23,42,0.22)] p-1">
          <button
            type="button"
            onClick={() => openProfile('profile')}
            title={user ? `${user.name} · Open profile` : 'Sign in to Etihad Guest'}
            aria-label={user ? 'Open passenger profile' : 'Sign in'}
            className="h-7 w-7 rounded-full overflow-hidden bg-[#C9D5E6] hover:bg-[#BAC9DF] border border-white text-[#2A3945] text-[11px] font-semibold flex items-center justify-center transition-colors cursor-pointer"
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
            title="My Ticket Cart"
            aria-label={`Open ticket cart (${bookings.length} saved)`}
            className="relative h-7 w-7 rounded-full hover:bg-white flex items-center justify-center text-[#181A1F] transition-colors cursor-pointer"
          >
            <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.85} />
            {bookings.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[14px] h-[14px] rounded-full bg-[#00837B] px-1 text-[9px] font-bold text-white flex items-center justify-center tabular-nums">
                {bookings.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => navigate('#/flight-status')}
            title="Flight status & routes"
            aria-label="Flight status and routes"
            className="h-7 w-7 rounded-full hover:bg-white flex items-center justify-center text-[#181A1F] transition-colors cursor-pointer"
          >
            <Navigation className="h-3.5 w-3.5" strokeWidth={1.85} />
          </button>
        </div>
      </div>

      {/* Animated Slide Message Content */}
      <div
        ref={copyRef}
        className="relative z-10 px-6 sm:px-11 lg:px-14 pt-16 sm:pt-20 pb-24 sm:pb-28 max-w-3xl"
      >
        <span
          data-slide-copy
          className={`block mb-2 text-[11px] sm:text-[12px] font-semibold uppercase tracking-[0.2em] drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)] ${
            currentSlide.badgeTone === 'teal'
              ? 'text-[#E8CA8C]'
              : 'text-white/88'
          }`}
        >
          {currentSlide.badge}
        </span>

        <h1
          data-slide-copy
          className="text-[30px] sm:text-[42px] lg:text-[48px] font-medium tracking-[-0.025em] leading-[1.08] text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.28)]"
        >
          {currentSlide.headline}
        </h1>

        <p
          data-slide-copy
          className="mt-2.5 text-[14px] sm:text-[15.5px] text-white/92 font-normal tracking-[-0.005em] drop-shadow-[0_2px_12px_rgba(0,0,0,0.3)]"
        >
          {currentSlide.subtitle}
        </p>

        <div data-slide-copy>
          <button
            type="button"
            onClick={() => onBookSlide(currentSlide)}
            className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-semibold text-white border-b border-[#E4C27A]/90 pb-0.5 hover:border-white hover:translate-x-0.5 transition-all cursor-pointer"
          >
            <span>{currentSlide.ctaLabel}</span>
            <ChevronRight className="h-4 w-4" strokeWidth={2.2} />
          </button>
        </div>
      </div>

      {/* Bottom-Right Dark Translucent 5-Slide Carousel Pill (< — • • • • >) */}
      <div className="absolute bottom-[82px] sm:bottom-[92px] right-4 sm:right-8 z-20 inline-flex items-center gap-2 rounded-full bg-[#161B21]/72 backdrop-blur-xl border border-white/18 px-2.5 py-1.5 shadow-[0_10px_28px_-8px_rgba(0,0,0,0.45)]">
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Previous destination message"
          className="p-0.5 text-white/75 hover:text-white transition-colors cursor-pointer"
        >
          <ChevronLeft className="h-3.5 w-3.5" strokeWidth={2.2} />
        </button>

        <div
          role="tablist"
          aria-label="Featured destinations carousel"
          className="flex items-center gap-1.5 px-1"
        >
          {HERO_CAROUSEL_SLIDES.map((slide, idx) => {
            const active = idx === activeIndex
            return (
              <button
                key={slide.id}
                role="tab"
                aria-selected={active}
                aria-label={`Slide ${idx + 1}: ${slide.headline}`}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  active
                    ? 'w-5 bg-white shadow-[0_0_8px_rgba(255,255,255,0.65)]'
                    : 'w-1.5 bg-white/40 hover:bg-white/75'
                }`}
              />
            )
          })}
        </div>

        <button
          type="button"
          onClick={handleNext}
          aria-label="Next destination message"
          className="p-0.5 text-white/75 hover:text-white transition-colors cursor-pointer"
        >
          <ChevronRight className="h-3.5 w-3.5" strokeWidth={2.2} />
        </button>
      </div>
    </div>
  )
}
