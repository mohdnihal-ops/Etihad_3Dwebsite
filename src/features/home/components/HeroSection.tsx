import { useEffect, useRef } from 'react'
import { ArrowDownRight, ShieldCheck } from 'lucide-react'
import { HeroAtmosphereCanvas } from '@/components/three/HeroAtmosphereCanvas'
import { GlassButton } from '@/components/ui/GlassButton'
import { FlightSearchBar } from '@/features/home/components/FlightSearchBar'
import { gsap, MOTION_EASE } from '@/lib/gsap'

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('[data-hero-reveal]', {
        y: 26,
        opacity: 0,
        duration: 0.95,
        stagger: 0.11,
        ease: MOTION_EASE,
        clearProps: 'transform',
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative min-h-[92vh] w-full overflow-hidden flex flex-col justify-end pt-28 pb-12 sm:pb-16"
    >
      {/* Photorealistic Widebody Aircraft & Glass Terminal Backdrop */}
      <div className="absolute inset-0 z-0">
        <img
          src="/images/hero-airliner.jpg"
          alt="Meridian Air widebody jetliner parked at a glass-and-steel international airport gate in soft morning daylight"
          className="h-full w-full object-cover object-center scale-[1.02]"
        />
        {/* Soft Blue & White Atmospheric Daylight Scrim */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(244,247,251,0.72) 0%, rgba(235,243,251,0.28) 38%, rgba(15,23,42,0.18) 68%, rgba(244,247,251,0.96) 100%)',
          }}
        />
      </div>

      {/* Subtle WebGL Sky Atmosphere & Orbital Rings */}
      <HeroAtmosphereCanvas />

      {/* Foreground Content & Frosted Glass Search Console */}
      <div className="relative z-10 mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <div
            data-hero-reveal
            className="inline-flex items-center gap-2 rounded-full glass-surface-strong px-3.5 py-1.5 text-[11.5px] font-semibold uppercase tracking-[0.14em] text-slate-800"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#0071e3]" />
            <span>A350-1000 & 787-10 Flagship Fleet</span>
          </div>

          <h1
            data-hero-reveal
            className="mt-5 text-4xl sm:text-6xl lg:text-[66px] font-semibold tracking-[-0.035em] leading-[1.03] text-slate-950 text-balance drop-shadow-[0_2px_24px_rgba(255,255,255,0.65)]"
          >
            Travel, refined to its purest form.
          </h1>

          <p
            data-hero-reveal
            className="mt-5 text-[17px] sm:text-[19px] leading-[1.5] text-slate-800 max-w-xl font-normal drop-shadow-[0_1px_16px_rgba(255,255,255,0.85)]"
          >
            Direct long-haul routes across 48 international hubs. Engineered
            with acoustic cabin suites, biometric boarding, and calm daylight
            terminals.
          </p>

          <div
            data-hero-reveal
            className="mt-6 flex flex-wrap items-center gap-3"
          >
            <a href="#cabins">
              <GlassButton variant="glass" size="md">
                <span>Explore Cabin Suites</span>
                <ArrowDownRight className="h-4 w-4 text-[#0071e3]" />
              </GlassButton>
            </a>
            <a href="#destinations">
              <GlassButton variant="ghost" size="md" className="text-slate-900 bg-white/45 backdrop-blur-md">
                View Global Network
              </GlassButton>
            </a>
          </div>
        </div>

        {/* Anchored Frosted-Glass Booking Console */}
        <div id="book" data-hero-reveal className="mt-10 sm:mt-12">
          <FlightSearchBar />
        </div>
      </div>
    </section>
  )
}
